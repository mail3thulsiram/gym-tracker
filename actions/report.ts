"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { athleteFor } from "@/lib/access";
import { isDay, today } from "@/lib/dates";
import { db } from "@/lib/db";
import { run, UserError } from "@/lib/result";

const schema = z.object({
  athleteId: z.uuid(),
  day: z.string().refine((d) => isDay(d) && d <= today(), "Pick today or an earlier day."),
  feedback: z.string().trim().max(2000, "Keep the feedback under 2000 characters."),
  focus: z.string().trim().max(100, "Keep the focus under 100 characters."),
  plan: z.string().trim().max(2000, "Keep the plan under 2000 characters."),
  send: z.boolean(),
});

/** Trainer only: passing an athleteId (not a link token) makes athleteFor() check the login. */
export async function saveReport(input: z.input<typeof schema>) {
  return run(async () => {
    const v = schema.parse(input);
    const athlete = await athleteFor({ athleteId: v.athleteId });
    if (v.send && !v.feedback) throw new UserError("Write a line of feedback before sending.");
    await db()`
      insert into reports (athlete_id, day, feedback, focus, plan, sent_at)
      values (${athlete}, ${v.day}, ${v.feedback}, ${v.focus}, ${v.plan}, ${v.send ? new Date() : null})
      on conflict (athlete_id, day) do update set
        feedback = excluded.feedback, focus = excluded.focus, plan = excluded.plan,
        sent_at = coalesce(excluded.sent_at, reports.sent_at), updated_at = now()`;
    refresh();
  });
}
