"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { athleteFor, type LogAccess } from "@/lib/access";
import { MAX_SETS, MEALS, MUSCLES } from "@/lib/constants";
import { isDay, today } from "@/lib/dates";
import { db } from "@/lib/db";
import { run, UserError } from "@/lib/result";

// Used by both the trainer and the athlete's private link.
// Every action first asks athleteFor() which athlete may be changed, and every
// query is limited to that athlete, so one link can never touch another person's log.

const day = z.string().refine((d) => isDay(d) && d <= today(), "Pick today or an earlier day.");
const uuid = z.uuid("That entry was not found.");
const setId = z.string().regex(/^\d{1,18}$/, "That set was not found.");
const name = (empty: string) =>
  z.string().trim().min(1, empty).max(60, "Keep the name under 60 characters.").transform((s) => s.replace(/\s+/g, " "));

const gone = () => new UserError("That entry was already deleted.");

export async function addExercise(access: LogAccess, input: { day: string; muscle: string; exercise: string }) {
  return run(async () => {
    const athlete = await athleteFor(access);
    const v = z.object({ day, muscle: z.enum(MUSCLES), exercise: name("Type or pick an exercise.") }).parse(input);
    await db().begin(async (sql) => {
      const [{ count }] = await sql<{ count: number }[]>`
        select count(*)::int as count from workouts where athlete_id = ${athlete} and day = ${v.day}`;
      if (count >= 30) throw new UserError("30 exercises is the limit for one day.");
      const [w] = await sql<{ id: string }[]>`
        insert into workouts (athlete_id, day, muscle, exercise)
        values (${athlete}, ${v.day}, ${v.muscle}, ${v.exercise}) returning id`;
      await sql`insert into workout_sets (workout_id) values (${w.id})`;
      await sql`delete from rest_days where athlete_id = ${athlete} and day = ${v.day}`;
    });
    refresh();
  });
}

export async function deleteExercise(access: LogAccess, workoutId: string) {
  return run(async () => {
    const athlete = await athleteFor(access);
    await db()`delete from workouts where id = ${uuid.parse(workoutId)} and athlete_id = ${athlete}`;
    refresh();
  });
}

export async function addSet(access: LogAccess, workoutId: string) {
  return run(async () => {
    const athlete = await athleteFor(access);
    await db().begin(async (sql) => {
      const [w] = await sql<{ id: string }[]>`
        update workouts set updated_at = now()
        where id = ${uuid.parse(workoutId)} and athlete_id = ${athlete} returning id`;
      if (!w) throw gone();
      const sets = await sql<{ reps: number | null; weight: string | null }[]>`
        select reps, weight from workout_sets where workout_id = ${w.id} order by id`;
      if (sets.length >= MAX_SETS) throw new UserError(`${MAX_SETS} sets is the limit for one exercise.`);
      const last = sets.at(-1); // start from the last set, it is usually the same
      await sql`insert into workout_sets (workout_id, reps, weight)
        values (${w.id}, ${last?.reps ?? null}, ${last?.weight ?? null})`;
    });
    refresh();
  });
}

export async function saveSet(access: LogAccess, input: { id: string; reps: number | null; weight: number | null }) {
  return run(async () => {
    const athlete = await athleteFor(access);
    const v = z
      .object({
        id: setId,
        reps: z.int().min(0).max(999, "Reps can be 999 at most.").nullable(),
        weight: z.number().min(0).max(999, "Weight can be 999 kg at most.").nullable(),
      })
      .parse(input);
    const rows = await db()`
      with changed as (
        update workout_sets s set reps = ${v.reps}, weight = ${v.weight}
        from workouts w
        where s.id = ${v.id} and w.id = s.workout_id and w.athlete_id = ${athlete}
        returning w.id
      )
      update workouts set updated_at = now() where id in (select id from changed) returning id`;
    if (rows.length === 0) throw gone();
    refresh();
  });
}

export async function removeSet(access: LogAccess, id: string) {
  return run(async () => {
    const athlete = await athleteFor(access);
    await db()`
      delete from workout_sets s using workouts w
      where s.id = ${setId.parse(id)} and w.id = s.workout_id and w.athlete_id = ${athlete}`;
    refresh();
  });
}

export async function setRestDay(access: LogAccess, input: { day: string; rest: boolean }) {
  return run(async () => {
    const athlete = await athleteFor(access);
    const v = z.object({ day, rest: z.boolean() }).parse(input);
    if (v.rest) await db()`insert into rest_days (athlete_id, day) values (${athlete}, ${v.day}) on conflict do nothing`;
    else await db()`delete from rest_days where athlete_id = ${athlete} and day = ${v.day}`;
    refresh();
  });
}

export async function addFood(access: LogAccess, input: { day: string; meal: string; food: string; grams: number }) {
  return run(async () => {
    const athlete = await athleteFor(access);
    const range = "Enter grams between 1 and 5000.";
    const v = z
      .object({
        day,
        meal: z.enum(MEALS),
        food: name("Type what was eaten."),
        grams: z.int(range).min(1, range).max(5000, range),
      })
      .parse(input);
    const [{ count }] = await db()<{ count: number }[]>`
      select count(*)::int as count from meal_items where athlete_id = ${athlete} and day = ${v.day}`;
    if (count >= 80) throw new UserError("That is a lot of food for one day. Remove something first.");
    await db()`insert into meal_items (athlete_id, day, meal, food, grams)
      values (${athlete}, ${v.day}, ${v.meal}, ${v.food}, ${v.grams})`;
    refresh();
  });
}

export async function removeFood(access: LogAccess, itemId: string) {
  return run(async () => {
    const athlete = await athleteFor(access);
    await db()`delete from meal_items where id = ${uuid.parse(itemId)} and athlete_id = ${athlete}`;
    refresh();
  });
}
