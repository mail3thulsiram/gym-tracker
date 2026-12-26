// Creates the tables. Runs by itself before every build, and with `npm run db:setup`.
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import postgres from "postgres";

if (!process.env.DATABASE_URL && existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.warn("No DATABASE_URL yet, skipping table setup. Connect Neon, then redeploy.");
  process.exit(0);
}

const clean = new URL(url);
clean.searchParams.delete("channel_binding");

const sql = postgres(clean.toString(), { max: 1, onnotice: () => {} });
const schema = await readFile(new URL("../db/schema.sql", import.meta.url), "utf8");
await sql.begin(async (tx) => {
  // Two builds at the same time wait for each other here.
  await tx`select pg_advisory_xact_lock(727001)`;
  await tx.unsafe(schema);
});
await sql.end();
console.log("Database tables are ready.");
