"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, MessageCircle, RefreshCw, UserMinus } from "lucide-react";
import { removeAthlete, renewLink } from "@/actions/athletes";
import { GYM_NAME } from "@/lib/constants";
import { Confirm } from "./Modal";
import { useAction, useToast } from "./Toast";
import { Button, Card } from "./ui";

/** WhatsApp wants the number with country code and digits only. A 10-digit number is treated as Indian. */
function whatsappNumber(phone: string) {
  const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
  return digits.length === 10 && !phone.startsWith("+") ? `91${digits}` : digits;
}

export function ShareLink({ athleteId, name, phone, token }: { athleteId: string; name: string; phone: string; token: string }) {
  const toast = useToast();
  const act = useAction();
  const router = useRouter();
  const [asking, setAsking] = useState<"renew" | "remove" | null>(null);

  const link = () => `${window.location.origin}/a/${token}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link());
      toast("Link copied");
    } catch {
      window.prompt("Copy this link:", link());
    }
  };

  const whatsapp = () => {
    const text = `Hi ${name}, this is your private ${GYM_NAME} page. Log your workout and meals here every day, and read my report. Please don't share it:\n${link()}`;
    window.open(`https://wa.me/${whatsappNumber(phone)}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  return (
    <Card className="flex flex-col gap-3 p-5">
      <h2 className="text-[15px] font-bold">{name}&apos;s private link</h2>
      <p className="text-sm leading-relaxed text-muted">
        {name} opens it on their phone to log workouts and meals. No password. Anyone who has the link can open it.
      </p>
      <Button variant="accent" onClick={whatsapp}>
        <MessageCircle size={18} aria-hidden />
        Send on WhatsApp
      </Button>
      <Button variant="outline" onClick={copy}>
        <Copy size={16} aria-hidden />
        Copy link
      </Button>
      <div className="mt-1 flex flex-wrap gap-2 border-t border-line pt-4">
        <Button size="sm" variant="outline" onClick={() => setAsking("renew")}>
          <RefreshCw size={14} aria-hidden />
          Make new link
        </Button>
        <Button size="sm" variant="danger" onClick={() => setAsking("remove")}>
          <UserMinus size={14} aria-hidden />
          Remove athlete
        </Button>
      </div>

      <Confirm
        open={asking === "renew"}
        onClose={() => setAsking(null)}
        title="Make a new link?"
        body={`The old link stops working right away. Send the new one to ${name}.`}
        action="Make new link"
        onConfirm={() => act(renewLink(athleteId), "New link is ready")}
      />
      <Confirm
        open={asking === "remove"}
        onClose={() => setAsking(null)}
        title={`Remove ${name}?`}
        body="They leave your list and their private link stops working."
        action="Remove athlete"
        onConfirm={async () => {
          if (await act(removeAthlete(athleteId), `${name} removed`)) router.replace("/trainer");
        }}
      />
    </Card>
  );
}
