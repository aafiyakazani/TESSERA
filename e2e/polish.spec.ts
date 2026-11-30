import { expect, test } from "@playwright/test";

test("a favicon is served and linked", async ({ page, request }) => {
  await page.goto("/");
  const href = await page.locator('link[rel~="icon"]').first().getAttribute("href");
  expect(href).toBeTruthy();
  const icon = await request.get(href!);
  expect(icon.status()).toBe(200);
  expect(icon.headers()["content-type"]).toContain("svg");
});

test("a missing page shows a friendly 404 with a way home", async ({ page }) => {
  const res = await page.goto("/this-page-does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await page.getByRole("link", { name: "Back to home" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: /Every project/ })).toBeVisible();
});

test("the Terms page has real content, no placeholder text", async ({ page }) => {
  await page.goto("/terms");
  await expect(page.getByRole("heading", { name: "Terms and privacy" })).toBeVisible();
  for (const h of ["What Tessera is", "Using Tessera", "Your content", "Matching and AI", "What we store", "Demo accounts", "Keeping and deleting your data"]) {
    await expect(page.getByRole("heading", { name: h })).toBeVisible();
  }
  const text = await page.locator("main").innerText();
  expect(text).not.toMatch(/replace with your own|lorem ipsum|placeholder|TODO/i);
});

test("the sound button says what it is and what it does", async ({ page }) => {
  await page.goto("/");
  const sound = page.getByRole("button", { name: "Sound is off, turn it on" });
  await expect(sound).toContainText("Sound off");
  await expect(sound).toHaveAttribute("title", /soft click/);
  await sound.click();
  const on = page.getByRole("button", { name: "Sound is on, turn it off" });
  await expect(on).toContainText("Sound on");
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 375, height: 812 } });
  test("the footer Terms link is easy to tap", async ({ page }) => {
    await page.goto("/");
    const link = page.locator("footer").getByRole("link", { name: "Terms and privacy" });
    await link.scrollIntoViewIfNeeded();
    const box = await link.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(43.5);
    expect(box!.width).toBeGreaterThanOrEqual(43.5);
    await link.click();
    await expect(page).toHaveURL(/\/terms$/);
  });
});
