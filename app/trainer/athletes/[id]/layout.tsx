import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Tabs } from "@/components/Tabs";
import { requireTrainer } from "@/lib/auth";
import { getAthlete } from "@/lib/data";

export default async function AthleteLayout({ children, params }: { children: ReactNode; params: Promise<{ id: string }> }) {
  await requireTrainer();
  const athlete = await getAthlete((await params).id);
  if (!athlete) notFound();
  const base = `/trainer/athletes/${athlete.id}`;
  return (
    <>
      <div className="flex flex-col gap-4">
        <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
          <Link href="/trainer" className="underline-offset-2 hover:text-ink hover:underline">All athletes</Link>
          <span aria-hidden> / </span>
          <span className="font-semibold text-ink">{athlete.name}</span>
        </nav>
        <Tabs
          label={`${athlete.name} pages`}
          items={[
            { href: base, label: "Overview" },
            { href: `${base}/workout`, label: "Log workout" },
            { href: `${base}/diet`, label: "Log diet" },
          ]}
        />
      </div>
      {children}
    </>
  );
}
