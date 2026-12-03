import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const parameters = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const saltLength = 16;
const keyLength = 64;

function deriveKey(password: string, salt: Buffer) {
    return new Promise<Buffer>((resolve, reject) => {
        scrypt(password, salt, keyLength, parameters, (error, key) => {
            if (error) reject(error);
            else resolve(key);
        });
    });
}

export async function hashPassword(password: string) {
    const salt = randomBytes(saltLength);
    const key = await deriveKey(password, salt);
    return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash?: string) {
    const [algorithm, encodedSalt = "", encodedKey = ""] = storedHash?.split("$") ?? [];
    const salt = Buffer.from(encodedSalt, "hex");
    const key = Buffer.from(encodedKey, "hex");
    const validHash = algorithm === "scrypt" && salt.length === saltLength && key.length === keyLength;
    const derived = await deriveKey(password, validHash ? salt : Buffer.alloc(saltLength));
    return timingSafeEqual(derived, validHash ? key : Buffer.alloc(keyLength)) && validHash;
}
