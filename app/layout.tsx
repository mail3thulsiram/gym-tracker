import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource/barlow-condensed/700.css";
import { ToastProvider } from "@/components/Toast";
import { GYM_NAME } from "@/lib/constants";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: GYM_NAME, template: `%s · ${GYM_NAME}` },
  description: "Workouts, meals and daily reports in one place.",
};
export const viewport: Viewport = { themeColor: "#141414" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
