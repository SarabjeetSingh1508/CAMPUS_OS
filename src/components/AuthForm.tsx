"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { signIn, signUp } from "@/lib/auth-actions";

function SubmitButton({ label }: { label: string }) {
    const { pending } = useFormStatus();
    return (
        <button disabled={pending} className="rounded-md bg-blue-600 p-2 text-sm font-medium text-white disabled:opacity-60">
            {pending ? "Please wait…" : label}
        </button>
    );
}

export default function AuthForm({ signup = false }: { signup?: boolean }) {
    const [state, action] = useActionState(signup ? signUp : signIn, { error: "" });
    const fieldStyle = "rounded-md border border-gray-300 p-2 text-sm";
    return (
        <main className="flex min-h-screen items-center justify-center bg-lamaSkyLight p-4">
            <form action={action} className="flex w-full max-w-sm flex-col gap-4 rounded-md bg-white p-8 shadow-xl">
                <h1 className="flex items-center gap-2 text-xl font-bold">
                    <Image src="/logo.png" alt="" width={24} height={24} /> CAMPUS OS
                </h1>
                <h2 className="text-gray-600">{signup ? "Create a student account" : "Sign in to your account"}</h2>
                {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
                <label className="flex flex-col gap-1 text-sm">
                    Username
                    <input name="username" autoComplete="username" autoCapitalize="none" required maxLength={20} className={fieldStyle} />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                    Password
                    <input name="password" type="password" autoComplete={signup ? "new-password" : "current-password"}
                        required minLength={signup ? 12 : undefined} maxLength={128} className={fieldStyle} />
                </label>
                {signup && (
                    <label className="flex flex-col gap-1 text-sm">
                        Confirm password
                        <input name="confirmPassword" type="password" autoComplete="new-password" required
                            minLength={12} maxLength={128} className={fieldStyle} />
                    </label>
                )}
                <SubmitButton label={signup ? "Create account" : "Sign in"} />
                <Link className="text-sm text-blue-700 underline" href={signup ? "/sign-in" : "/sign-up"}>
                    {signup ? "Already have an account? Sign in" : "Create a student account"}
                </Link>
                <Link className="text-sm text-gray-600 hover:underline" href="/">Back to CAMPUS OS</Link>
            </form>
        </main>
    );
}
