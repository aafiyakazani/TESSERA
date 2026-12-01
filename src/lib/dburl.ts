type Env = Record<string, string | undefined>;

/**
 * Adds safe connection settings to a Postgres URL.
 *
 * Why: Prisma opens up to (2 x CPU + 1) connections per process by default. On a serverless host every
 * request can run in a new instance, and a pooled database (Supabase, Neon...) allows only a few
 * connections in total, so a burst of traffic fails with "too many connections" and the page shows
 * "Application error". On Vercel we therefore default to ONE connection per instance.
 *
 *  - DATABASE_POOL_SIZE overrides the per-instance limit anywhere.
 *  - Anything already written in the URL (connection_limit, pgbouncer, pool_timeout) wins.
 *  - Supabase's transaction pooler (port 6543) needs pgbouncer=true to turn off prepared statements.
 */
export function prepareDatabaseUrl(raw: string | undefined, env: Env = process.env): string | undefined {
  if (!raw || !/^postgres(ql)?:\/\//i.test(raw)) return raw;
  let u: URL;
  try { u = new URL(raw); } catch { return raw; } // leave a strange URL alone; Prisma will report it clearly
  const q = u.searchParams;

  if (!q.has("connection_limit")) {
    const valid = (v: string | undefined) => (v && /^[1-9]\d{0,2}$/.test(v) ? v : undefined); // a junk override is ignored, not obeyed
    const size = valid(env.DATABASE_POOL_SIZE) ?? (env.VERCEL ? "1" : undefined);
    if (size) q.set("connection_limit", size);
  }
  if (!q.has("pgbouncer") && u.port === "6543") q.set("pgbouncer", "true");
  if (!q.has("pool_timeout") && q.has("connection_limit")) q.set("pool_timeout", "20"); // a small pool queues under bursts
  return u.toString();
}
