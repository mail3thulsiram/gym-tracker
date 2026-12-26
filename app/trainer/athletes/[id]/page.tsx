import { notFound } from "next/navigation";
import { DateNav } from "@/components/DateNav";
import { DietSummary, VolumeChart, WorkoutSummary } from "@/components/DaySummary";
import { ReportForm } from "@/components/ReportForm";
import { ShareLink } from "@/components/ShareLink";
import { PageHeader, StatusBadge } from "@/components/ui";
import { requireTrainer } from "@/lib/auth";
import { getAthlete, getWeek } from "@/lib/data";
import { clock, fullDate, longDay, pickDay, today } from "@/lib/dates";
import { firstName, summarize, summaryLines } from "@/lib/summary";

export default async function AthletePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ date?: string }> }) {
  await requireTrainer();
  const athlete = await getAthlete((await params).id);
  if (!athlete) notFound();
  const day = pickDay((await searchParams).date);
  const { day: log, week } = await getWeek(athlete.id, day);
  const summary = summarize(log);
  const name = firstName(athlete.name);

  return (
    <>
      <PageHeader eyebrow={longDay(day)} title={athlete.name} actions={<DateNav day={day} today={today()} />}>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <StatusBadge status={summary.status} />
          {athlete.goal ?? "No goal set"} · Since {fullDate(athlete.createdAt)}
          {athlete.phone && ` · ${athlete.phone}`}
        </span>
      </PageHeader>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          <WorkoutSummary day={log} summary={summary} />
          <DietSummary day={log} summary={summary} />
          <VolumeChart week={week} day={day} />
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <ReportForm
            key={`${athlete.id}-${day}`}
            athleteId={athlete.id}
            name={name}
            day={day}
            lines={summaryLines(summary)}
            report={log.report}
            sentAt={log.report?.sentAt ? clock(log.report.sentAt) : null}
          />
          <ShareLink athleteId={athlete.id} name={name} phone={athlete.phone} token={athlete.linkToken} />
        </div>
      </div>
    </>
  );
}
