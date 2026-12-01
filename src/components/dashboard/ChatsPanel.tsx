import Link from "next/link";
import { ChatList } from "@/components/ChatList";
import { loadChats } from "@/lib/chats";
import { Empty, Panel } from "./parts";

/** The three most recent chats, with a way to the full list. */
export async function ChatsPanel({ userId }: { userId: string }) {
  const chats = await loadChats(userId);
  return (
    <Panel title="Messages" id="msgs" action={<Link href="/messages" className="text-sm text-accent-strong underline underline-offset-4">All messages</Link>}>
      {chats.length === 0 ? <Empty>No active chats yet. A chat opens when a client hires a freelancer.</Empty> : <ChatList chats={chats.slice(0, 3)} compact />}
    </Panel>
  );
}
