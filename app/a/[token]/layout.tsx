import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { LiveRefresh } from "@/components/LiveRefresh";
import { Tabs } from "@/components/Tabs";
import { Logo } from "@/components/ui";
import { GYM_NAME } from "@/lib/constants";
import { getAthleteByToken } from "@/lib/data";
import { firstName } from "@/lib/summary";

// Keep the athlete's name out of the title: chat apps show it as a preview.
export const metadata: Metadata = { title: "Your log", robots: { index: false, follow: false } };

export default async function AthleteLinkLayout({ children, params }: { children: ReactNode; params: Promise<{ token: string }> }) {
  const { token } = await params;
  const athlete = await getAthleteByToken(token);
  if (!athlete) notFound();
  const base = `/a/${token}`;
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 bg-ink text-ground">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3">
          <span className="flex min-w-0 items-center gap-2.5 text-[15px] font-bold"><Logo /> <span className="truncate">{GYM_NAME}</span></span>
          <span className="truncate text-sm text-night-text">Hi, {firstName(athlete.name)}</span>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6">
        <Tabs
          label="Your pages"
          items={[
            { href: base, label: "Workout" },
            { href: `${base}/diet`, label: "Diet" },
            { href: `${base}/report`, label: "Report" },
          ]}
        />
        {children}
      </main>
      <footer className="px-4 py-6 text-center text-xs text-muted">This is your private page. Don&apos;t share the link.</footer>
      <LiveRefresh />
    </div>
  );
}
