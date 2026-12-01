import { describe, expect, it } from "vitest";
import { clip, heuristicBrief, summaryOf } from "@/lib/heuristics";
import { BriefSchema } from "@/lib/ai/schemas";

describe("clip", () => {
  it("leaves text that fits exactly as written", () => {
    expect(clip("short text", 160)).toBe("short text");
    const exactly = "a".repeat(160);
    expect(clip(exactly, 160)).toBe(exactly);
  });
  it("cuts only what is too long, on a word boundary, with an ellipsis", () => {
    const long = "word ".repeat(60).trim();
    const out = clip(long, 160);
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith("...")).toBe(true);
    expect(out.slice(0, -3).endsWith("wor")).toBe(false); // not cut mid-word
  });
});

describe("summaryOf", () => {
  it("keeps whole sentences instead of cutting at a fixed length", () => {
    const sents = ["I need a marketing website for my bakery built with React and Next.js.", "It needs a landing page, a menu page and an online ordering form.", "Budget is around $1500."];
    const out = summaryOf(sents);
    expect(out).toBe(sents.join(" "));
  });
  it("stops before a sentence that would pass the 500 character limit", () => {
    const big = "x".repeat(300) + ".";
    expect(summaryOf([big, big])).toBe(big);
  });
});

describe("rule-based brief keeps what the client wrote", () => {
  const raw = "I need a website for my bakery built with React and Next.js. We need a landing page that shows our seasonal menu with photos, prices and a short story about the family who started the bakery in 1994. We also want an online ordering form so customers can pick up on Saturday mornings. Budget is around $1500.";
  const brief = heuristicBrief(raw);
  it("does not chop a 100+ character deliverable down to 90", () => {
    const longest = Math.max(...brief.deliverables.map((d) => d.length));
    expect(longest).toBeGreaterThan(90);
    expect(brief.deliverables.some((d) => d.endsWith("..."))).toBe(false);
  });
  it("produces a brief the schema accepts (so publishing never fails on length)", () => {
    expect(BriefSchema.safeParse(brief).success).toBe(true);
  });
  it("keeps a multi-sentence summary whole", () => {
    expect(brief.summary.length).toBeGreaterThan(120);
    expect(brief.summary.endsWith(".")).toBe(true);
  });
});
