"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Status } from "@/lib/summary";
import { Avatar, Empty, StatusBadge, cx, inputClass } from "./ui";

export type AthleteRow = { id: string; name: string; phone: string; goal: string | null; status: Status; workout: string; meals: string; reportSent: string | null };
type Filter = "all" | Status | "waiting";

const isWaiting = (r: AthleteRow) => r.status !== "missed" && !r.reportSent;

export function AthleteList({ rows, query }: { rows: AthleteRow[]; query: string }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const matches = (r: AthleteRow, f: Filter) => f === "all" || (f === "waiting" ? isWaiting(r) : r.status === f);
  const filters: [Filter, string][] = [["all", "All"], ["logged", "Logged"], ["partial", "Partial"], ["missed", "Nothing logged"], ["waiting", "Report waiting"]];
  const text = search.trim().toLowerCase();
  const shown = rows.filter((r) => matches(r, filter) && (r.name.toLowerCase().includes(text) || r.phone.includes(text)));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Filter athletes" className="flex flex-wrap gap-2">
          {filters.map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={cx("inline-flex min-h-10 items-center gap-1.5 rounded-full border-[1.5px] px-4 text-[13px] font-semibold transition", filter === value ? "border-ink bg-ink text-ground" : "border-field bg-white hover:border-ink")}
            >
              {label}
              <span className={filter === value ? "text-volt" : "text-muted"}>{rows.filter((r) => matches(r, value)).length}</span>
            </button>
          ))}
        </div>
        <input type="search" aria-label="Search athletes" placeholder="Search athletes" value={search} onChange={(e) => setSearch(e.target.value)} className={cx(inputClass, "sm:w-64")} />
      </div>

      {shown.length === 0 && <Empty title="No athletes match">Try another filter or search.</Empty>}
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((r) => (
          <li key={r.id}>
            <Link href={`/trainer/athletes/${r.id}${query}`} className="flex h-full flex-col gap-3 rounded-2xl border border-line bg-white p-4 transition hover:border-ink">
              <span className="flex items-start justify-between gap-3">
                <span className="flex min-w-0 items-center gap-3">
                  <Avatar name={r.name} />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-[15px] font-bold">{r.name}</span>
                    <span className="truncate text-xs text-muted">{r.goal ?? "No goal set"}</span>
                  </span>
                </span>
                <StatusBadge status={r.status} />
              </span>
              <span className="flex flex-col gap-1 text-sm">
                <span>{r.workout}</span>
                <span>{r.meals}</span>
              </span>
              <span className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3 text-[13px]">
                <span className={isWaiting(r) ? "font-semibold text-warn" : "text-muted"}>
                  {r.reportSent ? `Report sent ${r.reportSent}` : isWaiting(r) ? "Report waiting for you" : "Nothing logged this day"}
                </span>
                <span className="flex items-center gap-1 font-semibold">Open <ArrowRight size={14} aria-hidden /></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
