import "server-only";
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
import { UserError } from "./result";

const scrypt = promisify(scryptCb) as (p: string, s: Buffer, n: number) => Promise<Buffer>;
const COOKIE = "gym_session";
const SESSION_DAYS = 30;
const MAX_FAILS = 10;

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
export const newToken = () => randomBytes(24).toString("base64url");

// ---------- passwords ----------
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

export async function checkPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":").map((part) => Buffer.from(part, "hex"));
  return timingSafeEqual(await scrypt(password, salt, 64), hash);
}

export function checkSetupCode(code: string) {
  const expected = process.env.SETUP_CODE;
  if (!expected) throw new UserError("SETUP_CODE is not set on the server yet. Add it in Vercel and redeploy.");
  return timingSafeEqual(Buffer.from(sha256(code)), Buffer.from(sha256(expected)));
}

// ---------- slowing down guessing ----------
async function clientIp() {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
}

export async function blockIfTooManyFails() {
  const [{ fails }] = await db()<{ fails: number }[]>`
    select count(*)::int as fails from failed_logins
    where ip = ${await clientIp()} and at > now() - interval '15 minutes'`;
  if (fails >= MAX_FAILS) throw new UserError("Too many wrong tries. Wait 15 minutes and try again.");
}

export async function recordFail() {
  await db()`insert into failed_logins (ip) values (${await clientIp()})`;
  await db()`delete from failed_logins where at < now() - interval '1 day'`;
}

// ---------- sessions ----------
export async function startSession() {
  const token = newToken();
  const expires = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  // The database keeps only a hash, so a leaked table can't be used to sign in.
  await db()`insert into sessions (token_hash, trainer_id, expires_at) values (${sha256(token)}, 1, ${expires})`;
  await db()`delete from sessions where expires_at < now()`;
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db()`delete from sessions where token_hash = ${sha256(token)}`;
  jar.delete(COOKIE);
}

export type Trainer = { name: string; email: string };

export const getTrainer = cache(async (): Promise<Trainer | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await db()<Trainer[]>`
    select t.name, t.email from sessions s join trainer t on t.id = s.trainer_id
    where s.token_hash = ${sha256(token)} and s.expires_at > now()`;
  return row ?? null;
});

/** For pages: send visitors who are not signed in to the login page. */
export async function requireTrainer() {
  return (await getTrainer()) ?? redirect("/login");
}

/** For actions: stop with an error instead. */
export async function assertTrainer() {
  if (!(await getTrainer())) throw new UserError("You are signed out. Sign in again.");
}

export async function trainerExists() {
  const rows = await db()`select 1 from trainer`;
  return rows.length > 0;
}
