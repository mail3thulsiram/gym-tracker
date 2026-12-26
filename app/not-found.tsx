import Link from "next/link";
import { Empty } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-4 px-4">
      <Empty title="This page doesn't exist">
        If you opened a private link, it may be old. Ask your trainer to send you the new one. <Link href="/" className="font-semibold text-ink underline">Go to the homepage</Link>
      </Empty>
    </main>
  );
}
