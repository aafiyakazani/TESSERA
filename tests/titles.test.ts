import { describe, expect, it } from "vitest";
import { heuristicBrief } from "@/lib/heuristics";
import { isPlaceholderTitle, junkReason, placeholderReason, titleFromSentence } from "@/lib/titles";

describe("placeholder titles", () => {
  it.each(["Website project", "Dashboard project", "website", "App", "New project", "Untitled", "my website", "Brand identity project", "Logo"])("%s is a placeholder", (t) => {
    expect(isPlaceholderTitle(t)).toBe(true);
  });
  it.each(["ghg", "asdf", "test", "aaaa", "hjklm", "", "   "])("%j is junk", (t) => {
    expect(isPlaceholderTitle(t)).toBe(true);
  });
  it.each(["Website for a bakery", "Weekly sales report for three shops", "Online booking for a pottery studio", "Logo and brand kit for the clinic"])("%s is a real title", (t) => {
    expect(placeholderReason(t)).toBeNull();
  });
});

describe("titles made from what the client wrote", () => {
  it("never produces a generic 'X project' title", () => {
    const briefs = [
      "I need a marketing website for my bakery built with React and Next.js. It needs a landing page.",
      "We run a small clinic and need a dashboard to see appointments. Budget around $4000.",
      "I want an animated explainer video for our recycling app.",
      "Looking for someone to write a weekly newsletter for our members.",
      "Need a logo and brand colours for my coffee cart.",
      "I need a website.",
      "dashboard",
    ];
    for (const raw of briefs) {
      const t = heuristicBrief(raw).title;
      expect(t.length).toBeGreaterThan(0);
      expect(/\bproject$/i.test(t) && t !== "Untitled project").toBe(false);
      expect(isPlaceholderTitle(t) && t !== "Untitled project").toBe(false);
    }
  });
  it("names the ask and stops at the first detail", () => {
    expect(titleFromSentence("I need a marketing website for my bakery built with React and Next.js.", "Website", null)).toBe("Marketing website for my bakery");
    expect(titleFromSentence("We run a small clinic and need a dashboard to see appointments.", "Dashboard", "small clinic")).toBe("Dashboard for small clinic");
    expect(titleFromSentence("Hi, we want a weekly newsletter for our members, ideally on Fridays.", null, null)).toBe("Weekly newsletter for our members");
  });
  it("is honest when the brief is too vague, so the owner is asked to rename it", () => {
    expect(heuristicBrief("I need a website.").title).toBe("Untitled project");
  });
});

describe("what looks like test junk in stored data", () => {
  const base = { rawBrief: "I need a website for my bakery with a menu.", hiredId: null, status: "open" };
  it("flags placeholder and gibberish titles and tiny descriptions", () => {
    expect(junkReason({ ...base, title: "ghg" })).toMatch(/title/);
    expect(junkReason({ ...base, title: "Website project" })).toMatch(/title/);
    expect(junkReason({ ...base, title: "Bakery site refresh", rawBrief: "hjk" })).toMatch(/description/);
  });
  it("leaves real projects alone", () => {
    expect(junkReason({ ...base, title: "Website for a bakery" })).toBeNull();
  });
  it("never calls a hired or finished project junk, even with a bad title", () => {
    expect(junkReason({ ...base, title: "ghg", hiredId: "x" })).toBeNull();
    expect(junkReason({ ...base, title: "ghg", status: "active" })).toBeNull();
    expect(junkReason({ ...base, title: "ghg", status: "completed" })).toBeNull();
  });
});
