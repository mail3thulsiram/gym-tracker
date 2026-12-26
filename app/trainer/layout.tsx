import Link from "next/link";
import type { ReactNode } from "react";
import { LogOut } from "lucide-react";
import { signOut } from "@/actions/auth";
import { LiveRefresh } from "@/components/LiveRefresh";
import { Logo } from "@/components/ui";
import { requireTrainer } from "@/lib/auth";
import { GYM_NAME } from "@/lib/constants";

export const metadata = { title: "Athletes" };

export default async function TrainerLayout({ children }: { children: ReactNode }) {
  const trainer = await requireTrainer();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 bg-ink text-ground">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
          <Link href="/trainer" className="flex min-w-0 items-center gap-2.5 rounded-lg text-[15px] font-bold">
            <Logo /> <span className="truncate">{GYM_NAME}</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-night-text sm:block">{trainer.name}</span>
            <form action={signOut}>
              <button className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 px-3 text-sm text-night-text hover:bg-white/10">
                <LogOut size={16} aria-hidden /> Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:px-6 md:py-8">{children}</main>
      <LiveRefresh />
    </div>
  );
}
