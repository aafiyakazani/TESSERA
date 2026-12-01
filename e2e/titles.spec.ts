import { expect, test } from "@playwright/test";
import { BRIEF, alertIn, confirmEmail, emailFor, signUp } from "./helpers";

test.describe("project titles", () => {
  test("a vague brief gets an honest title, and publishing is blocked until it is renamed", async ({ page }) => {
    await signUp(page, "client", "Title Tester", emailFor("title"));
    await confirmEmail(page);
    await page.goto("/brief/new");
    await page.getByPlaceholder(/Messy is fine/).fill("I need a website.");
    await page.getByRole("button", { name: "Turn this into a brief" }).click();
    await expect(page).toHaveURL(/\/brief\/[a-z0-9]+/, { timeout: 30_000 });

    const title = page.getByLabel("Project title");
    await expect(title).toHaveValue("Untitled project"); // not "Website project"
    await page.getByRole("button", { name: "Publish project" }).click();
    await expect(alertIn(page).filter({ hasText: "specific title" })).toBeVisible(); // blocked, with the reason

    await title.fill("Website for a bakery");
    await page.getByRole("button", { name: "Publish project" }).click();
    await expect(page).toHaveURL(/\/projects\/[a-z0-9]+$/); // published
    await expect(page.getByRole("heading", { name: "Website for a bakery" })).toBeVisible();
  });

  test("a descriptive brief gets a specific title, never \"Website project\"", async ({ page }) => {
    await signUp(page, "client", "Title Tester Two", emailFor("title2"));
    await page.goto("/brief/new");
    await page.getByPlaceholder(/Messy is fine/).fill(BRIEF);
    await page.getByRole("button", { name: "Turn this into a brief" }).click();
    await expect(page).toHaveURL(/\/brief\/[a-z0-9]+/, { timeout: 30_000 });
    await expect(page.getByLabel("Project title")).toHaveValue("Marketing website for my bakery");
  });

  test("the API refuses to publish a placeholder title", async ({ page }) => {
    await signUp(page, "client", "Title Tester Three", emailFor("title3"));
    await confirmEmail(page);
    const brief = { title: "Dashboard project", summary: "A dashboard.", deliverables: ["A dashboard"], requiredSkills: ["SQL"], suggestedBudgetRange: { low: 800, high: 1600 }, suggestedTimelineDays: 21, tone: "plain", missingInfo: [] };
    const created = await page.request.post("/api/projects", { data: { rawBrief: "I need a dashboard for our sales numbers.", brief, budget: 1200 } });
    const { id } = await created.json();
    const refused = await page.request.patch(`/api/projects/${id}`, { data: { action: "publish" } });
    expect(refused.status()).toBe(400);
    expect((await refused.json()).error).toMatch(/specific title/);
    const ok = await page.request.patch(`/api/projects/${id}`, { data: { brief: { ...brief, title: "Sales dashboard for the shop" }, action: "publish" } });
    expect(ok.ok(), await ok.text()).toBeTruthy();
  });
});
