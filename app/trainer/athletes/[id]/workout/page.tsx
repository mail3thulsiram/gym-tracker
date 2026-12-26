import { notFound } from "next/navigation";
import { WorkoutPage } from "@/components/LogPages";
import { requireTrainer } from "@/lib/auth";
import { getAthlete } from "@/lib/data";
import { firstName } from "@/lib/summary";

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ date?: string }> }) {
  await requireTrainer();
  const athlete = await getAthlete((await params).id);
  if (!athlete) notFound();
  const { date } = await searchParams;
  return <WorkoutPage access={{ athleteId: athlete.id }} athleteId={athlete.id} title={`${firstName(athlete.name)}'s workout`} date={date} />;
}
