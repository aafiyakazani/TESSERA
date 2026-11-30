import { expect, test } from "@playwright/test";
import { emailFor, fillFreelancerProfile, signUp } from "./helpers";

test("the profile says what Tessera uses instead of star ratings", async ({ page }) => {
  await signUp(page, "freelancer", "Copy Checker", emailFor("copy"));
  await fillFreelancerProfile(page, "Copy Checker");
  await page.goto("/profile");
  await expect(page.getByText("Tessera uses thank-you notes instead of star ratings.")).toBeVisible();
  await expect(page.getByText("There are no star ratings")).toHaveCount(0);
});
