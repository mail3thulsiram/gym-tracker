import { AddAthlete } from "@/components/AddAthlete";
import { AthleteList } from "@/components/AthleteList";
import { DateNav } from "@/components/DateNav";
import { Card, Empty, PageHeader, cx } from "@/components/ui";
import { requireTrainer } from "@/lib/auth";
import { getAthletes, getLogs } from "@/lib/data";
import { clock, longDay, pickDay, today } from "@/lib/dates";
import { grams, muscleTitle, plural, summarize } from "@/lib/summary";

export default async function TrainerPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  await requireTrainer();
  const now = today();
  const day = pickDay((await searchParams).date);
  const [athletes, logs] = await Promise.all([getAthletes(), getLogs(day, day)]);

  const rows = athletes.map((a) => {
    const log = logs(a.id, day);
    const s = summarize(log);
    return {
      id: a.id,
      name: a.name,
      phone: a.phone,
      goal: a.goal,
      status: s.status,
      workout: s.sets > 0 ? `${muscleTitle(s.muscles)} · ${plural(s.sets, "set")}` : s.rest ? "Rest day" : "No workout yet",
      meals: `Meals ${s.mealsLogged}/4${s.grams > 0 ? ` · ${grams(s.grams)}` : ""}`,
      reportSent: log.report?.sentAt ? clock(log.report.sentAt) : null,
    };
  });
  const count = (status: string) => rows.filter((r) => r.status === status).length;
  const sent = rows.filter((r) => r.reportSent).length;
  const stats = [
    { label: "Logged", value: count("logged"), note: "Workout and all 4 meals", color: "text-ok" },
    { label: "Partial", value: count("partial"), note: "Something still missing", color: "text-warn" },
    { label: "Nothing logged", value: count("missed"), note: "Worth a nudge", color: "text-bad" },
    { label: "Reports sent", value: sent, note: `${rows.filter((r) => r.status !== "missed" && !r.reportSent).length} waiting for you`, color: "" },
  ];

  return (
    <>
      <PageHeader eyebrow={longDay(day)} title="All athletes" actions={<AddAthlete />}>
        {rows.length === 0 ? "No athletes yet." : `${count("logged")} of ${rows.length} fully logged`}
      </PageHeader>
      {rows.length === 0 ? (
        <Empty title="Add your first athlete">Enter their name and goal, then open them to send their private link on WhatsApp.</Empty>
      ) : (
        <>
          <DateNav day={day} today={now} />
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((s, i) => (
              <Card key={s.label} className={cx("flex flex-col gap-1 p-4 md:p-5", i === 3 && "border-volt bg-volt!")}>
                <dt className="text-[13px] font-semibold">{s.label}</dt>
                <dd className={cx("font-display text-5xl leading-none font-bold", s.color)}>{s.value}</dd>
                <dd className="text-[13px]">{s.note}</dd>
              </Card>
            ))}
          </dl>
          <AthleteList rows={rows} query={day === now ? "" : `?date=${day}`} />
        </>
      )}
    </>
  );
}
