"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Reloads the page's data every 30 seconds while the tab is open and visible. */
export function LiveRefresh() {
  const router = useRouter();
  useEffect(() => {
    const update = () => document.visibilityState === "visible" && router.refresh();
    const timer = setInterval(update, 30_000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [router]);
  return null;
}
