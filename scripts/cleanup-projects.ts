/**
 * Finds test junk in the projects table (placeholder titles like "Website project", gibberish like "ghg",
 * one-word descriptions) and, only when you ask, renames or deletes the ones you name.
 *
 *   npm run cleanup:projects                                  list what looks like junk; changes nothing
 *   npm run cleanup:projects -- --rename ID="Website for a bakery"
 *   npm run cleanup:projects -- --delete ID1,ID2              shows what it WOULD delete
 *   npm run cleanup:projects -- --delete ID1,ID2 --yes        really deletes them
 *
 * It uses DATABASE_URL (.env / .env.local, or the environment), so to clean the live site run it with the live
 * URL. It prints which database it is talking to first. It never touches sample or demo-guest data, and it
 * refuses to delete a project that has a hired freelancer or is in progress / completed unless you add
 * --include-active.
 */
import { db } from "../src/lib/db";
import { deleteProjectFiles } from "../src/lib/attachments";
import { junkReason, placeholderReason } from "../src/lib/titles";

for (const f of [".env", ".env.local"]) { try { process.loadEnvFile(f); } catch { /* optional */ } }

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const value = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };

function where(): string {
  try { const u = new URL(process.env.DATABASE_URL ?? ""); return `${u.hostname}:${u.port || "5432"}${u.pathname}`; } catch { return "(DATABASE_URL is missing or not a URL)"; }
}

async function main() {
  console.log(`Database: ${where()}\n`);
  // Real people only: not the seeded samples, and not one-click demo guests (they use a reserved, undeliverable domain).
  const real = { client: { isDemo: false, NOT: { email: { endsWith: "@guest.tessera.invalid" } } } };
  const projects = await db.project.findMany({
    where: real, orderBy: { createdAt: "desc" },
    include: { client: { select: { email: true } }, _count: { select: { proposals: true, messages: true } } },
  });

  const rename = args.find((a) => a.startsWith("--rename"))?.replace(/^--rename=?/, "") || value("--rename");
  if (rename) {
    const eq = rename.indexOf("=");
    const id = rename.slice(0, eq), title = rename.slice(eq + 1).trim();
    const p = projects.find((x) => x.id === id);
    if (eq < 1 || !p) throw new Error(`Use --rename ID="New title" with the id of a real project (see the list). Not found: ${rename}`);
    const why = placeholderReason(title);
    if (why) throw new Error(`"${title}" is not a good title: ${why}. Use something specific, like "Website for a bakery".`);
    let brief: Record<string, unknown> = {};
    try { brief = JSON.parse(p.structuredBrief); } catch { /* keep empty */ }
    await db.project.update({ where: { id }, data: { title, structuredBrief: JSON.stringify({ ...brief, title }) } });
    console.log(`Renamed "${p.title}" to "${title}".`);
    return;
  }

  const del = value("--delete");
  if (del) {
    const ids = del.split(",").map((s) => s.trim()).filter(Boolean);
    const chosen = ids.map((id) => projects.find((p) => p.id === id) ?? null);
    const missing = ids.filter((_, i) => !chosen[i]);
    if (missing.length) throw new Error(`Not found among real projects: ${missing.join(", ")}`);
    const protectedOnes = chosen.filter((p) => p && (p.hiredId || p.status === "active" || p.status === "completed"));
    if (protectedOnes.length && !flag("--include-active")) {
      throw new Error(`Refusing to delete projects that are hired, in progress or completed: ${protectedOnes.map((p) => `${p!.id} "${p!.title}"`).join(", ")}. Add --include-active if you really mean it.`);
    }
    for (const p of chosen) console.log(`${flag("--yes") ? "Deleting" : "Would delete"}: ${p!.id}  "${p!.title}"  (${p!.status}, ${p!.client.email}, ${p!._count.proposals} proposals, ${p!._count.messages} messages)`);
    if (!flag("--yes")) { console.log("\nNothing was deleted. Add --yes to delete them."); return; }
    for (const p of chosen) { await deleteProjectFiles(p!.id); await db.project.delete({ where: { id: p!.id } }); }
    console.log(`\nDeleted ${chosen.length}.`);
    return;
  }

  const rows = projects.map((p) => ({ p, why: junkReason({ title: p.title, rawBrief: p.rawBrief, hiredId: p.hiredId, status: p.status }) })).filter((r) => r.why);
  console.log(`${projects.length} real projects checked, ${rows.length} look like junk.\n`);
  for (const { p, why } of rows) {
    console.log(`  ${p.id}  "${p.title}"  [${p.status}]  ${p.client.email}  ${p.createdAt.toISOString().slice(0, 10)}  ${p._count.proposals} proposals`);
    console.log(`      why: ${why}`);
  }
  if (rows.length) console.log('\nNext: rename one with  --rename ID="Better title"  or delete with  --delete ID1,ID2 --yes');
}

main().catch((e) => { console.error(`\n${(e as Error).message}`); process.exit(1); }).finally(() => db.$disconnect());
