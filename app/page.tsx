import Link from "next/link";
import { ArrowRight, Dumbbell, FileText, Link2 } from "lucide-react";
import { Logo, buttonClass } from "@/components/ui";
import { GYM_NAME } from "@/lib/constants";

const steps = [
  { icon: Link2, title: "Trainer shares a link", body: "Add an athlete with a name and a goal, then send them their private link on WhatsApp. No password to remember." },
  { icon: Dumbbell, title: "Athlete logs the day", body: "They open the link on their phone and enter sets, reps and weight, plus four meals in grams. The trainer sees it on his screen." },
  { icon: FileText, title: "Trainer sends the report", body: "Totals are already worked out. The trainer adds feedback and the next session plan, and the athlete reads it on the same link." },
];

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <section className="bg-ink text-ground">
        <div className="mx-auto flex max-w-6xl flex-col gap-16 px-4 pt-5 pb-20 md:px-6 md:pb-28">
          <header className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-3 text-lg font-bold"><Logo size={38} /> {GYM_NAME}</span>
            <Link href="/login" className={buttonClass({ variant: "accent" })}>Trainer sign in</Link>
          </header>
          <div className="flex flex-col gap-6">
            <h1 className="font-display text-6xl leading-[0.9] font-bold uppercase sm:text-8xl">
              Every set.<br />Every meal.<br /><span className="text-volt">Every day.</span>
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-night-text">
              Athletes log their workouts and meals from their phone. The trainer checks the day and sends a short report every evening.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/login" className={buttonClass({ variant: "accent", size: "lg" })}>
                Trainer sign in <ArrowRight size={18} aria-hidden />
              </Link>
              <span className="text-sm text-night-muted">Athletes: open the link your trainer sent you.</span>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-16 md:px-6 md:py-20">
        <h2 className="font-display text-5xl leading-none font-bold uppercase">How it works</h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-6">
              <span className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl bg-ink text-volt"><s.icon size={22} aria-hidden /></span>
                <span aria-hidden className="font-display text-4xl leading-none font-bold text-[#c9c9c0]">{i + 1}</span>
              </span>
              <h3 className="text-xl font-bold">{s.title}</h3>
              <p className="text-[15px] leading-relaxed text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>
      <footer className="border-t border-line px-4 py-6 text-center text-sm text-muted">© {GYM_NAME}</footer>
    </div>
  );
}
