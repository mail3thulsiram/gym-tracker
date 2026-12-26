import { notFound } from "next/navigation";
import { WorkoutPage } from "@/components/LogPages";
import { getAthleteByToken } from "@/lib/data";

export default async function Page({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ date?: string }> }) {
  const { token } = await params;
  const athlete = await getAthleteByToken(token);
  if (!athlete) notFound();
  const { date } = await searchParams;
  return <WorkoutPage access={{ token }} athleteId={athlete.id} title="Your workout" date={date} />;
}
