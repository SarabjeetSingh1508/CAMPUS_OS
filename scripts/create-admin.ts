import "dotenv/config";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { Prisma } from "@prisma/client";
import { credentialsSchema, usernameSchema } from "../src/lib/auth-validation";
import { hashPassword } from "../src/lib/password";
import prisma from "../src/lib/prisma";

async function readPassword() {
    if (!process.stdin.isTTY) {
        const [password, confirmation] = readFileSync(0, "utf8").split(/\r?\n/);
        return { password, confirmation };
    }

    const hiddenOutput = new Writable({
        write(_chunk, _encoding, done) {
            done();
        },
    });
    const input = createInterface({ input: process.stdin, output: hiddenOutput, terminal: true });
    async function prompt(label: string) {
        process.stdout.write(label);
        const answer = await input.question("");
        process.stdout.write("\n");
        return answer;
    }

    try {
        return {
            password: await prompt("Admin password (12 or more characters): "),
            confirmation: await prompt("Confirm password: "),
        };
    } finally {
        input.close();
    }
}

async function main() {
    const username = usernameSchema.safeParse(process.argv[2]);
    if (!username.success) {
        throw new Error("Use npm run auth:create-admin -- <username> with a username of 3–20 characters.");
    }

    const { password, confirmation } = await readPassword();
    if (password !== confirmation) throw new Error("The passwords do not match.");
    const credentials = credentialsSchema.safeParse({ username: username.data, password });
    if (!credentials.success) throw new Error(credentials.error.issues[0].message);

    const passwordHash = await hashPassword(credentials.data.password);
    await prisma.$transaction(async (tx) => {
        const profile = await tx.admin.upsert({
            where: { username: username.data },
            create: { username: username.data, id: randomUUID() },
            update: {},
        });
        await tx.authAccount.create({
            data: { username: username.data, role: "admin", adminId: profile.id, passwordHash },
        });
    });
    process.stdout.write(`Admin account "${username.data}" created. Sign in with that username.\n`);
}

main()
    .catch((error: unknown) => {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            console.error(error.code === "P2002" ? "That username is already in use." : `Database error (${error.code}).`);
        } else {
            console.error(error instanceof Error ? error.message : "Could not create the admin account.");
        }
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
