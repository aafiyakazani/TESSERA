import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { confirmEmail, emailFor, fillFreelancerProfile, signUp } from "./helpers";

const db = new PrismaClient({ datasources: { db: { url: process.env.E2E_DATABASE_URL } } });
test.afterAll(async () => { await db.$disconnect(); });

test("Messages is reachable, lists project chats and flags scope changes", async ({ browser }) => {
  const clientEmail = emailFor("mia");
  const client = await (await browser.newContext()).newPage();
  const free = await (await browser.newContext()).newPage();

  // Before anything is hired: a clear empty state, not a 404
  await signUp(client, "client", "Mia Client", clientEmail);
  await client.goto("/messages");
  await expect(client.getByRole("heading", { name: "Messages" })).toBeVisible();
  await expect(client.getByText("No active chats yet.").first()).toBeVisible();

  // Set up a hired project through the API
  await confirmEmail(client);
  const title = "Rebuild the shop website";
  const brief = { title, summary: "A new site for my shop.", deliverables: ["Landing page", "Menu page"], requiredSkills: ["React", "Next.js"], suggestedBudgetRange: { low: 800, high: 1600 }, suggestedTimelineDays: 21, tone: "plain", missingInfo: [] };
  const created = await client.request.post("/api/projects", { data: { rawBrief: "I need a new website for my shop with a menu.", brief, budget: 1200 } });
  const { id: projectId } = await created.json();
  expect((await client.request.patch(`/api/projects/${projectId}`, { data: { action: "publish" } })).ok()).toBeTruthy();
  await signUp(free, "freelancer", "Noah Dev", emailFor("noah"));
  await fillFreelancerProfile(free, "Noah Dev");
  await confirmEmail(free);
  const applied = await free.request.post("/api/proposals", { data: { projectId, coverNote: "I have built similar sites and would start with the landing page.", price: 1100, timelineDays: 18 } });
  expect(applied.ok(), await applied.text()).toBeTruthy();
  const { proposal } = await applied.json();
  expect((await client.request.patch(`/api/proposals/${proposal.id}`, { data: { action: "accept" } })).ok()).toBeTruthy();

  // A normal message, then a message the scope check would flag (written directly so the test does not depend on the AI/rules)
  expect((await client.request.post(`/api/projects/${projectId}/messages`, { data: { body: "Hi Noah, looking forward to this." } })).ok()).toBeTruthy();
  const me = await db.user.findUniqueOrThrow({ where: { email: clientEmail } });
  const askText = "Could you also add a loyalty program and a mobile app?";
  await db.message.create({ data: { projectId, senderId: me.id, body: askText, flags: JSON.stringify(["scopeCreep"]), meta: JSON.stringify({ scope: { isScopeCreep: true, reason: "Not in the agreed scope.", addedWork: ["Loyalty program", "Mobile app"], miniQuote: { message: "Separate quote.", price: 900, days: 8 }, quoteStatus: "draft", source: "fallback" } }) } });

  // The client finds it through the main navigation
  await client.goto("/dashboard");
  await client.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Messages" }).click();
  await expect(client).toHaveURL(/\/messages$/);
  const row = client.getByRole("link", { name: new RegExp(title) });
  await expect(row).toBeVisible();
  await expect(row).toContainText("Noah Dev");
  await expect(row).toContainText("Scope change flagged");
  await expect(row).toContainText(askText);

  // Opening a row goes straight to that project's chat
  await row.click();
  await expect(client).toHaveURL(new RegExp(`/projects/${projectId}\\?tab=chat`));
  await expect(client.getByRole("link", { name: "Chat and agreement" })).toHaveAttribute("aria-current", "page");
  await expect(client.getByText("Outside the agreed scope")).toBeVisible();

  // The common alternative addresses work
  await client.goto("/chat"); await expect(client).toHaveURL(/\/messages$/);
  await client.goto("/inbox"); await expect(client).toHaveURL(/\/messages$/);

  // And it is linked from the dashboard
  await client.goto("/dashboard");
  const panel = client.getByRole("region", { name: "Messages" });
  await expect(panel).toBeVisible();
  await expect(panel.getByText(title)).toBeVisible();

  // The freelancer sees the same conversation from their side
  await free.goto("/messages");
  const theirRow = free.getByRole("link", { name: new RegExp(title) });
  await expect(theirRow).toContainText("Client: Mia Client");
  await theirRow.click();
  await expect(free.getByText("Drafted mini-quote")).toBeVisible();

  // Signed-out visitors are sent to sign in
  const anon = await (await browser.newContext()).newPage();
  await anon.goto("/messages");
  await expect(anon).toHaveURL(/\/login/);
});
