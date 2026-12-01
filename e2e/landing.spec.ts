import { expect, test } from "@playwright/test";

test("the landing page shows the product, not just a description", async ({ page }) => {
  await page.goto("/");
  const see = page.getByRole("region", { name: "See what it does" });
  await expect(see).toBeVisible();
  await expect(see.getByText("made-up people, not live data")).toBeVisible(); // honest about being an illustration

  // 1. brief tiles
  await expect(see.getByRole("heading", { name: "Your brief becomes tiles" })).toBeVisible();
  for (const tile of ["Deliverables", "Skills", "Budget", "Timeline"]) await expect(see.getByText(tile, { exact: true }).first()).toBeVisible();
  // 2. match score with breakdown and a visible gap
  const score = see.getByRole("article", { name: "A score you can check" });
  await expect(score.getByText("Strong fit")).toBeVisible();
  await expect(score.getByRole("list", { name: "Score breakdown" }).getByRole("listitem")).toHaveCount(4);
  await expect(score.getByText("needs SQL")).toBeVisible();
  // 3. scope flag with a mini-quote
  const scope = see.getByRole("article", { name: "Scope changes get flagged" });
  await expect(scope.getByText("Outside the agreed scope")).toBeVisible();
  await expect(scope.getByText("Drafted mini-quote")).toBeVisible();

  // a closing call to action with all three ways in
  const cta = page.getByRole("region", { name: /Write one messy paragraph/ });
  await expect(cta.getByRole("button", { name: "Try the demo" })).toBeVisible();
  await expect(cta.getByRole("link", { name: "I want to hire" })).toHaveAttribute("href", "/signup?role=client");
  await expect(cta.getByRole("link", { name: "I am a freelancer" })).toHaveAttribute("href", "/signup?role=freelancer");
});

test("Try the demo from the landing page opens a ready-made account", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try the demo, no sign-up" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByText("Demo account.", { exact: true })).toBeVisible();
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 375, height: 812 } });
  test("nothing scrolls sideways and the call to action is reachable", async ({ page }) => {
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await page.getByRole("region", { name: /Write one messy paragraph/ }).scrollIntoViewIfNeeded();
    await expect(page.getByRole("region", { name: /Write one messy paragraph/ }).getByRole("button", { name: "Try the demo" })).toBeInViewport();
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/landing-mobile-full.png`, fullPage: true });
  });
});

test("desktop screenshot for review", async ({ page }) => {
  test.skip(!process.env.SHOTS, "only used to look at the page");
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await page.screenshot({ path: `${process.env.SHOTS}/landing-desktop-full.png`, fullPage: true });
});
