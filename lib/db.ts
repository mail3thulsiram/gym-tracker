import "server-only";
import postgres from "postgres";

const store = globalThis as unknown as { gymSql?: postgres.Sql };

export const hasDatabase = () => Boolean(process.env.DATABASE_URL);

/** One shared connection pool. `prepare: false` is needed for Neon's pooled URL. */
export function db() {
  if (!store.gymSql) {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
    const url = new URL(process.env.DATABASE_URL);
    url.searchParams.delete("channel_binding");
    store.gymSql = postgres(url.toString(), { max: 5, idle_timeout: 20, prepare: false });
  }
  return store.gymSql;
}
