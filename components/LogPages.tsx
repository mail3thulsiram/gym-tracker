import type { LogAccess } from "@/lib/access";
import { getDay } from "@/lib/data";
import { longDay, pickDay, today } from "@/lib/dates";
import { grams, kg, plural, summarize } from "@/lib/summary";
import { DateNav } from "./DateNav";
import { DietLog } from "./DietLog";
import { WorkoutLog } from "./WorkoutLog";
import { PageHeader } from "./ui";

// The same two pages are used by the trainer and by the athlete's private link.
// Only `access` is different: it says who is writing.
type Props = { access: LogAccess; athleteId: string; title: string; date?: string };

export async function WorkoutPage({ access, athleteId, title, date }: Props) {
  const day = pickDay(date);
  const log = await getDay(athleteId, day);
  const s = summarize(log);
  return (
    <>
      <PageHeader eyebrow={longDay(day)} title={title} actions={<DateNav day={day} today={today()} />}>
        {s.sets > 0
          ? `${plural(s.exercises, "exercise")} · ${plural(s.sets, "set")} · ${kg(s.volume)}`
          : s.rest ? "Rest day" : log.workouts.length > 0 ? "Fill in reps and weight for each set" : "Nothing logged yet"}
      </PageHeader>
      <WorkoutLog access={access} day={day} workouts={log.workouts} rest={log.rest} />
    </>
  );
}

export async function DietPage({ access, athleteId, title, date }: Props) {
  const day = pickDay(date);
  const log = await getDay(athleteId, day);
  const s = summarize(log);
  return (
    <>
      <PageHeader eyebrow={longDay(day)} title={title} actions={<DateNav day={day} today={today()} />}>
        {s.mealsLogged} of 4 meals logged{s.grams > 0 && ` · ${grams(s.grams)}`}
      </PageHeader>
      <DietLog access={access} day={day} items={log.meals} />
    </>
  );
}
