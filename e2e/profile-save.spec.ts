import { expect, test } from "@playwright/test";
import { emailFor, fillFreelancerProfile, signUp } from "./helpers";

test("Edit Profile has one clear save button that saves and stays on the page", async ({ page }) => {
  await signUp(page, "freelancer", "Profile Tester", emailFor("save"));
  await fillFreelancerProfile(page, "Profile Tester");
  await page.goto("/profile/edit");

  // Exactly one save action, and no leftover "Save profile" / "Save progress"
  await expect(page.getByRole("button", { name: /^Save/ })).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Save changes" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Save progress" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Save profile" })).toHaveCount(0);

  // It saves, tells you so only after the save worked, and keeps you here
  await page.getByLabel("Professional title").fill("Senior full-stack developer");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Profile saved.")).toBeVisible();
  await expect(page).toHaveURL(/\/profile\/edit$/);
  await page.reload();
  await expect(page.getByLabel("Professional title")).toHaveValue("Senior full-stack developer");

  // A partial edit is not blocked by "required" fields: clearing the title still saves (the meter shows what is missing)
  await page.getByLabel("Professional title").fill("");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Profile saved.").first()).toBeVisible();
});

test("Onboarding keeps its two steps, now clearly labelled", async ({ page }) => {
  await signUp(page, "freelancer", "Onboard Tester", emailFor("onboard"));
  await expect(page.getByRole("button", { name: "Save and continue" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Save and keep editing" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Save progress" })).toHaveCount(0);
});

test("a client's profile form uses the same label", async ({ page }) => {
  await signUp(page, "client", "Client Tester", emailFor("clientsave"));
  await page.goto("/profile/edit");
  await expect(page.getByRole("button", { name: "Save changes" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Save/ })).toHaveCount(1);
});
