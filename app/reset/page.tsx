import { redirect } from "next/navigation";
import { resetPassword } from "@/actions/auth";
import { AuthForm } from "@/components/AuthForm";
import { AuthPage, NotConnected } from "@/components/AuthPage";
import { trainerExists } from "@/lib/auth";
import { hasDatabase } from "@/lib/db";

export const metadata = { title: "New password" };
export const dynamic = "force-dynamic";

export default async function ResetPage() {
  if (!hasDatabase()) return <NotConnected />;
  if (!(await trainerExists())) redirect("/setup");
  return (
    <AuthPage title="Set a new password" intro="Use the SETUP_CODE saved in Vercel. Your athletes and their logs stay, and every other device is signed out.">
      <AuthForm
        action={resetPassword}
        submit="Save new password"
        fields={[
          { name: "code", label: "Setup code", type: "password" },
          { name: "password", label: "New password", type: "password", autoComplete: "new-password", hint: "At least 8 characters." },
          { name: "again", label: "New password again", type: "password", autoComplete: "new-password" },
        ]}
      />
    </AuthPage>
  );
}
