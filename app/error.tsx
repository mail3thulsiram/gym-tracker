"use client";

import { Button, Empty } from "@/components/ui";

export default function ErrorPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-4 px-4">
      <Empty title="Something went wrong">We could not load this page. Check your internet and try again.</Empty>
      <Button onClick={() => window.location.reload()}>Try again</Button>
    </main>
  );
}
