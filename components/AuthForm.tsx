"use client";

import { useActionState, useState } from "react";
import type { Result } from "@/lib/result";
import { Button, ErrorText, Field, inputClass } from "./ui";

export type AuthField = { name: string; label: string; type?: string; autoComplete?: string; hint?: string };

export function AuthForm({ action, fields, submit }: { action: (state: Result | null, form: FormData) => Promise<Result>; fields: AuthField[]; submit: string }) {
  const [state, run, busy] = useActionState(action, null);
  // Kept here so a wrong password doesn't empty the whole form.
  const [values, setValues] = useState<Record<string, string>>({});

  return (
    <form action={run} noValidate className="flex flex-col gap-4">
      {fields.map((f) => (
        <Field key={f.name} label={f.label} id={f.name} hint={f.hint}>
          <input
            id={f.name}
            name={f.name}
            type={f.type ?? "text"}
            autoComplete={f.autoComplete ?? "off"}
            value={values[f.name] ?? ""}
            onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
            className={inputClass}
          />
        </Field>
      ))}
      <ErrorText>{state && !state.ok ? state.error : undefined}</ErrorText>
      <Button type="submit" size="lg" disabled={busy}>{busy ? "Please wait…" : submit}</Button>
    </form>
  );
}
