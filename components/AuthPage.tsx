import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { GYM_NAME } from "@/lib/constants";
import { Logo } from "./ui";

export function AuthPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-ink p-12 text-ground lg:flex">
        <span className="flex items-center gap-3 text-lg font-bold"><Logo size={40} /> {GYM_NAME}</span>
        <p className="font-display text-7xl leading-[0.95] font-bold uppercase">
          Train.<br />Log.<br /><span className="text-volt">Improve.</span>
        </p>
        <p className="max-w-md text-night-text">Every athlete&apos;s sets, meals and daily report in one place.</p>
      </aside>
      <main className="flex items-center justify-center px-5 py-10">
        <div className="flex w-full max-w-md flex-col gap-7">
          <div className="flex flex-col gap-2">
            <Link href="/" className="mb-2 inline-flex w-fit items-center gap-1.5 text-[13px] font-semibold text-muted hover:text-ink">
              <ArrowLeft size={15} aria-hidden /> Back to homepage
            </Link>
            <h1 className="font-display text-4xl leading-none font-bold uppercase">{title}</h1>
            <p className="text-sm leading-relaxed text-muted">{intro}</p>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

export function NotConnected() {
  return (
    <AuthPage title="Database not connected" intro="In Vercel, open Storage, connect a Neon database to this project, then redeploy. The README has the steps.">
      {null}
    </AuthPage>
  );
}
