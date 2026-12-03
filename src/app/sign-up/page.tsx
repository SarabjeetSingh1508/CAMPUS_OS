import AuthForm from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function SignUpPage() {
    const user = await getCurrentUser();
    if (user) redirect(`/${user.role}`);
    return <AuthForm signup />;
}
