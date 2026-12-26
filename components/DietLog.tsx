"use client";

import { useRef, useState } from "react";
import { Plus, X } from "lucide-react";
import { addFood, removeFood } from "@/actions/log";
import type { LogAccess } from "@/lib/access";
import { FOODS, MEALS, MEAL_LABELS, type Meal } from "@/lib/constants";
import { grams as g, type MealItem } from "@/lib/summary";
import { useAction } from "./Toast";
import { Badge, Button, Card, IconButton, inputClass } from "./ui";

export function DietLog({ access, day, items }: { access: LogAccess; day: string; items: MealItem[] }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid items-start gap-4 md:grid-cols-2">
        {MEALS.map((meal) => (
          <MealCard key={`${day}-${meal}`} access={access} day={day} meal={meal} items={items.filter((i) => i.meal === meal)} />
        ))}
      </div>
      <p className="text-xs text-muted">Every item saves right away.</p>
    </div>
  );
}

function MealCard({ access, day, meal, items }: { access: LogAccess; day: string; meal: Meal; items: MealItem[] }) {
  const act = useAction();
  const [food, setFood] = useState("");
  const [grams, setGrams] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const foodBox = useRef<HTMLInputElement>(null);
  const label = MEAL_LABELS[meal];

  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold">{label}</h2>
        {items.length > 0 ? <Badge tone="ok">Logged</Badge> : <Badge tone="warn">Not logged</Badge>}
      </div>

      {items.length > 0 && (
        <ul className="flex flex-col">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-2 border-t border-line py-1 text-[15px]">
              <span className="min-w-0 truncate">{item.food}</span>
              <span className="flex items-center gap-1 font-bold tabular-nums">
                {g(item.grams)}
                <IconButton label={`Remove ${item.food}`} onClick={() => act(removeFood(access, item.id))}>
                  <X size={16} aria-hidden />
                </IconButton>
              </span>
            </li>
          ))}
          <li className="border-t border-line pt-2 text-[13px] text-muted">Total {g(items.reduce((n, i) => n + i.grams, 0))}</li>
        </ul>
      )}

      <form
        noValidate
        className="flex flex-col gap-2 rounded-xl bg-soft p-3"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          const result = await addFood(access, { day, meal, food, grams: Number(grams) }).catch(() => null);
          setBusy(false);
          if (!result?.ok) return setError(result?.error ?? "No connection. Try again.");
          setFood("");
          setGrams("");
          setError("");
          foodBox.current?.focus();
        }}
      >
        <div className="grid grid-cols-[minmax(0,1fr)_92px] gap-2">
          <label className="flex flex-col gap-1 text-xs font-semibold">
            Food
            <input ref={foodBox} id={`${meal}-food`} list={`${meal}-options`} autoComplete="off" maxLength={60} placeholder={`e.g. ${FOODS[meal][0]}`} value={food} onChange={(e) => setFood(e.target.value)} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold">
            Grams
            <input id={`${meal}-grams`} inputMode="numeric" autoComplete="off" placeholder="0" value={grams} onChange={(e) => /^\d{0,4}$/.test(e.target.value) && setGrams(e.target.value)} className={inputClass} />
          </label>
        </div>
        <datalist id={`${meal}-options`}>
          {FOODS[meal].map((f) => <option key={f} value={f} />)}
        </datalist>
        {error && <p role="alert" className="text-xs font-semibold text-bad">{error}</p>}
        <Button type="submit" disabled={busy}>
          <Plus size={16} aria-hidden />
          Add to {label.toLowerCase()}
        </Button>
      </form>
    </Card>
  );
}
