import { expect, test } from "@playwright/test";
import { emailFor, fillFreelancerProfile, signUp } from "./helpers";

test("the sidequest hint is a link that lands on the Sidequests section", async ({ page }) => {
  await signUp(page, "freelancer", "Side Quester", emailFor("side"));
  await fillFreelancerProfile(page, "Side Quester");
  await page.goto("/profile"); // redirects to the freelancer's own profile
  await expect(page.getByText("No sidequests yet.")).toBeVisible();

  await page.getByRole("link", { name: "Add one" }).click();
  await expect(page).toHaveURL(/\/profile\/edit#sidequests$/);
  const heading = page.getByRole("heading", { name: "Sidequests" });
  await expect(heading).toBeInViewport(); // the page scrolled to it
  await page.getByRole("button", { name: "+ Add a sidequest" }).click();
  await expect(page.getByLabel("Sidequest 1 title")).toBeVisible();
});

test("a saved sidequest shows on the profile instead of the hint", async ({ page }) => {
  await signUp(page, "freelancer", "Side Quester Two", emailFor("side2"));
  await fillFreelancerProfile(page, "Side Quester Two");
  const saved = await page.request.put("/api/profile", { data: { name: "Side Quester Two", headline: "Dev", currentStatus: "working_professional", country: "Canada", bio: "I build things.", skills: [{ name: "React", level: "expert" }], yearsExperience: 3, hourlyRate: 50, pricingModel: "hourly", minProjectPrice: 200, availabilityHoursPerWeek: 20, availabilityStatus: "available", preferredStartDate: "", timezone: "America/Toronto", tzOffset: -5, languages: ["English"], linkedinUrl: "", portfolioUrl: "", education: "", certifications: "", projects: [], sidequests: [{ title: "Weekend hackathon app", description: "Built a recipe sharing app in 48 hours.", url: "" }] } });
  expect(saved.ok(), await saved.text()).toBeTruthy();
  await page.goto("/profile");
  await expect(page.getByText("Weekend hackathon app")).toBeVisible();
  await expect(page.getByText("No sidequests yet.")).toHaveCount(0);
});

test("with both profiles, Edit profile from the freelancer page opens the FREELANCER form even if the client profile is active", async ({ page }) => {
  await signUp(page, "client", "Dual Quester", emailFor("dualq"));
  await page.request.post("/api/account/role", { data: { role: "freelancer", create: true } });
  await fillFreelancerProfile(page, "Dual Quester");
  await page.goto("/profile");
  await expect(page).toHaveURL(/\/freelancers\/[a-z0-9]+$/);
  const profileUrl = page.url();

  // Switch to the client profile, then look at the freelancer profile
  await page.request.post("/api/account/role", { data: { role: "client" } });
  await page.goto(profileUrl);
  await page.getByRole("button", { name: "Add one" }).click(); // the hint switches profiles for you
  await expect(page).toHaveURL(/\/profile\/edit#sidequests$/);
  await expect(page.getByRole("group", { name: "Switch profile" }).getByRole("button", { name: "Freelancer" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: "Sidequests" })).toBeVisible();

  // Same for the main Edit profile button
  await page.request.post("/api/account/role", { data: { role: "client" } });
  await page.goto(profileUrl);
  await page.getByRole("button", { name: "Edit profile" }).click();
  await expect(page).toHaveURL(/\/profile\/edit$/);
  await expect(page.getByRole("heading", { name: "Sidequests" })).toBeVisible();
});
