import { expect, test } from "@playwright/test";
import { emailFor, fillFreelancerProfile, signUp } from "./helpers";

const switcher = (page: import("@playwright/test").Page) => page.getByRole("group", { name: "Switch profile" });

test("Try the demo: a ready-made account with scores, a scope-change chat and a mini-quote, on both sides", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Try the demo" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByText("Demo account.", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /Online ordering for Maple Street Bakery/ }).first()).toBeVisible();

  // Client side: sample freelancers are scored against the visitor's open brief
  await page.goto("/matches");
  await expect(page.getByText(/Strong fit|Partial fit/).first()).toBeVisible();

  // The chat the visitor owns: a flagged scope change and a mini-quote waiting for their answer
  await page.goto("/dashboard");
  await page.getByRole("link", { name: /Online ordering for Maple Street Bakery/ }).first().click();
  await page.getByRole("link", { name: "Chat and agreement" }).click();
  await expect(page.getByText("Outside the agreed scope")).toBeVisible();
  await expect(page.getByRole("button", { name: "Accept and add to project" })).toBeVisible();

  // Freelancer side: scores on sample projects, and a drafted mini-quote ready to send
  await switcher(page).getByRole("button", { name: "Freelancer" }).click();
  await expect(switcher(page).getByRole("button", { name: "Freelancer" })).toHaveAttribute("aria-pressed", "true"); // wait for the switch before navigating
  await page.goto("/matches");
  await expect(page.getByText("Match scores are switched off")).toHaveCount(0);
  await expect(page.getByText("Scheduling dashboard for a small clinic")).toBeVisible();
  await expect(page.getByText("match score", { exact: true }).first()).toBeVisible();
  await page.goto("/dashboard");
  await page.getByRole("link", { name: /Sales dashboard for Whitfield Coffee/ }).first().click();
  await page.getByRole("link", { name: "Chat and agreement" }).click();
  await expect(page.getByText("Drafted mini-quote")).toBeVisible();
  await expect(page.getByRole("button", { name: "Send mini-quote" })).toBeVisible();

  // Leaving the demo signs the visitor out and goes to sign-up
  await page.getByRole("button", { name: "Create a real account" }).click();
  await expect(page).toHaveURL(/\/signup/);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
});

test("demo visitors are invisible to real people", async ({ browser }) => {
  const guestCtx = await browser.newContext();
  const g = await guestCtx.newPage();
  await g.goto("/login");
  await g.getByRole("button", { name: "Try the demo" }).click();
  await expect(g).toHaveURL(/\/dashboard/);

  const realCtx = await browser.newContext();
  const real = await realCtx.newPage();
  await signUp(real, "freelancer", "Real Analyst", emailFor("real"));
  await fillFreelancerProfile(real, "Real Analyst");
  await real.goto("/matches");
  await expect(real.getByText("Scheduling dashboard for a small clinic")).toBeVisible(); // sample projects: yes
  await expect(real.getByText("Weekly sales report for Maple Street Bakery")).toHaveCount(0); // the demo visitor's brief: no
  await Promise.all([guestCtx.close(), realCtx.close()]);
});

test("an incomplete profile gets a clear prompt that names what is missing, then scores appear", async ({ page }) => {
  await signUp(page, "freelancer", "New Freelancer", emailFor("new"));
  await page.goto("/matches");
  const prompt = page.getByRole("region", { name: /Finish your profile/ });
  await expect(prompt).toBeVisible();
  await expect(prompt.getByText("Skills (missing)")).toBeVisible();
  await expect(prompt.getByText("Hourly rate (missing)")).toBeVisible();
  await expect(prompt.getByText("Weekly availability (missing)")).toBeVisible();
  await expect(prompt.getByRole("link", { name: "Complete my profile" })).toHaveAttribute("href", "/profile/edit");
  await prompt.getByText("What a score will look like").click();
  await expect(prompt.getByText("made-up numbers")).toBeVisible();
  await expect(page.getByText("match score", { exact: true })).toHaveCount(0);

  await fillFreelancerProfile(page, "New Freelancer");
  await page.goto("/matches");
  await expect(page.getByText("Match scores are switched off")).toHaveCount(0);
  await expect(page.getByText("match score", { exact: true }).first()).toBeVisible();
});
