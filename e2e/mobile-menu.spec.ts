import { expect, test, type Page } from "@playwright/test";
import { emailFor, fillFreelancerProfile, signUp } from "./helpers";

/** The header must be ONE row: the logo and the Menu button share a line, and nothing makes the page scroll sideways. */
async function expectSingleRowHeader(page: Page) {
  const logo = await page.getByRole("link", { name: "Tessera home" }).boundingBox();
  const menu = await page.getByRole("button", { name: "Menu" }).boundingBox();
  const header = await page.locator("header").boundingBox();
  expect(logo && menu && header).toBeTruthy();
  expect(Math.abs((logo!.y + logo!.height / 2) - (menu!.y + menu!.height / 2))).toBeLessThan(8); // same line
  expect(header!.height).toBeLessThan(90); // not two stacked rows
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
}

test.describe("phone (375 wide)", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("signed out: one row, and the menu holds log in, sign up and preferences", async ({ page }) => {
    await page.goto("/login");
    await expectSingleRowHeader(page);
    await expect(page.getByRole("navigation", { name: "Main" })).toBeHidden(); // the desktop nav is not squeezed in
    await page.getByRole("button", { name: "Menu" }).click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu.getByRole("link", { name: "Log in" })).toBeVisible();
    await expect(page.locator("header").getByRole("link", { name: "Sign up" })).toBeVisible(); // in the header row, not repeated in the panel
    await expect(menu.getByRole("button", { name: /^Sound is (on|off)/ })).toContainText(/Sound (on|off)/); // the sound control says what it is
    await page.screenshot({ path: process.env.SHOTS ? `${process.env.SHOTS}/mobile-signed-out-open.png` : undefined });
  });

  test("signed in: one row, a labelled panel, 44px targets, and good keyboard behaviour", async ({ page }) => {
    await signUp(page, "client", "Phone Person", emailFor("phone"));
    await page.goto("/dashboard");
    await expectSingleRowHeader(page);
    await page.screenshot({ path: process.env.SHOTS ? `${process.env.SHOTS}/mobile-signed-in-closed.png` : undefined });

    const button = page.getByRole("button", { name: "Menu" });
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu).toBeVisible();
    await page.screenshot({ path: process.env.SHOTS ? `${process.env.SHOTS}/mobile-signed-in-open.png` : undefined });

    // Everything that was in the two-row header is in the panel
    for (const name of ["Dashboard", "Matches", "Projects", "My Profile", "Edit Profile", "Account Settings", "Sign Out"]) {
      await expect(menu.getByRole(name === "Sign Out" ? "button" : "link", { name })).toBeVisible();
    }
    await expect(menu.getByRole("link", { name: "New brief" })).toBeVisible();
    await expect(menu.getByRole("button", { name: "Add a freelancer profile" })).toBeVisible();

    // Touch targets are at least 44px tall
    for (const el of await menu.locator("a[href], button").all()) {
      const box = await el.boundingBox();
      expect(box!.height, await el.innerText()).toBeGreaterThanOrEqual(43.5);
    }

    // The page behind does not scroll, and focus stays inside while tabbing
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press("Tab");
      const inside = await page.evaluate(() => { const a = document.activeElement; return !!a && (a.closest("#mobile-menu") !== null || a.getAttribute("aria-controls") === "mobile-menu"); });
      expect(inside, `focus escaped the menu on Tab ${i + 1}`).toBe(true);
    }

    // Escape closes it and returns focus to the Menu button
    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
    await expect(button).toBeFocused();
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");

    // Choosing a destination navigates and closes the menu
    await button.click();
    await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "Matches" }).click();
    await expect(page).toHaveURL(/\/matches/);
    await expect(page.getByRole("dialog", { name: "Menu" })).toHaveCount(0);

    // Tapping outside closes it
    await button.click();
    await page.mouse.click(187, 800); // the strip of backdrop left below the panel (the panel never fills the whole screen)
    await expect(page.getByRole("dialog", { name: "Menu" })).toHaveCount(0);
  });

  test("with two profiles the panel has the Client | Freelancer switch, and signing out works", async ({ page }) => {
    await signUp(page, "client", "Dual Phone", emailFor("dualphone"));
    await page.request.post("/api/account/role", { data: { role: "freelancer", create: true } });
    await fillFreelancerProfile(page, "Dual Phone");
    await page.goto("/dashboard");
    await page.getByRole("button", { name: "Menu" }).click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    const group = menu.getByRole("group", { name: "Switch profile" });
    await expect(group.getByRole("button", { name: "Freelancer" })).toHaveAttribute("aria-pressed", "true");
    await group.getByRole("button", { name: "Client" }).click();
    await expect(menu).toHaveCount(0); // choosing a profile closes the menu
    await expect(page.locator("main").getByRole("link", { name: /New brief/ })).toBeVisible(); // the client dashboard has loaded
    await page.getByRole("button", { name: "Menu" }).click();
    await expect(page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "New brief" })).toBeVisible(); // client view

    await page.getByRole("dialog", { name: "Menu" }).getByRole("button", { name: "Sign Out" }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe("narrow phone (320 wide)", () => {
  test.use({ viewport: { width: 320, height: 640 } });
  test("still one row with nothing overflowing", async ({ page }) => {
    await page.goto("/login");
    await expectSingleRowHeader(page);
  });
});

test.describe("tablet (820 wide)", () => {
  test.use({ viewport: { width: 820, height: 1100 } });
  test("uses the menu too, in one row", async ({ page }) => {
    await signUp(page, "client", "Tablet Person", emailFor("tablet"));
    await page.goto("/dashboard");
    await expectSingleRowHeader(page);
  });
});

test.describe("desktop (1280 wide)", () => {
  test.use({ viewport: { width: 1280, height: 800 } });
  test("is unchanged: nav links and account menu in the header, no Menu button", async ({ page }) => {
    await signUp(page, "client", "Desk Person", emailFor("desk"));
    await page.goto("/dashboard");
    await expect(page.getByRole("button", { name: "Menu" })).toBeHidden();
    const nav = page.getByRole("navigation", { name: "Main" });
    for (const name of ["Dashboard", "Matches", "Projects"]) await expect(nav.getByRole("link", { name })).toBeVisible();
    await expect(page.locator('header button[aria-haspopup="menu"]')).toBeVisible();
  });
});
