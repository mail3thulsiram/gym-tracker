"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { assertTrainer, newToken } from "@/lib/auth";
import { GOALS } from "@/lib/constants";
import { db } from "@/lib/db";
import { run, UserError } from "@/lib/result";

const id = z.uuid("That athlete was not found.");
const details = z.object({
  name: z.string().trim().min(2, "Enter the full name.").max(80, "That name is too long."),
  phone: z
    .string()
    .trim()
    .regex(/^(\+?\d[\d\s-]{6,16})?$/, "Enter a valid phone number, or leave it empty."),
  goal: z.enum(GOALS).nullable(),
});

export async function addAthlete(input: z.input<typeof details>) {
  return run(async () => {
    await assertTrainer();
    const a = details.parse(input);
    await db()`insert into athletes (name, phone, goal, link_token)
      values (${a.name}, ${a.phone}, ${a.goal}, ${newToken()})`;
    refresh();
  });
}

export async function removeAthlete(athleteId: string) {
  return run(async () => {
    await assertTrainer();
    // The logs stay in the database, and the private link stops working at once.
    await db()`update athletes set active = false, link_token = ${newToken()} where id = ${id.parse(athleteId)}`;
  });
}

/** Makes a new private link. The old one stops working at once. */
export async function renewLink(athleteId: string) {
  return run(async () => {
    await assertTrainer();
    const rows = await db()`
      update athletes set link_token = ${newToken()} where id = ${id.parse(athleteId)} and active returning id`;
    if (rows.length === 0) throw new UserError("That athlete was removed.");
    refresh();
  });
}
