import "server-only";
import { z } from "zod";
import { assertTrainer } from "./auth";
import { db } from "./db";
import { UserError } from "./result";

/**
 * Who is writing in an athlete's log?
 *  - the trainer, who is signed in and names the athlete, or
 *  - the athlete, who proves it with the secret token from their private link.
 */
export type LogAccess = { athleteId: string } | { token: string };

const accessSchema = z.union([
  z.strictObject({ athleteId: z.uuid() }),
  z.strictObject({ token: z.string().regex(/^[\w-]{32}$/) }),
]);

/** Returns the athlete id this person may change, or stops. Every log action starts here. */
export async function athleteFor(access: LogAccess): Promise<string> {
  const parsed = accessSchema.safeParse(access);
  if (!parsed.success) throw new UserError("This link doesn't work any more.");

  if ("token" in parsed.data) {
    const [row] = await db()<{ id: string }[]>`
      select id from athletes where link_token = ${parsed.data.token} and active`;
    if (!row) throw new UserError("This link doesn't work any more. Ask your trainer for a new one.");
    return row.id;
  }

  await assertTrainer();
  const [row] = await db()<{ id: string }[]>`
    select id from athletes where id = ${parsed.data.athleteId} and active`;
  if (!row) throw new UserError("That athlete was removed.");
  return row.id;
}
