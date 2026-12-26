import { MEALS, type Meal } from "./constants";

export type SetRow = { id: string; reps: number | null; weight: number | null };
export type Workout = { id: string; muscle: string; exercise: string; updatedAt: string; sets: SetRow[] };
export type MealItem = { id: string; meal: Meal; food: string; grams: number; createdAt: string };
export type Report = { feedback: string; focus: string; plan: string; sentAt: string | null };
export type Day = { workouts: Workout[]; meals: MealItem[]; rest: boolean; report: Report | null };
export type Status = "logged" | "partial" | "missed";

export const emptyDay = (): Day => ({ workouts: [], meals: [], rest: false, report: null });

export const isDone = (s: SetRow) => (s.reps ?? 0) > 0;
export const volumeOf = (w: Workout) =>
  w.sets.filter(isDone).reduce((sum, s) => sum + (s.reps ?? 0) * (s.weight ?? 0), 0);

/** The heaviest finished set. If two are equally heavy, the one with more reps. */
export function topSet(w: Workout) {
  return w.sets.filter(isDone).reduce<SetRow | null>((best, s) => {
    if (!best) return s;
    const a = s.weight ?? 0;
    const b = best.weight ?? 0;
    return a > b || (a === b && (s.reps ?? 0) > (best.reps ?? 0)) ? s : best;
  }, null);
}

export function summarize(day: Day) {
  const done = day.workouts.filter((w) => w.sets.some(isDone));
  const sets = done.reduce((n, w) => n + w.sets.filter(isDone).length, 0);
  const mealsLogged = MEALS.filter((m) => day.meals.some((i) => i.meal === m)).length;
  const trained = day.rest || sets > 0;

  let topLift: { exercise: string; weight: number; reps: number } | null = null;
  for (const w of done) {
    const best = topSet(w);
    if (best && (best.weight ?? 0) > (topLift?.weight ?? 0)) {
      topLift = { exercise: w.exercise, weight: best.weight ?? 0, reps: best.reps ?? 0 };
    }
  }

  const status: Status =
    trained && mealsLogged === MEALS.length ? "logged" : !trained && mealsLogged === 0 ? "missed" : "partial";

  const times = [...day.workouts.map((w) => w.updatedAt), ...day.meals.map((m) => m.createdAt)].sort();

  return {
    exercises: done.length,
    sets,
    volume: Math.round(done.reduce((n, w) => n + volumeOf(w), 0)),
    muscles: [...new Set(done.map((w) => w.muscle))],
    topLift,
    mealsLogged,
    grams: day.meals.reduce((n, m) => n + m.grams, 0),
    rest: day.rest,
    status,
    lastUpdate: times.at(-1) ?? null,
  };
}
export type Summary = ReturnType<typeof summarize>;

export const number = (n: number) => Math.round(n).toLocaleString("en-IN");
export const kg = (n: number) => `${number(n)} kg`;
export const grams = (n: number) => `${number(n)} g`;
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

export function muscleTitle(muscles: string[]) {
  if (muscles.length === 0) return "Workout";
  const names = muscles.map((m, i) => (i === 0 ? m : m.toLowerCase()));
  return names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} & ${names.at(-1)}`;
}

/** The lines at the top of every daily report. */
export function summaryLines(s: Summary) {
  const lines = [
    s.sets > 0
      ? `${plural(s.exercises, "exercise")}, ${plural(s.sets, "set")}, ${kg(s.volume)} total volume`
      : s.rest
        ? "Rest day"
        : "No workout logged yet",
  ];
  if (s.topLift) lines.push(`Top lift: ${s.topLift.exercise}, ${s.topLift.weight} kg × ${s.topLift.reps}`);
  lines.push(
    s.mealsLogged === 4
      ? `All 4 meals logged, ${grams(s.grams)}`
      : s.mealsLogged > 0
        ? `${s.mealsLogged} of 4 meals logged, ${grams(s.grams)}`
        : "No meals logged yet",
  );
  return lines;
}
