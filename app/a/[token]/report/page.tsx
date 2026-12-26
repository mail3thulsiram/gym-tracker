import { notFound } from "next/navigation";
import { DateNav } from "@/components/DateNav";
import { VolumeChart } from "@/components/DaySummary";
import { Card, Empty, PageHeader } from "@/components/ui";
import { getAthleteByToken, getWeek } from "@/lib/data";
import { clock, longDay, pickDay, today } from "@/lib/dates";
import { summarize, summaryLines } from "@/lib/summary";

export default async function ReportPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ date?: string }> }) {
  const athlete = await getAthleteByToken((await params).token);
  if (!athlete) notFound();
  const day = pickDay((await searchParams).date);
  const { day: log, week } = await getWeek(athlete.id, day);
  const report = log.report?.sentAt ? log.report : null; // drafts stay with the trainer
  const plan = report?.plan.split("\n").map((line) => line.trim()).filter(Boolean) ?? [];

  return (
    <>
      <PageHeader eyebrow={longDay(day)} title="Daily report" actions={<DateNav day={day} today={today()} />}>
        {report?.sentAt ? `Sent by your trainer at ${clock(report.sentAt)}` : "Your numbers update as you log."}
      </PageHeader>
      {report ? (
        <section className="flex flex-col gap-2 rounded-2xl bg-ink p-5 text-ground">
          <h2 className="text-sm font-bold text-volt">Trainer feedback</h2>
          <p className="leading-relaxed break-words whitespace-pre-line text-night-text">{report.feedback}</p>
        </section>
      ) : (
        <Empty title="No report yet">Your trainer has not sent a report for this day.</Empty>
      )}
      {report && (report.focus || plan.length > 0) && (
        <Card className="p-5">
          <h2 className="text-[15px] font-bold break-words">Next session{report.focus && `: ${report.focus}`}</h2>
          <ul className="mt-2">
            {plan.map((line, i) => <li key={i} className="border-t border-line py-2.5 text-sm break-words">{line}</li>)}
          </ul>
        </Card>
      )}
      <Card className="p-5">
        <h2 className="mb-2 text-[15px] font-bold">Your day</h2>
        <ul className="flex list-disc flex-col gap-1 pl-5 text-sm leading-relaxed">
          {summaryLines(summarize(log)).map((line) => <li key={line}>{line}</li>)}
        </ul>
      </Card>
      <VolumeChart week={week} day={day} />
    </>
  );
}
