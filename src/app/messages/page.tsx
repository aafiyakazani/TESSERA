import Link from "next/link";
import { ChatList } from "@/components/ChatList";
import { loadChats } from "@/lib/chats";
import { getCurrentUser } from "@/lib/session";

export const metadata = { title: "Messages" };

export default async function MessagesPage() {
  const { user } = await getCurrentUser();
  const chats = await loadChats(user.id);
  return (
    <div>
      <h1 className="text-5xl">Messages</h1>
      <p className="mt-2 mb-8 max-w-2xl text-muted">Every project chat in one place. When a message asks for work outside what was agreed, Tessera flags it here so a separate quote can be agreed before the work starts.</p>
      {chats.length === 0 ? (
        <div className="card max-w-xl p-6" role="status">
          <p className="font-medium">No active chats yet.</p>
          <p className="mt-1 text-sm text-muted">A chat opens as soon as a client hires a freelancer. Until then, proposals and invitations live on the project page.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/matches" className="btn btn-primary">See matches</Link>
            <Link href="/projects" className="btn btn-ghost">Your projects</Link>
          </div>
        </div>
      ) : (
        <section className="card max-w-3xl" aria-label="Project chats"><ChatList chats={chats} /></section>
      )}
    </div>
  );
}
