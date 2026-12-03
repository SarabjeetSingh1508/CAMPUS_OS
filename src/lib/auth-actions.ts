"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { clearSession, createSession, setSessionCookie } from "./auth";
import { credentialsSchema, usernameSchema } from "./auth-validation";
import { hashPassword, verifyPassword } from "./password";
import prisma from "./prisma";

type AuthState = { error: string };
const invalidLogin = { error: "Incorrect username or password. If you have tried several times, wait five minutes before retrying." };

export async function signIn(_state: AuthState, form: FormData): Promise<AuthState> {
    const username = usernameSchema.safeParse(form.get("username"));
    const password = form.get("password");
    if (!username.success || typeof password !== "string" || !password || password.length > 128) return invalidLogin;

    const account = await prisma.authAccount.findUnique({ where: { username: username.data } });
    const now = new Date();
    const locked = account?.lockedUntil && account.lockedUntil > now;
    const matches = await verifyPassword(password, account?.passwordHash);
    if (!account || locked) return invalidLogin;

    const availableAccount = {
        id: account.id,
        passwordHash: account.passwordHash,
        OR: [{ lockedUntil: null }, { lockedUntil: { lte: now } }],
    };
    if (!matches) {
        await prisma.$transaction(async (tx) => {
            const { count } = await tx.authAccount.updateMany({
                where: availableAccount,
                data: { failedAttempts: { increment: 1 } },
            });
            if (count) {
                await tx.authAccount.updateMany({
                    where: { id: account.id, failedAttempts: { gte: 5 } },
                    data: { failedAttempts: 0, lockedUntil: new Date(Date.now() + 5 * 60 * 1000) },
                });
            }
        });
        return invalidLogin;
    }

    const session = await prisma.$transaction(async (tx) => {
        const { count } = await tx.authAccount.updateMany({
            where: availableAccount,
            data: { failedAttempts: 0, lockedUntil: null },
        });
        return count ? createSession(tx, account.id) : null;
    });
    if (!session) return invalidLogin;
    await setSessionCookie(session);
    redirect(`/${account.role}`);
}

export async function signUp(_state: AuthState, form: FormData): Promise<AuthState> {
    const credentials = credentialsSchema.safeParse({
        username: form.get("username"),
        password: form.get("password"),
    });
    if (!credentials.success) return { error: credentials.error.issues[0].message };

    const { username, password } = credentials.data;
    if (password !== form.get("confirmPassword")) return { error: "The passwords do not match." };

    const existingProfile = { where: { username: { equals: username, mode: "insensitive" as const } }, select: { id: true } };
    const unavailable = { error: "That username is already in use. If it belongs to an existing college record, contact your administrator." };
    const reserved = await Promise.all([
        prisma.admin.findFirst(existingProfile),
        prisma.teacher.findFirst(existingProfile),
        prisma.student.findFirst(existingProfile),
        prisma.parent.findFirst(existingProfile),
    ]);
    if (reserved.some(Boolean)) return unavailable;

    const passwordHash = await hashPassword(password);
    let session;
    try {
        session = await prisma.$transaction(async (tx) => {
            const account = await tx.authAccount.create({ data: { username, passwordHash, role: "student" } });
            return createSession(tx, account.id);
        });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return unavailable;
        throw error;
    }
    await setSessionCookie(session);
    redirect("/student");
}

export async function signOut() {
    await clearSession();
    redirect("/sign-in");
}
