"use client";

import { useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, shortDay } from "@/lib/dates";

const arrow = "grid size-10 place-items-center rounded-lg hover:bg-soft disabled:opacity-30";

export function DateNav({ day, today }: { day: string; today: string }) {
  const router = useRouter();
  const path = usePathname();
  const input = useRef<HTMLInputElement>(null);
  const go = (d: string) => router.push(d >= today ? path : `${path}?date=${d}`, { scroll: false });
  const label = day === today ? "Today" : day === addDays(today, -1) ? "Yesterday" : shortDay(day);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div role="group" aria-label="Choose day" className="relative inline-flex items-center gap-0.5 rounded-xl border border-line bg-white p-1">
        <button type="button" aria-label="Previous day" className={arrow} onClick={() => go(addDays(day, -1))}>
          <ChevronLeft size={18} aria-hidden />
        </button>
        <button type="button" className="min-h-10 rounded-lg px-2.5 text-sm font-bold hover:bg-soft" onClick={() => input.current?.showPicker()}>
          {label}
          <span className="sr-only">, pick a date</span>
        </button>
        <input
          ref={input}
          type="date"
          tabIndex={-1}
          aria-hidden
          value={day}
          max={today}
          onChange={(e) => e.target.value && e.target.value <= today && go(e.target.value)}
          className="pointer-events-none absolute bottom-0 left-1/2 size-px opacity-0"
        />
        <button type="button" aria-label="Next day" className={arrow} disabled={day >= today} onClick={() => go(addDays(day, 1))}>
          <ChevronRight size={18} aria-hidden />
        </button>
      </div>
      {day !== today && (
        <button type="button" onClick={() => go(today)} className="min-h-10 rounded-lg px-2 text-[13px] font-semibold text-muted underline underline-offset-2 hover:text-ink">
          Back to today
        </button>
      )}
    </div>
  );
}
