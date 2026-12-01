import Link from "next/link";
import type { ChatRow } from "@/lib/chats";
import { timeAgo } from "@/lib/format";

/** One row per project chat. Used on the Messages page and (shortened) on the dashboards. */
export function ChatList({ chats, compact = false }: { chats: ChatRow[]; compact?: boolean }) {
  return (
    <ul className="divide-y divide-line">
      {chats.map((c) => (
        <li key={c.projectId}>
          <Link href={`/projects/${c.projectId}?tab=chat`} className="block px-5 py-4 transition-colors hover:bg-sunken focus-visible:bg-sunken">
            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
              <div className="min-w-0">
                <div className="truncate font-medium">{c.title}</div>
                <div className="text-sm text-muted">{c.youAre === "client" ? "Freelancer" : "Client"}: {c.counterpart}{c.status === "completed" ? " · completed" : ""}</div>
              </div>
              <div className="flex items-center gap-2">
                {c.flagged > 0 && <span className="chip chip-gap">Scope change flagged</span>}
                {c.lastAt && <time dateTime={c.lastAt} className="text-xs text-muted">{timeAgo(c.lastAt)}</time>}
              </div>
            </div>
            {!compact || c.lastBy ? <p className="mt-1 truncate text-sm">{c.lastBy ? <span className="text-muted">{c.lastBy}: </span> : null}{c.lastText}</p> : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}
