"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cx } from "./ui";

/** Links that look like tabs and keep the chosen date. */
export function Tabs({ label, items }: { label: string; items: { href: string; label: string }[] }) {
  const path = usePathname();
  const date = useSearchParams().get("date");
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {items.map((item) => {
        const current = path === item.href;
        return (
          <Link
            key={item.href}
            href={date ? `${item.href}?date=${date}` : item.href}
            aria-current={current ? "page" : undefined}
            className={cx(
              "inline-flex min-h-11 items-center rounded-full border-[1.5px] px-4 text-[13px] font-semibold transition",
              current ? "border-ink bg-ink text-ground" : "border-field bg-white hover:border-ink",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
