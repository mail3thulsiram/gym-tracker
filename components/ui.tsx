import type { ComponentProps, ReactNode } from "react";
import { Dumbbell } from "lucide-react";
import type { Status } from "@/lib/summary";

export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

const variants = {
  primary: "bg-ink text-ground hover:bg-black",
  accent: "bg-volt text-ink hover:brightness-95",
  outline: "border-[1.5px] border-ink bg-white text-ink hover:bg-soft",
  night: "border border-white/30 text-ground hover:bg-white/10",
  danger: "border border-bad bg-white text-bad hover:bg-bad-soft",
};
const sizes = { sm: "min-h-9 px-3 text-[13px]", md: "min-h-11 px-4 text-sm", lg: "min-h-13 px-5 text-[15px]" };
type Look = { variant?: keyof typeof variants; size?: keyof typeof sizes };

export const buttonClass = ({ variant = "primary", size = "md" }: Look = {}, extra?: string) =>
  cx(
    "inline-flex items-center justify-center gap-2 rounded-xl font-semibold whitespace-nowrap transition disabled:cursor-not-allowed disabled:opacity-45",
    sizes[size],
    variants[variant],
    extra,
  );

export function Button({ variant, size, className, type = "button", ...rest }: Look & ComponentProps<"button">) {
  return <button type={type} className={buttonClass({ variant, size }, className)} {...rest} />;
}

export function IconButton({ label, className, ...rest }: { label: string } & ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx("grid size-10 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-chip hover:text-ink", className)}
      {...rest}
    />
  );
}

export const inputClass =
  "w-full min-h-11 rounded-xl border border-field bg-white px-3.5 text-base text-ink transition focus:border-ink sm:text-[15px]";

export function Field({ label, id, hint, className, children }: { label: string; id: string; hint?: string; className?: string; children: ReactNode }) {
  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-[13px] font-semibold">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function ErrorText({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-xl bg-bad-soft px-3.5 py-2.5 text-sm font-semibold text-bad">
      {children}
    </p>
  );
}

export function Card({ className, ...rest }: ComponentProps<"section">) {
  return <section className={cx("rounded-2xl border border-line bg-white", className)} {...rest} />;
}

const tones = { ok: "bg-ok-soft text-ok", warn: "bg-warn-soft text-warn", bad: "bg-bad-soft text-bad", plain: "bg-chip text-ink" };
export function Badge({ tone = "plain", children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return <span className={cx("rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap", tones[tone])}>{children}</span>;
}

const statuses = { logged: ["ok", "Logged"], partial: ["warn", "Partial"], missed: ["bad", "Nothing logged"] } as const;
export function StatusBadge({ status }: { status: Status }) {
  const [tone, label] = statuses[status];
  return <Badge tone={tone}>{label}</Badge>;
}

export function Avatar({ name, large }: { name: string; large?: boolean }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
  return (
    <span
      aria-hidden
      className={cx("grid shrink-0 place-items-center rounded-full bg-ink font-bold text-volt", large ? "size-16 font-display text-2xl" : "size-10 text-[13px]")}
    >
      {initials}
    </span>
  );
}

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <span aria-hidden className="grid shrink-0 place-items-center rounded-lg bg-volt text-ink" style={{ width: size, height: size }}>
      <Dumbbell size={Math.round(size * 0.56)} strokeWidth={2.4} />
    </span>
  );
}

export function PageHeader({ eyebrow, title, children, actions }: { eyebrow: string; title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-muted">{eyebrow}</span>
        <h1 className="font-display text-4xl leading-none font-bold break-words uppercase md:text-5xl">{title}</h1>
        {children && <div className="text-sm text-muted">{children}</div>}
      </div>
      {actions}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-field px-6 py-12 text-center">
      <Dumbbell size={28} className="text-muted" aria-hidden />
      <h2 className="text-base font-bold">{title}</h2>
      <div className="max-w-sm text-sm leading-relaxed text-muted">{children}</div>
    </div>
  );
}
