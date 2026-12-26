"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { addAthlete } from "@/actions/athletes";
import { GOALS } from "@/lib/constants";
import { Modal } from "./Modal";
import { useToast } from "./Toast";
import { Button, ErrorText, Field, inputClass } from "./ui";

export function AddAthlete() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <>
      <Button onClick={() => { setError(""); setOpen(true); }}>
        <UserPlus size={18} aria-hidden />
        Add athlete
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Add an athlete" description="They get a private link. No email or password needed.">
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const name = String(form.get("name"));
            const goal = GOALS.find((g) => g === form.get("goal")) ?? null;
            setBusy(true);
            const result = await addAthlete({ name, phone: String(form.get("phone")), goal }).catch(() => null);
            setBusy(false);
            if (!result?.ok) return setError(result?.error ?? "No connection. Try again.");
            setOpen(false);
            toast(`${name.trim()} added. Open them to share their link.`);
          }}
        >
          <Field label="Full name" id="athlete-name">
            <input id="athlete-name" name="name" autoComplete="off" maxLength={80} className={inputClass} autoFocus />
          </Field>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Field label="WhatsApp number (optional)" id="athlete-phone" className="flex-1">
              <input id="athlete-phone" name="phone" type="tel" autoComplete="off" className={inputClass} />
            </Field>
            <Field label="Goal" id="athlete-goal" className="flex-1">
              <select id="athlete-goal" name="goal" defaultValue="" className={inputClass}>
                <option value="">Not set</option>
                {GOALS.map((g) => <option key={g}>{g}</option>)}
              </select>
            </Field>
          </div>
          <ErrorText>{error}</ErrorText>
          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="accent" disabled={busy}>Add athlete</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
