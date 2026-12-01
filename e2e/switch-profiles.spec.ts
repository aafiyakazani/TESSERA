import { expect, test } from "@playwright/test";
import { confirmEmail, emailFor, fillFreelancerProfile, openAccountMenu, signUp } from "./helpers";

test("one person, two profiles: add the second and switch between them", async ({ page }) => {
  await signUp(page, "client", "Dual Person", emailFor("dual"));
  const switcher = page.getByRole("group", { name: "Switch profile" });
  await expect(switcher).toHaveCount(0); // only one profile so far

  await openAccountMenu(page);
  await page.getByRole("menuitem", { name: "Add a freelancer profile" }).click();
  await expect(page).toHaveURL(/\/onboarding/);
  await expect(switcher).toBeVisible();
  await expect(switcher.getByRole("button", { name: "Freelancer" })).toHaveAttribute("aria-pressed", "true");

  await fillFreelancerProfile(page, "Dual Person");

  // Freelancer view: no "New brief" button, and the brief page is not available
  await expect(page.locator("header").getByRole("link", { name: "New brief" })).toHaveCount(0);
  await page.goto("/brief/new");
  await expect(page).toHaveURL(/\/matches/);

  // Switch to the client profile: it appears again
  await switcher.getByRole("button", { name: "Client" }).click();
  await expect(switcher.getByRole("button", { name: "Client" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("header").getByRole("link", { name: "New brief" })).toBeVisible();
  await page.goto("/brief/new");
  await expect(page).toHaveURL(/\/brief\/new/);

  // The choice survives a reload
  await page.reload();
  await expect(page.getByRole("group", { name: "Switch profile" }).getByRole("button", { name: "Client" })).toHaveAttribute("aria-pressed", "true");
});

test("a person's own project is never offered to them as something to apply to", async ({ page }) => {
  await signUp(page, "client", "Own Owner", emailFor("owner"));
  await confirmEmail(page);
  const title = "Own Project Visibility Check";
  const brief = { title, summary: "A site for my shop.", deliverables: ["Landing page", "Menu page"], requiredSkills: ["React", "Next.js"], suggestedBudgetRange: { low: 800, high: 1600 }, suggestedTimelineDays: 21, tone: "plain and friendly", missingInfo: [] };
  const created = await page.request.post("/api/projects", { data: { rawBrief: "I need a website for my small shop with a menu.", brief, budget: 1200 } });
  expect(created.ok(), await created.text()).toBeTruthy();
  const { id } = await created.json();
  const published = await page.request.patch(`/api/projects/${id}`, { data: { action: "publish" } });
  expect(published.ok(), await published.text()).toBeTruthy();

  // Add the freelancer profile (same person) and look at the freelancer side
  await page.request.post("/api/account/role", { data: { role: "freelancer", create: true } });
  await fillFreelancerProfile(page, "Own Owner");
  for (const path of ["/matches", "/dashboard"]) {
    await page.goto(path);
    await expect(page.getByRole("group", { name: "Switch profile" }).getByRole("button", { name: "Freelancer" })).toHaveAttribute("aria-pressed", "true");
    // Any link to the project, except the activity-feed lines ("You published ...") which are history, not offers.
    await expect(page.getByRole("link", { name: title }).filter({ hasNotText: /^You / })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Apply to this project" })).toHaveCount(0);
  }
  // The API refuses it as well
  const apply = await page.request.post("/api/proposals", { data: { projectId: id, coverNote: "I would like to apply to my own project.", price: 900, timelineDays: 10 } });
  expect(apply.status()).toBe(400);
});
