import { z } from "zod";

export const usernameSchema = z.string()
    .trim()
    .min(3, "Enter a username with at least 3 characters.")
    .max(20, "Enter a username with at most 20 characters.")
    .regex(/^[a-z0-9_.-]+$/i, "Use letters, numbers, periods, hyphens, or underscores.")
    .transform((username) => username.toLowerCase());

export const passwordSchema = z.string()
    .min(12, "Use at least 12 characters for your password.")
    .max(128, "Use at most 128 characters for your password.");

export const credentialsSchema = z.object({ username: usernameSchema, password: passwordSchema });
