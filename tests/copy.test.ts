import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => { const p = path.join(dir, n); return statSync(p).isDirectory() ? files(p) : /\.(tsx?|mdx?)$/.test(n) ? [p] : []; });
}
const sources = files(path.join(process.cwd(), "src")).map((f) => [f, readFileSync(f, "utf8")] as const);

describe("product copy", () => {
  it("states what Tessera does instead of what it lacks, everywhere ratings are mentioned", () => {
    const stale = sources.filter(([, t]) => /there are no star ratings/i.test(t)).map(([f]) => path.relative(process.cwd(), f));
    expect(stale).toEqual([]);
    const mentions = sources.filter(([, t]) => /star ratings/i.test(t));
    expect(mentions.length).toBeGreaterThan(0);
    for (const [f, t] of mentions) expect(t, f).toMatch(/Tessera uses thank-you notes instead of star ratings\./);
  });
});
