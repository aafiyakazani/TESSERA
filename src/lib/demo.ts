import { randomBytes } from "node:crypto";
import { deleteProjectFiles } from "./attachments";
import { hashPassword } from "./auth";
import { ensureDeliverables } from "./collab";
import { db } from "./db";
import { toJson } from "./json";
import { removeStoredFile } from "./storage";

/**
 * One-click demo. A visitor gets a disposable account that already has both profiles filled in, a project of
 * their own with an active chat (they are the client), and a project they are working on (they are the
 * freelancer), so match scores, the scope-change flag and mini-quotes can all be seen immediately.
 *
 * It is NOT a shared login. Every visitor gets a new account with a random password nobody knows, flagged
 * isGuest, hidden from the real marketplace, and deleted after GUEST_HOURS.
 */
export const GUEST_HOURS = 24;
export const MAX_ACTIVE_GUESTS = 300;
export const GUEST_EMAIL_DOMAIN = "guest.tessera.invalid"; // ".invalid" can never receive mail

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000);

/** Deletes expired guests and everything made for them (including the sample-client projects built for them to work on). */
export async function purgeExpiredGuests(): Promise<number> {
  const guests = await db.user.findMany({ where: { isGuest: true, guestExpiresAt: { lt: new Date() } }, select: { id: true, profile: { select: { id: true } } } });
  if (guests.length === 0) return 0;
  const ids = guests.map((g) => g.id);
  const profileIds = guests.flatMap((g) => (g.profile ? [g.profile.id] : []));
  // Their own projects, plus sample-client projects built for them. A real client's project is never touched.
  const projects = await db.project.findMany({ where: { OR: [{ clientId: { in: ids } }, { hiredId: { in: profileIds }, client: { isDemo: true } }] }, select: { id: true } });
  for (const p of projects) await deleteProjectFiles(p.id);
  await db.project.deleteMany({ where: { id: { in: projects.map((p) => p.id) } } });
  for (const f of await db.fileAsset.findMany({ where: { ownerId: { in: ids } } })) await removeStoredFile(f.path);
  await db.message.deleteMany({ where: { senderId: { in: ids } } }); // messages and thank-yous have no cascade
  await db.thankYou.deleteMany({ where: { OR: [{ fromId: { in: ids } }, { toId: { in: ids } }] } });
  await db.user.deleteMany({ where: { id: { in: ids } } });
  return ids.length;
}

export type GuestResult = { ok: true; userId: string } | { ok: false; reason: "no_sample_data" | "busy" };

export async function createGuest(): Promise<GuestResult> {
  await purgeExpiredGuests();
  if ((await db.user.count({ where: { isGuest: true } })) >= MAX_ACTIVE_GUESTS) return { ok: false, reason: "busy" };

  // The people in the demo's conversations are the sample accounts from the seed.
  const [priya, ben] = await Promise.all([
    db.user.findUnique({ where: { email: "priya@tessera.demo" }, include: { profile: true } }),
    db.user.findUnique({ where: { email: "ben@tessera.demo" } }),
  ]);
  if (!priya?.profile || !ben) return { ok: false, reason: "no_sample_data" };

  const tag = randomBytes(6).toString("hex");
  const guest = await db.user.create({
    data: {
      name: "Demo Guest", email: `guest-${tag}@${GUEST_EMAIL_DOMAIN}`, role: "client", roles: "client,freelancer", hue: Math.floor(Math.random() * 360),
      passwordHash: await hashPassword(randomBytes(32).toString("hex")), // random and never shown: nobody can sign in to a guest account
      isGuest: true, guestExpiresAt: new Date(Date.now() + GUEST_HOURS * 3_600_000), emailVerifiedAt: new Date(),
      clientProfile: { create: {
        company: "Maple Street Bakery", website: "", industry: "Food and hospitality", location: "Toronto, Canada", timezone: "America/Toronto", tzOffset: -5,
        description: "A family bakery with three shops. We sell sourdough, pastries and custom cakes, and want simple tools to run the business.",
      } },
      profile: { create: {
        headline: "Data analyst who builds simple, readable dashboards", currentStatus: "working_professional", country: "Canada", category: "Data and ML",
        bio: "I turn messy spreadsheets and exports into clear reports that non-technical owners can use. Four years of analytics work for small retail and hospitality businesses.",
        yearsExperience: 4, hourlyRate: 55, pricingModel: "hourly", minProjectPrice: 400, timezone: "America/Toronto", tzOffset: -5,
        availabilityHoursPerWeek: 20, availabilityStatus: "available", languages: toJson(["English"]), education: "BSc Statistics",
        skills: { create: [
          { name: "SQL", proficiency: "expert" }, { name: "Python", proficiency: "intermediate" }, { name: "Data visualization", proficiency: "intermediate" },
          { name: "Analytics", proficiency: "intermediate" }, { name: "SEO", proficiency: "beginner" }, { name: "Copywriting", proficiency: "beginner" },
        ] },
        portfolio: { create: [{ title: "Weekly sales report for a plant shop", problem: "The owner copied numbers between spreadsheets every Monday.", approach: "Automated the import and built a one-page chart report.", result: "Monday reporting went from two hours to ten minutes.", tags: toJson(["SQL", "Data visualization"]), hue: 172, shape: 1 }] },
        sidequests: { create: [{ title: "Neighbourhood bike-repair map", description: "A weekend project mapping free repair stands across the city.", url: "" }] },
      } },
    },
    include: { profile: true },
  });

  const brief = (b: { title: string; summary: string; deliverables: string[]; requiredSkills: string[]; low: number; high: number; days: number }) => toJson({
    title: b.title, summary: b.summary, deliverables: b.deliverables, requiredSkills: b.requiredSkills,
    suggestedBudgetRange: { low: b.low, high: b.high }, suggestedTimelineDays: b.days, tone: "Clear and practical", missingInfo: [],
  });
  const project = (clientId: string, o: { title: string; raw: string; briefJson: string; budget: number; days: number; hours: number; status: string; skills: string[]; hiredId?: string }) =>
    db.project.create({ data: {
      clientId, title: o.title, rawBrief: o.raw, structuredBrief: o.briefJson, budget: o.budget, estimatedHours: o.hours, minExperience: 2,
      deadlineDays: o.days, deadline: new Date(Date.now() + o.days * 86_400_000), status: o.status, clientTzOffset: -5,
      ...(o.hiredId ? { hiredId: o.hiredId, hiredAt: hoursAgo(120) } : {}), skills: { create: o.skills.map((name) => ({ name })) },
    } });

  // 1) An open brief of the visitor's own: sample freelancers are scored against it (visitor as client).
  await project(guest.id, {
    title: "Weekly sales report for Maple Street Bakery", status: "open", budget: 1800, days: 21, hours: 30, skills: ["SQL", "Data visualization", "Analytics"],
    raw: "We run three bakeries and every Monday I copy sales numbers from the till exports into a spreadsheet by hand. I want a report that shows which products sell best in each shop and how this week compares with last week. I am not technical, so it needs to be a page I can open and read in two minutes.",
    briefJson: brief({ title: "Weekly sales report for Maple Street Bakery", summary: "A simple report that turns the week's till exports into sales by product and by shop.", deliverables: ["Import the weekly till exports", "Sales by product and by shop", "A one-page chart report the owner can read in two minutes"], requiredSkills: ["SQL", "Data visualization", "Analytics"], low: 1200, high: 2400, days: 21 }),
  });

  // 2) An active project the visitor owns, with a scope-change chat and a mini-quote waiting for their answer (visitor as client).
  const ordering = await project(guest.id, {
    title: "Online ordering for Maple Street Bakery", status: "active", budget: 2800, days: 28, hours: 50, skills: ["React", "Next.js", "Stripe"], hiredId: priya.profile.id,
    raw: "We want customers to order bread and cakes online and pick them up in the shop. Needs a landing page, a menu page and an ordering form with pickup times.",
    briefJson: brief({ title: "Online ordering for Maple Street Bakery", summary: "A small website where customers browse the menu and order for pickup.", deliverables: ["Landing page", "Menu page", "Online ordering form with pickup times"], requiredSkills: ["React", "Next.js", "Stripe"], low: 2200, high: 3600, days: 28 }),
  });
  await db.proposal.create({ data: { projectId: ordering.id, freelancerId: priya.profile.id, coverNote: "I have built several booking and ordering flows and would start with the menu and the order form.", price: 2600, timelineDays: 24, status: "accepted", source: "application" } });
  await ensureDeliverables(ordering.id);
  const items = await db.deliverable.findMany({ where: { projectId: ordering.id }, orderBy: [{ position: "asc" }, { createdAt: "asc" }] });
  const note = (deliverableId: string, authorId: string, kind: string, body: string, h: number) => db.deliverableNote.create({ data: { deliverableId, authorId, kind, body, createdAt: hoursAgo(h) } });
  if (items[0]) {
    await db.deliverable.update({ where: { id: items[0].id }, data: { status: "approved" } });
    await note(items[0].id, priya.id, "start", "", 100); await note(items[0].id, priya.id, "submit", "Landing page is ready for review, with the opening hours and a map.", 80); await note(items[0].id, guest.id, "approve", "Looks great, thank you.", 70);
  }
  if (items[1]) {
    await db.deliverable.update({ where: { id: items[1].id }, data: { status: "in_review" } });
    await note(items[1].id, priya.id, "start", "", 60); await note(items[1].id, priya.id, "submit", "Menu page is up with photos and prices. Tell me if any item names need changing.", 20);
  }
  const say = (projectId: string, senderId: string, body: string, h: number, extra: { flags?: string[]; meta?: object } = {}) =>
    db.message.create({ data: { projectId, senderId, body, flags: toJson(extra.flags ?? []), meta: toJson(extra.meta ?? {}), createdAt: hoursAgo(h) } });
  await say(ordering.id, guest.id, "Hi Priya, thanks for getting started. How is the ordering form coming along?", 30);
  await say(ordering.id, priya.id, "The form works in staging. Pickup time slots are next, and I will post a preview tomorrow.", 29);
  const creep = await say(ordering.id, guest.id, "Great. While you are at it, could you also add a loyalty points system and build a mobile app version? Customers keep asking for it.", 6, {
    flags: ["scopeCreep"],
    meta: { scope: { isScopeCreep: true, reason: "A loyalty points system and a mobile app are not in the agreed deliverables (landing page, menu page, online ordering form).", addedWork: ["Loyalty points system", "Mobile app version"], miniQuote: { message: "Loyalty points and a mobile app are new work. I can quote them separately.", price: 1100, days: 12 }, quoteStatus: "sent", source: "fallback" } },
  });
  await say(ordering.id, priya.id, "Happy to do both. They are outside what we agreed, so here is a separate quote: loyalty points and a simple mobile app for $1,100 over 12 days.", 5, {
    meta: { quote: { price: 1100, days: 12, message: "Loyalty points and a simple mobile app for $1,100 over 12 days.", status: "sent" }, refMessageId: creep.id },
  });
  await db.milestone.createMany({ data: [{ projectId: ordering.id, title: "Online ordering form live", dueDate: new Date(Date.now() + 10 * 86_400_000) }, { projectId: ordering.id, title: "Final handover", dueDate: new Date(Date.now() + 26 * 86_400_000) }] });

  // 3) A project the visitor is hired to work on, with a drafted mini-quote waiting for them to send (visitor as freelancer).
  const dash = await project(ben.id, {
    title: "Sales dashboard for Whitfield Coffee", status: "active", budget: 3200, days: 30, hours: 55, skills: ["SQL", "Data visualization", "Analytics"], hiredId: guest.profile!.id,
    raw: "We have three coffee shops and want one dashboard showing sales by shop and by hour, plus a simple weekly summary.",
    briefJson: brief({ title: "Sales dashboard for Whitfield Coffee", summary: "One dashboard that shows sales by shop and by hour, with a weekly summary.", deliverables: ["Connect the point-of-sale export", "Revenue by shop and by hour", "Weekly summary view"], requiredSkills: ["SQL", "Data visualization", "Analytics"], low: 2400, high: 4200, days: 30 }),
  });
  await db.proposal.create({ data: { projectId: dash.id, freelancerId: guest.profile!.id, coverNote: "I turn till exports into dashboards owners actually read, and would start with the export import.", price: 3000, timelineDays: 28, status: "accepted", source: "application" } });
  await say(dash.id, ben.id, "The first charts look good. Could we see revenue by shop?", 28);
  await say(dash.id, guest.id, "Yes, that is part of the plan. I will add a shop filter this week.", 27);
  await say(dash.id, ben.id, "Perfect. Could you also add automatic weekly email reports and a forecast of next month's sales?", 4, {
    flags: ["scopeCreep"],
    meta: { scope: { isScopeCreep: true, reason: "Automatic email reports and a sales forecast are not in the agreed deliverables (point-of-sale import, revenue by shop and hour, weekly summary).", addedWork: ["Automatic weekly email reports", "Sales forecast for next month"], miniQuote: { message: "Email reports and a forecast are additional work. I can quote them separately so the original scope and price stay as agreed.", price: 900, days: 8 }, quoteStatus: "draft", source: "fallback" } },
  });

  await db.activity.createMany({ data: [
    { userId: guest.id, type: "account", description: "You started a demo account.", href: "/dashboard", createdAt: hoursAgo(1) },
    { userId: guest.id, type: "workspace", description: "Priya Nair submitted \"Menu page\" for review.", href: `/projects/${ordering.id}`, createdAt: hoursAgo(20) },
    { userId: guest.id, type: "workspace", description: "Whitfield Coffee asked for extra work on \"Sales dashboard for Whitfield Coffee\".", href: `/projects/${dash.id}?tab=chat`, createdAt: hoursAgo(4) },
  ] });
  return { ok: true, userId: guest.id };
}
