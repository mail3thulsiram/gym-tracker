// Days are plain "YYYY-MM-DD" text, so they never shift between time zones.
const TIMEZONE = process.env.GYM_TIMEZONE || "Asia/Kolkata";

const asDate = (day: string) => new Date(`${day}T00:00:00Z`);

export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE }).format(new Date());

export function addDays(day: string, n: number) {
  const d = asDate(day);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function isDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = asDate(value);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** The day in the address bar, or today when it is missing, wrong or in the future. */
export function pickDay(value: unknown) {
  const now = today();
  return isDay(value) && value <= now ? value : now;
}

const format = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(asDate(day));

export const longDay = (day: string) => format(day, { weekday: "long", day: "numeric", month: "long" });
export const shortDay = (day: string) => format(day, { weekday: "short", day: "numeric", month: "short" });
export const weekday = (day: string) => format(day, { weekday: "short" });

export const clock = (at: string) =>
  new Intl.DateTimeFormat("en-US", { timeZone: TIMEZONE, hour: "numeric", minute: "2-digit" }).format(new Date(at));

export const fullDate = (at: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: TIMEZONE, day: "numeric", month: "short", year: "numeric" }).format(new Date(at));
