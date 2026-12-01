import { unstable_rethrow } from "next/navigation";
import { getUserOrNull } from "@/lib/session";
import { ExitDemo } from "./ExitDemo";

/** Makes it obvious that this is a throwaway demo account, with a way out. */
export async function DemoBanner() {
  let user: Awaited<ReturnType<typeof getUserOrNull>> = null;
  try { user = await getUserOrNull(); } catch (e) { unstable_rethrow(e); return null; }
  if (!user?.isGuest) return null;
  return (
    <div role="status" className="border-b border-accent/40 bg-accent/10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 text-sm sm:px-6">
        <span><strong>Demo account.</strong> Everything here is sample data, and it is deleted after 24 hours. Use the Client | Freelancer switch to see both sides.</span>
        <ExitDemo />
      </div>
    </div>
  );
}
