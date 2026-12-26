import { ZodError } from "zod";

export type Result = { ok: true } | { ok: false; error: string };

/** An error whose message is safe to show to the person. */
export class UserError extends Error {}

/** Runs an action and turns errors into a message the page can show. */
export async function run(work: () => Promise<void>): Promise<Result> {
  try {
    await work();
    return { ok: true };
  } catch (e) {
    if (e instanceof UserError) return { ok: false, error: e.message };
    if (e instanceof ZodError) return { ok: false, error: e.issues[0]?.message ?? "Check what you typed." };
    console.error(e);
    return { ok: false, error: "Something went wrong. Try again." };
  }
}
