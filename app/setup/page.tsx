import { redirect } from "next/navigation";
import { createTrainer } from "@/actions/auth";
import { AuthForm } from "@/components/AuthForm";
import { AuthPage, NotConnected } from "@/components/AuthPage";
import { trainerExists } from "@/lib/auth";
import { hasDatabase } from "@/lib/db";

export const metadata = { title: "Set up" };
export const dynamic = "force-dynamic";

export default async function SetupPage() {
  if (!hasDatabase()) return <NotConnected />;
  if (await trainerExists()) redirect("/login");
  return (
    <AuthPage title="Create trainer login" intro="You do this once. The setup code is the SETUP_CODE you saved in Vercel, so nobody else can take the trainer account.">
      <AuthForm
        action={createTrainer}
        submit="Create login"
        fields={[
          { name: "name", label: "Your full name", autoComplete: "name" },
          { name: "email", label: "Email", type: "email", autoComplete: "username" },
          { name: "password", label: "Password", type: "password", autoComplete: "new-password", hint: "At least 8 characters." },
          { name: "again", label: "Password again", type: "password", autoComplete: "new-password" },
          { name: "code", label: "Setup code", type: "password" },
        ]}
      />
    </AuthPage>
  );
}
