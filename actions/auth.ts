"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import * as auth from "@/lib/auth";
import { db } from "@/lib/db";
import { run, UserError, type Result } from "@/lib/result";

const text = z.string({ error: "Fill in every field." }).trim();
const email = text.toLowerCase().pipe(z.email("Enter a valid email address."));
const newPassword = z
  .object({
    password: z.string().min(8, "The password needs at least 8 characters.").max(200),
    again: z.string(),
  })
  .refine((v) => v.password === v.again, "The two passwords don't match.");

const fields = (form: FormData) => Object.fromEntries(form);

async function requireSetupCode(form: FormData) {
  await auth.blockIfTooManyFails();
  if (!auth.checkSetupCode(String(form.get("code") ?? "").trim())) {
    await auth.recordFail();
    throw new UserError("That setup code is not right.");
  }
}

export async function createTrainer(_: Result | null, form: FormData): Promise<Result> {
  const result = await run(async () => {
    const who = z.object({ name: text.min(2, "Enter your full name.").max(80), email }).parse(fields(form));
    const { password } = newPassword.parse(fields(form));
    await requireSetupCode(form);
    const added = await db()`
      insert into trainer (name, email, password_hash)
      values (${who.name}, ${who.email}, ${await auth.hashPassword(password)})
      on conflict do nothing returning id`;
    if (added.length === 0) throw new UserError("This gym already has a trainer. Sign in.");
    await auth.startSession();
  });
  if (result.ok) redirect("/trainer");
  return result;
}

export async function signIn(_: Result | null, form: FormData): Promise<Result> {
  const result = await run(async () => {
    const wanted = String(form.get("email") ?? "").trim().toLowerCase();
    const password = String(form.get("password") ?? "");
    if (!wanted || !password) throw new UserError("Enter your email and password.");
    await auth.blockIfTooManyFails();
    const [trainer] = await db()<{ email: string; hash: string }[]>`
      select email, password_hash as hash from trainer`;
    const right = trainer && (await auth.checkPassword(password.slice(0, 200), trainer.hash));
    if (!right || trainer.email !== wanted) {
      await auth.recordFail();
      throw new UserError("That email and password do not match.");
    }
    await auth.startSession();
  });
  if (result.ok) redirect("/trainer");
  return result;
}

export async function resetPassword(_: Result | null, form: FormData): Promise<Result> {
  const result = await run(async () => {
    const { password } = newPassword.parse(fields(form));
    await requireSetupCode(form);
    await db()`update trainer set password_hash = ${await auth.hashPassword(password)}`;
    await db()`delete from sessions`; // signs out every device
    await auth.startSession();
  });
  if (result.ok) redirect("/trainer");
  return result;
}

export async function signOut() {
  await auth.endSession();
  redirect("/");
}
