import { createHash, randomBytes } from "node:crypto";
import type { AccountRole, Prisma } from "@prisma/client";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import prisma from "./prisma";
import { routeAccessMap } from "./settings";

const cookieName = "smartcampus_session";
const sessionDuration = 7 * 24 * 60 * 60 * 1000;

function hashToken(token: string) {
    return createHash("sha256").update(token).digest("hex");
}

async function readTokenHash() {
    const token = (await cookies()).get(cookieName)?.value;
    return token && /^[a-zA-Z0-9_-]{43}$/.test(token) ? hashToken(token) : undefined;
}

export const getCurrentUser = cache(async () => {
    const tokenHash = await readTokenHash();
    if (!tokenHash) return null;

    const session = await prisma.authSession.findUnique({
        where: { tokenHash, expiresAt: { gt: new Date() } },
        select: {
            account: {
                select: {
                    username: true,
                    role: true,
                    adminId: true,
                    teacherId: true,
                    studentId: true,
                    parentId: true,
                },
            },
        },
    });
    if (!session) return null;

    const { username, role, adminId, teacherId, studentId, parentId } = session.account;
    return { username, role, userId: adminId ?? teacherId ?? studentId ?? parentId };
});

export async function requireUser(roles?: readonly AccountRole[]) {
    const user = await getCurrentUser();
    if (!user) redirect("/sign-in");
    if (roles && !roles.includes(user.role)) redirect(`/${user.role}`);
    return user;
}

export async function requirePageAccess(route: keyof typeof routeAccessMap) {
    const user = await requireUser(routeAccessMap[route]);
    if (!user.userId && route !== "/student") redirect(`/${user.role}`);
    return user;
}

export async function createSession(tx: Prisma.TransactionClient, accountId: string) {
    const token = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + sessionDuration);
    const previousTokenHash = await readTokenHash();

    await tx.authSession.deleteMany({
        where: {
            OR: [
                { expiresAt: { lte: new Date() } },
                ...(previousTokenHash ? [{ tokenHash: previousTokenHash }] : []),
            ],
        },
    });
    await tx.authSession.create({ data: { tokenHash: hashToken(token), accountId, expiresAt } });
    return { token, expiresAt };
}

export async function setSessionCookie({ token, expiresAt }: Awaited<ReturnType<typeof createSession>>) {
    (await cookies()).set(cookieName, token, {
        expires: expiresAt,
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
    });
}

export async function clearSession() {
    const tokenHash = await readTokenHash();
    if (tokenHash) await prisma.authSession.deleteMany({ where: { tokenHash } });
    (await cookies()).delete(cookieName);
}
