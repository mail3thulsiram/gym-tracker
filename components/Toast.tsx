"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import type { Result } from "@/lib/result";

const ToastContext = createContext<(message: string) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<{ id: number; text: string } | null>(null);

  const show = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setMessage({ id, text });
    setTimeout(() => setMessage((now) => (now?.id === id ? null : now)), 3500);
  }, []);

  return (
    <ToastContext value={show}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-6 z-50 flex justify-center">
        {message && <div className="rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-ground shadow-lg">{message.text}</div>}
      </div>
    </ToastContext>
  );
}

/** Runs an action, shows its error (or the success message), and says if it worked. */
export function useAction() {
  const toast = useToast();
  return useCallback(
    async (work: Promise<Result>, success?: string) => {
      const result = await work.catch((): Result => ({ ok: false, error: "No connection. Check your internet and try again." }));
      if (!result.ok) toast(result.error);
      else if (success) toast(success);
      return result.ok;
    },
    [toast],
  );
}
