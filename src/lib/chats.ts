import { db } from "./db";
import { parseJson } from "./json";
import type { ScopeAnalysis } from "./types";

export type ChatRow = {
  projectId: string; title: string; counterpart: string; youAre: "client" | "freelancer"; status: string;
  lastText: string; lastBy: string | null; lastAt: string | null; flagged: number;
};

/** Every project chat the person can open: projects they own that have a hired freelancer, and projects they were hired on. */
export async function loadChats(userId: string): Promise<ChatRow[]> {
  const projects = await db.project.findMany({
    where: { status: { in: ["active", "completed"] }, OR: [{ clientId: userId, hiredId: { not: null } }, { hired: { userId } }] },
    include: {
      client: { select: { name: true } }, hired: { include: { user: { select: { name: true } } } },
      messages: { orderBy: { createdAt: "desc" }, take: 1, include: { sender: { select: { name: true } }, file: { select: { name: true } } } },
    },
  });
  if (projects.length === 0) return [];

  // Scope changes still waiting for a quote to be sent.
  const flaggedRows = await db.message.findMany({ where: { projectId: { in: projects.map((p) => p.id) }, flags: { contains: "scopeCreep" } }, select: { projectId: true, meta: true } });
  const flagged = new Map<string, number>();
  for (const m of flaggedRows) {
    const scope = parseJson<{ scope?: ScopeAnalysis }>(m.meta, {}).scope;
    if (scope?.isScopeCreep && scope.quoteStatus !== "sent") flagged.set(m.projectId, (flagged.get(m.projectId) ?? 0) + 1);
  }

  const rows = projects.map((p): ChatRow => {
    const last = p.messages[0];
    const meta = last ? parseJson<{ quote?: object }>(last.meta, {}) : {};
    const text = !last ? "No messages yet. Say hello." : meta.quote ? "Sent a mini-quote" : last.body.trim() || (last.file ? `Sent a file: ${last.file.name}` : "");
    const isClient = p.clientId === userId;
    return {
      projectId: p.id, title: p.title, counterpart: isClient ? (p.hired?.user.name ?? "Freelancer") : p.client.name, youAre: isClient ? "client" : "freelancer",
      status: p.status, lastText: text, lastBy: last ? last.sender.name : null, lastAt: last ? last.createdAt.toISOString() : null, flagged: flagged.get(p.id) ?? 0,
    };
  });
  // Most recent conversation first; chats with no messages last.
  return rows.sort((a, b) => (b.lastAt ?? "").localeCompare(a.lastAt ?? ""));
}
