"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { saveReport } from "@/actions/report";
import type { Report } from "@/lib/summary";
import { useAction } from "./Toast";
import { Badge, Button, Card, Field, inputClass } from "./ui";

export function ReportForm({ athleteId, name, day, lines, report, sentAt }: { athleteId: string; name: string; day: string; lines: string[]; report: Report | null; sentAt: string | null }) {
  const act = useAction();
  const [feedback, setFeedback] = useState(report?.feedback ?? "");
  const [focus, setFocus] = useState(report?.focus ?? "");
  const [plan, setPlan] = useState(report?.plan ?? "");
  const [busy, setBusy] = useState(false);

  const save = async (send: boolean) => {
    setBusy(true);
    await act(saveReport({ athleteId, day, feedback, focus, plan, send }), send ? `${name} can read it on their link now` : "Draft saved");
    setBusy(false);
  };

  return (
    <Card className="flex flex-col gap-4 border-[1.5px] border-ink p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Daily report</h2>
        {sentAt ? <Badge tone="ok">Sent {sentAt}</Badge> : <Badge>{report ? "Draft" : "Not sent"}</Badge>}
      </div>
      <ul className="flex list-disc flex-col gap-1 rounded-xl bg-soft py-4 pr-4 pl-8 text-sm leading-relaxed">
        {lines.map((line) => <li key={line}>{line}</li>)}
      </ul>
      <Field label="Your feedback" id="report-feedback">
        <textarea id="report-feedback" rows={4} maxLength={2000} placeholder="What went well, and what to fix next time" value={feedback} onChange={(e) => setFeedback(e.target.value)} className={`${inputClass} resize-y py-3 leading-relaxed`} />
      </Field>
      <Field label="Next session focus" id="report-focus">
        <input id="report-focus" maxLength={100} placeholder="e.g. Back & biceps" value={focus} onChange={(e) => setFocus(e.target.value)} className={inputClass} />
      </Field>
      <Field label="Next session plan" id="report-plan" hint="One exercise per line">
        <textarea id="report-plan" rows={4} maxLength={2000} placeholder={"Lat pulldown 4×10\nBarbell curl 3×10"} value={plan} onChange={(e) => setPlan(e.target.value)} className={`${inputClass} resize-y py-3 leading-relaxed`} />
      </Field>
      <div className="flex flex-col gap-2">
        <Button variant="accent" size="lg" disabled={busy} onClick={() => save(true)}>
          <Send size={18} aria-hidden />
          {sentAt ? "Update report" : `Send to ${name}`}
        </Button>
        {!sentAt && <Button variant="outline" disabled={busy} onClick={() => save(false)}>Save draft</Button>}
      </div>
    </Card>
  );
}
