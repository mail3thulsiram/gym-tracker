import "server-only";
import { cache } from "react";
import { db } from "./db";
import { addDays } from "./dates";
import type { Meal } from "./constants";
import { emptyDay, summarize, type Day, type SetRow } from "./summary";

export type Athlete = {
  id: string;
  name: string;
  phone: string;
  goal: string | null;
  linkToken: string;
  createdAt: string;
};

const columns = () => db()`
  id, name, phone, goal, link_token as "linkToken", created_at::text as "createdAt"`;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function getAthletes() {
  return db()<Athlete[]>`select ${columns()} from athletes where active order by name`;
}

export const getAthlete = cache(async (id: string) => {
  if (!UUID.test(id)) return null;
  const [row] = await db()<Athlete[]>`select ${columns()} from athletes where id = ${id} and active`;
  return row ?? null;
});

export const getAthleteByToken = cache(async (token: string) => {
  const [row] = await db()<Athlete[]>`select ${columns()} from athletes where link_token = ${token} and active`;
  return row ?? null;
});

/** Everything logged between two days, as a lookup: logs(athleteId, day). */
export async function getLogs(from: string, to: string, athleteId?: string) {
  const sql = db();
  const where = sql`day between ${from} and ${to} ${athleteId ? sql`and athlete_id = ${athleteId}` : sql``}`;

  const [workouts, meals, rests, reports] = await Promise.all([
    sql<{ athlete: string; day: string; id: string; muscle: string; exercise: string; updatedAt: string; sets: SetRow[] }[]>`
      select athlete_id as athlete, day::text as day, id, muscle, exercise, updated_at::text as "updatedAt",
        coalesce((select json_agg(json_build_object('id', s.id::text, 'reps', s.reps, 'weight', s.weight) order by s.id)
                  from workout_sets s where s.workout_id = workouts.id), '[]') as sets
      from workouts where ${where} order by created_at`,
    sql<{ athlete: string; day: string; id: string; meal: Meal; food: string; grams: number; createdAt: string }[]>`
      select athlete_id as athlete, day::text as day, id, meal, food, grams, created_at::text as "createdAt"
      from meal_items where ${where} order by created_at`,
    sql<{ athlete: string; day: string }[]>`
      select athlete_id as athlete, day::text as day from rest_days where ${where}`,
    sql<{ athlete: string; day: string; feedback: string; focus: string; plan: string; sentAt: string | null }[]>`
      select athlete_id as athlete, day::text as day, feedback, focus, plan, sent_at::text as "sentAt"
      from reports where ${where}`,
  ]);

  const days = new Map<string, Day>();
  const get = (athlete: string, day: string) => {
    const key = `${athlete} ${day}`;
    if (!days.has(key)) days.set(key, emptyDay());
    return days.get(key)!;
  };
  for (const { athlete, day, ...w } of workouts) get(athlete, day).workouts.push(w);
  for (const { athlete, day, ...m } of meals) get(athlete, day).meals.push(m);
  for (const { athlete, day } of rests) get(athlete, day).rest = true;
  for (const { athlete, day, ...r } of reports) get(athlete, day).report = r;
  return get;
}

export async function getDay(athleteId: string, day: string) {
  return (await getLogs(day, day, athleteId))(athleteId, day);
}

/** One athlete's day plus the seven days ending on it, for the overview page. */
export async function getWeek(athleteId: string, day: string) {
  const logs = await getLogs(addDays(day, -6), day, athleteId);
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(day, i - 6);
    const s = summarize(logs(athleteId, d));
    return { day: d, volume: s.volume, sets: s.sets };
  });
  return { day: logs(athleteId, day), week };
}
