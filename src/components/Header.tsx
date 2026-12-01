import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { getUserOrNull } from "@/lib/session";
import { AccountMenu } from "./AccountMenu";
import { HeaderControls } from "./HeaderControls";
import { Logo } from "./Logo";
import { NavLinks } from "./NavLinks";
import { rolesOf } from "@/lib/roles";
import { MobileMenu } from "./MobileMenu";
import { RoleSwitch } from "./RoleSwitch";

export async function Header() {
  // If the database hiccups, the header still renders instead of taking the whole page down with it.
  let user: Awaited<ReturnType<typeof getUserOrNull>> = null;
  let degraded = false;
  try { user = await getUserOrNull(); } catch (e) { unstable_rethrow(e); /* Next.js control-flow errors must pass through */ degraded = true; console.error("[header] could not load the signed-in user:", (e as Error).message); }
  const links = user
    ? [{ href: "/dashboard", label: "Dashboard" }, { href: "/matches", label: "Matches" }, { href: "/projects", label: "Projects" }, { href: "/messages", label: "Messages" }]
    : [];
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-nowrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6 lg:flex-wrap">
        <Link href={user ? "/dashboard" : "/"} className="flex items-center gap-2 rounded-md" aria-label="Tessera home">
          <Logo />
          <span className="font-display text-2xl leading-none">Tessera</span>
        </Link>
        {links.length > 0 && <div className="hidden lg:block"><NavLinks links={links} /></div>}
        <div className="ml-auto hidden flex-wrap items-center gap-2 lg:flex">
          {user?.role === "client" && <Link href="/brief/new" className="btn btn-primary !min-h-[36px] !px-3 !py-1.5">New brief</Link>}
          {user && rolesOf(user).length > 1 && <RoleSwitch role={user.role as "client" | "freelancer"} />}
          <HeaderControls />
          {degraded ? (
            <span role="status" className="text-sm text-muted">Having trouble loading your account. <a href="" className="underline underline-offset-4">Refresh</a></span>
          ) : user ? (
            <AccountMenu name={user.name} role={user.role as "client" | "freelancer"} roles={rolesOf(user)} hue={user.hue} avatarUrl={user.avatarFileId ? `/api/files/${user.avatarFileId}` : null} />
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="btn btn-ghost !min-h-[36px] !px-3 !py-1.5">Log in</Link>
              <Link href="/signup" className="btn btn-primary !min-h-[36px] !px-3 !py-1.5">Sign up</Link>
            </div>
          )}
        </div>
        {/* Small screens: one row, a Menu button opens everything else. */}
        <div className="ml-auto flex items-center gap-2 lg:hidden">
          {!user && <Link href="/signup" className="btn btn-primary !hidden !min-h-[44px] !px-4 min-[360px]:!inline-flex">Sign up</Link>}
          <MobileMenu links={links} user={user ? { name: user.name, role: user.role as "client" | "freelancer", roles: rolesOf(user), hue: user.hue, avatarUrl: user.avatarFileId ? `/api/files/${user.avatarFileId}` : null } : null} />
        </div>
      </div>
    </header>
  );
}
