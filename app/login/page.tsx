import Link from "next/link";
import { redirect } from "next/navigation";
import { signIn } from "@/actions/auth";
import { AuthForm } from "@/components/AuthForm";
import { AuthPage, NotConnected } from "@/components/AuthPage";
import { getTrainer, trainerExists } from "@/lib/auth";
import { hasDatabase } from "@/lib/db";

export const metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (!hasDatabase()) return <NotConnected />;
  if (await getTrainer()) redirect("/trainer");
  if (!(await trainerExists())) redirect("/setup");
  return (
    <AuthPage title="Trainer sign in" intro="For the trainer only. Athletes open the private link their trainer sent them.">
      <AuthForm
        action={signIn}
        submit="Sign in"
        fields={[
          { name: "email", label: "Email", type: "email", autoComplete: "username" },
          { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
        ]}
      />
      <Link href="/reset" className="w-fit text-[13px] font-semibold text-muted underline underline-offset-2 hover:text-ink">Forgot the password?</Link>
    </AuthPage>
  );
}
