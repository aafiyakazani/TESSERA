import { describe, expect, it } from "vitest";
import { prepareDatabaseUrl } from "@/lib/dburl";

const base = "postgresql://postgres.abc:secret@aws-0-eu.pooler.supabase.com:5432/postgres";
const q = (u: string | undefined) => new URL(u!).searchParams;

describe("prepareDatabaseUrl", () => {
  it("limits each serverless instance to one connection on Vercel", () => {
    const p = q(prepareDatabaseUrl(base, { VERCEL: "1" }));
    expect(p.get("connection_limit")).toBe("1");
    expect(p.get("pool_timeout")).toBe("20");
  });
  it("leaves local development and plain servers on Prisma's default", () => {
    expect(prepareDatabaseUrl(base, {})).toBe(base);
  });
  it("honours DATABASE_POOL_SIZE anywhere, and ignores junk values", () => {
    expect(q(prepareDatabaseUrl(base, { DATABASE_POOL_SIZE: "5" })).get("connection_limit")).toBe("5");
    expect(q(prepareDatabaseUrl(base, { DATABASE_POOL_SIZE: "lots", VERCEL: "1" })).get("connection_limit")).toBe("1");
  });
  it("never overrides what is already written in the URL", () => {
    const own = prepareDatabaseUrl(`${base}?connection_limit=3&pool_timeout=5`, { VERCEL: "1" });
    expect(q(own).get("connection_limit")).toBe("3");
    expect(q(own).get("pool_timeout")).toBe("5");
  });
  it("turns on pgbouncer mode for Supabase's transaction pooler (port 6543)", () => {
    expect(q(prepareDatabaseUrl(base.replace(":5432", ":6543"), {})).get("pgbouncer")).toBe("true");
    expect(q(prepareDatabaseUrl(base, {})).get("pgbouncer")).toBeNull();
  });
  it("keeps the password and host intact and ignores non-Postgres or missing URLs", () => {
    const out = new URL(prepareDatabaseUrl(base, { VERCEL: "1" })!);
    expect(out.password).toBe("secret");
    expect(out.hostname).toBe("aws-0-eu.pooler.supabase.com");
    expect(prepareDatabaseUrl("file:./dev.db", { VERCEL: "1" })).toBe("file:./dev.db");
    expect(prepareDatabaseUrl(undefined, {})).toBeUndefined();
  });
});
