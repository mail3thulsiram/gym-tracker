import { MEALS, MEAL_LABELS } from "@/lib/constants";
import { weekday } from "@/lib/dates";
import { grams, isDone, kg, muscleTitle, number, plural, topSet, volumeOf, type Day, type Summary } from "@/lib/summary";
import { Card, cx } from "./ui";

export function WorkoutSummary({ day, summary }: { day: Day; summary: Summary }) {
  const done = day.workouts.filter((w) => w.sets.some(isDone));
  return (
    <Card className="flex flex-col gap-4 p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Workout{done.length > 0 && ` · ${muscleTitle(summary.muscles)}`}</h2>
        {done.length > 0 && <span className="text-[13px] text-muted">{plural(summary.sets, "set")} · {kg(summary.volume)}</span>}
      </div>
      {done.length === 0 && <p className="text-sm text-muted">{day.rest ? "Rest day." : "No workout logged."}</p>}
      <ul className="flex flex-col">
        {done.map((w) => {
          const best = topSet(w);
          return (
            <li key={w.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line py-3">
              <div className="min-w-40 flex-1">
                <p className="text-sm font-bold break-words">{w.exercise}</p>
                <p className="text-xs text-muted">{w.muscle} · {kg(volumeOf(w))}</p>
              </div>
              <div className="flex flex-[2_1_220px] flex-wrap gap-1.5">
                {w.sets.filter(isDone).map((s) => (
                  <span key={s.id} className={cx("rounded-md px-2 py-1 text-[13px] tabular-nums", s === best ? "bg-volt font-bold" : "bg-soft")}>
                    {s.reps} × {s.weight ? `${s.weight} kg` : "bodyweight"}
                  </span>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export function DietSummary({ day, summary }: { day: Day; summary: Summary }) {
  return (
    <Card className="flex flex-col gap-4 p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Diet · {summary.mealsLogged} of 4 meals</h2>
        {summary.grams > 0 && <span className="text-[13px] text-muted">{grams(summary.grams)}</span>}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {MEALS.map((meal) => {
          const items = day.meals.filter((m) => m.meal === meal);
          return (
            <div key={meal} className="rounded-xl bg-soft p-4 text-sm">
              <h3 className="mb-1.5 font-bold">{MEAL_LABELS[meal]}</h3>
              {items.length === 0 && <p className="text-muted">Not logged</p>}
              <ul>
                {items.map((i) => (
                  <li key={i.id} className="flex justify-between gap-3 py-0.5">
                    <span className="min-w-0 truncate">{i.food}</span>
                    <span className="font-bold whitespace-nowrap tabular-nums">{grams(i.grams)}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export function VolumeChart({ week, day }: { week: { day: string; volume: number; sets: number }[]; day: string }) {
  const max = Math.max(1, ...week.map((d) => d.volume));
  const sessions = week.filter((d) => d.sets > 0).length;
  return (
    <Card className="flex flex-col gap-4 p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[15px] font-bold">Volume lifted (kg) · 7 days</h2>
        <span className="text-[13px] text-muted">{kg(week.reduce((n, d) => n + d.volume, 0))} over {plural(sessions, "session")}</span>
      </div>
      <ol className="grid grid-cols-7 gap-1">
        {week.map((d) => (
          <li key={d.day} className="flex flex-col items-center gap-1.5 text-[11px]">
            <span className="flex h-32 w-full flex-col items-center justify-end border-b border-line">
              <span className="mb-1 tabular-nums">{d.volume > 0 ? number(d.volume) : ""}</span>
              <span className={cx("w-6 rounded-t", d.day === day ? "bg-ink" : "bg-[#8f8f86]")} style={{ height: `${(d.volume / max) * 78}%` }} />
            </span>
            <span className={d.day === day ? "font-bold" : "text-muted"}>{weekday(d.day)}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}
