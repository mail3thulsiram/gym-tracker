"use client";

import { useEffect, useRef, useState } from "react";
import { Moon, Plus, Trash2, X } from "lucide-react";
import { addExercise, addSet, deleteExercise, removeSet, saveSet, setRestDay } from "@/actions/log";
import type { LogAccess } from "@/lib/access";
import { EXERCISES, MAX_SETS, MUSCLES, type Muscle } from "@/lib/constants";
import { isDone, kg, plural, volumeOf, type SetRow, type Workout } from "@/lib/summary";
import { Confirm, Modal } from "./Modal";
import { useAction } from "./Toast";
import { Button, Card, Empty, ErrorText, Field, IconButton, cx, inputClass } from "./ui";

const grid = "grid grid-cols-[32px_minmax(0,1fr)_minmax(0,1fr)_40px] items-center gap-2";

export function WorkoutLog({ access, day, workouts, rest }: { access: LogAccess; day: string; workouts: Workout[]; rest: boolean }) {
  const act = useAction();
  const [adding, setAdding] = useState(false);
  const empty = workouts.length === 0;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-2.5">
        <Button variant="accent" onClick={() => setAdding(true)}>
          <Plus size={18} aria-hidden />
          Add exercise
        </Button>
        {empty && !rest && (
          <Button variant="outline" onClick={() => act(setRestDay(access, { day, rest: true }), "Marked as a rest day")}>
            <Moon size={16} aria-hidden />
            Mark as rest day
          </Button>
        )}
      </div>

      {empty && rest && (
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-ink px-4 py-4 text-sm font-semibold text-ground">
          <span className="flex items-center gap-3">
            <Moon size={18} className="text-volt" aria-hidden />
            Rest day
          </span>
          <button type="button" className="min-h-10 rounded-lg px-3 text-volt hover:bg-white/10" onClick={() => act(setRestDay(access, { day, rest: false }))}>
            Undo
          </button>
        </div>
      )}
      {empty && !rest && <Empty title="No exercises yet">Add each exercise, then fill in reps and weight for every set.</Empty>}

      {!empty && (
        <>
          <div className="grid items-start gap-4 lg:grid-cols-2">
            {workouts.map((w) => (
              <ExerciseCard key={w.id} access={access} workout={w} />
            ))}
          </div>
          <p className="text-xs text-muted">Saved as you type.</p>
        </>
      )}

      <AddExercise access={access} day={day} open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}

function ExerciseCard({ access, workout: w }: { access: LogAccess; workout: Workout }) {
  const act = useAction();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const volume = volumeOf(w);

  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-base font-bold">{w.exercise}</h2>
          <p className="text-xs text-muted">
            {w.muscle} · {w.sets.filter(isDone).length}/{plural(w.sets.length, "set")}
            {volume > 0 && ` · ${kg(volume)}`}
          </p>
        </div>
        <IconButton label={`Delete ${w.exercise}`} className="hover:text-bad" onClick={() => setAsking(true)}>
          <Trash2 size={18} aria-hidden />
        </IconButton>
      </div>

      <div className={cx(grid, "text-[11px] font-semibold tracking-wider text-muted uppercase")}>
        <span>Set</span>
        <span>Reps</span>
        <span>Weight kg</span>
        <span />
      </div>
      {w.sets.map((s, i) => (
        <SetInputs
          key={s.id}
          access={access}
          set={s}
          label={`${w.exercise}, set ${i + 1}`}
          number={i + 1}
          onRemove={w.sets.length > 1 ? () => act(removeSet(access, s.id)) : undefined}
        />
      ))}

      {w.sets.length < MAX_SETS && (
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await act(addSet(access, w.id));
            setBusy(false);
          }}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-[1.5px] border-dashed border-[#9c9c94] text-sm font-semibold transition hover:border-ink hover:bg-soft disabled:opacity-50"
        >
          <Plus size={16} aria-hidden />
          Add set
        </button>
      )}

      <Confirm
        open={asking}
        onClose={() => setAsking(false)}
        title={`Delete ${w.exercise}?`}
        body="Its sets are removed too."
        action="Delete exercise"
        onConfirm={() => act(deleteExercise(access, w.id))}
      />
    </Card>
  );
}

const show = (n: number | null) => (n === null ? "" : String(n));
const read = (text: string) => (text === "" || text === "." ? null : Number(text));

/** Reps and weight for one set. Saves half a second after typing stops, or when you leave the box. */
function SetInputs({ access, set, label, number, onRemove }: { access: LogAccess; set: SetRow; label: string; number: number; onRemove?: () => void }) {
  const act = useAction();
  const [reps, setReps] = useState(show(set.reps));
  const [weight, setWeight] = useState(show(set.weight));
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const waiting = useRef<(() => void) | null>(null); // the save that has not run yet
  const focused = useRef(false);
  const saving = useRef(0);

  // Someone else (trainer or athlete) changed this set: show it, unless we are typing.
  useEffect(() => {
    if (focused.current || waiting.current || saving.current > 0) return;
    setReps(show(set.reps));
    setWeight(show(set.weight));
  }, [set.reps, set.weight]);

  const flush = () => {
    clearTimeout(timer.current);
    waiting.current?.();
  };
  // Leaving the page (for example to the Diet tab) must not lose the last number.
  useEffect(() => () => flush(), []);

  const change = (nextReps: string, nextWeight: string) => {
    setReps(nextReps);
    setWeight(nextWeight);
    waiting.current = () => {
      waiting.current = null;
      saving.current++;
      void act(saveSet(access, { id: set.id, reps: read(nextReps), weight: read(nextWeight) })).then(() => {
        saving.current--;
      });
    };
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, 500);
  };

  const box = {
    type: "text",
    autoComplete: "off",
    placeholder: "0",
    className: cx(inputClass, "font-semibold tabular-nums"),
    onFocus: (e: React.FocusEvent<HTMLInputElement>) => {
      focused.current = true;
      e.target.select();
    },
    onBlur: () => {
      focused.current = false;
      flush();
    },
  } as const;

  return (
    <div className={grid}>
      <span className="text-sm font-bold">{number}</span>
      <input
        {...box}
        inputMode="numeric"
        aria-label={`${label}, reps`}
        value={reps}
        onChange={(e) => /^\d{0,3}$/.test(e.target.value) && change(e.target.value, weight)}
      />
      <input
        {...box}
        inputMode="decimal"
        aria-label={`${label}, weight in kg, 0 for bodyweight`}
        value={weight}
        onChange={(e) => {
          const text = e.target.value.replace(",", ".");
          if (/^\d{0,3}(\.\d{0,2})?$/.test(text)) change(reps, text);
        }}
      />
      {onRemove ? (
        <IconButton label={`Remove set ${number}`} onClick={onRemove}>
          <X size={16} aria-hidden />
        </IconButton>
      ) : (
        <span />
      )}
    </div>
  );
}

function AddExercise({ access, day, open, onClose }: { access: LogAccess; day: string; open: boolean; onClose: () => void }) {
  const [muscle, setMuscle] = useState<Muscle>("Chest");
  const [exercise, setExercise] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setExercise("");
      setError("");
    }
  }, [open]);

  return (
    <Modal open={open} onClose={onClose} title="Add exercise">
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          const result = await addExercise(access, { day, muscle, exercise }).catch(() => null);
          setBusy(false);
          if (result?.ok) onClose();
          else setError(result?.error ?? "No connection. Try again.");
        }}
      >
        <fieldset>
          <legend className="mb-2 text-[13px] font-semibold">Muscle</legend>
          <div className="flex flex-wrap gap-2">
            {MUSCLES.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={m === muscle}
                onClick={() => setMuscle(m)}
                className={cx("min-h-10 rounded-full border-[1.5px] px-4 text-[13px] font-semibold transition", m === muscle ? "border-ink bg-ink text-ground" : "border-field bg-white hover:border-ink")}
              >
                {m}
              </button>
            ))}
          </div>
        </fieldset>
        <Field label="Exercise" id="exercise-name">
          <input id="exercise-name" autoComplete="off" maxLength={60} placeholder={`e.g. ${EXERCISES[muscle][0]}`} value={exercise} onChange={(e) => setExercise(e.target.value)} className={inputClass} />
        </Field>
        <div className="flex flex-wrap gap-2">
          {EXERCISES[muscle].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setExercise(name)}
              className={cx("min-h-9 rounded-lg px-3 text-[13px] font-medium transition", exercise === name ? "bg-volt font-bold" : "bg-chip hover:bg-line")}
            >
              {name}
            </button>
          ))}
        </div>
        <ErrorText>{error}</ErrorText>
        <div className="flex gap-2.5">
          <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="accent" className="flex-1" disabled={busy}>Add exercise</Button>
        </div>
      </form>
    </Modal>
  );
}
