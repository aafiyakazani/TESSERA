"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "./CoverArt";
import { HeaderControls } from "./HeaderControls";
import { RoleSwitch } from "./RoleSwitch";
import { useAccountActions } from "./useAccountActions";

type R = "client" | "freelancer";
type User = { name: string; role: R; roles: R[]; hue: number; avatarUrl: string | null };

const row = "flex min-h-[44px] w-full items-center rounded-md px-3 text-left text-base hover:bg-sunken focus-visible:bg-sunken";

/**
 * The header on small screens: one row (logo and a Menu button) that opens a panel with navigation, the profile
 * switch, sound/theme and account actions. Escape closes it and returns focus to the button, Tab stays inside it,
 * and it closes when you navigate or tap outside it.
 */
export function MobileMenu({ links, user }: { links: { href: string; label: string }[]; user: User | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const actions = useAccountActions({ role: user?.role ?? "client", roles: user?.roles ?? [], onDone: () => setOpen(false) });

  useEffect(() => setOpen(false), [pathname]); // any navigation closes it

  useEffect(() => {
    if (!open) return;
    const focusable = () => Array.from(panel.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    focusable()[0]?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // the page behind does not scroll while the menu is open
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); button.current?.focus(); return; }
      if (e.key !== "Tab") return;
      const ring = [button.current!, ...focusable()]; // the Menu button is part of the cycle so focus never escapes to the page
      const at = ring.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (at <= 0 ? ring.length - 1 : at - 1) : (at === -1 || at === ring.length - 1 ? 0 : at + 1);
      e.preventDefault();
      ring[next].focus();
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = previous; };
  }, [open]);

  return (
    <>
      <button
        ref={button} type="button" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}
        className="btn btn-ghost !min-h-[44px] !px-3"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          {open ? <path d="M4 4l10 10M14 4L4 14" /> : <path d="M3 5h12M3 9h12M3 13h12" />}
        </svg>
        <span>Menu</span>
      </button>
      {open && (
        <>
          <div className="absolute inset-x-0 top-full h-[100dvh] bg-black/40" aria-hidden="true" onClick={() => setOpen(false)} />
          <div id="mobile-menu" ref={panel} role="dialog" aria-modal="true" aria-label="Menu" className="absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-b border-line bg-bg px-4 pb-5 pt-3 shadow-lg">
            {user && (
              <div className="flex items-center gap-3 border-b border-line pb-3">
                <Avatar name={user.name} hue={user.hue} size={40} src={user.avatarUrl} />
                <div className="min-w-0">
                  <div className="truncate font-medium">{user.name}</div>
                  <div className="text-xs capitalize text-muted">{user.role} profile{user.roles.length > 1 ? " · 2 profiles" : ""}</div>
                </div>
              </div>
            )}

            {links.length > 0 && (
              <nav aria-label="Main menu" className="mt-2 space-y-0.5">
                {links.map((l) => {
                  const active = pathname === l.href || pathname.startsWith(l.href + "/");
                  return <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined} className={`${row} ${active ? "bg-sunken font-medium" : ""}`}>{l.label}</Link>;
                })}
              </nav>
            )}

            {user ? (
              <>
                {user.role === "client" && <Link href="/brief/new" className="btn btn-primary mt-3 !min-h-[44px] w-full">New brief</Link>}
                <div className="mt-4">
                  <div className="label mb-1.5">Profile</div>
                  {user.roles.length > 1
                    ? <RoleSwitch role={user.role} roomy onSwitched={() => setOpen(false)} />
                    : <button type="button" className={`${row} border border-line font-medium text-accent-strong`} onClick={() => actions.switchTo(true)} disabled={actions.busy}>Add a {actions.other} profile</button>}
                </div>
                <div className="mt-3 space-y-0.5 border-t border-line pt-3">
                  <Link href="/profile" className={row}>My Profile</Link>
                  <Link href="/profile/edit" className={row}>Edit Profile</Link>
                  <Link href="/settings" className={row}>Account Settings</Link>
                  <button type="button" className={`${row} text-risk`} onClick={actions.signOut} disabled={actions.busy}>{actions.busy ? "Signing out" : "Sign Out"}</button>
                </div>
              </>
            ) : (
              <div className="mt-3 space-y-0.5">
                <Link href="/login" className={row}>Log in</Link>
                {/* From 360px up the header row already shows Sign up; the panel only needs it on the tiniest screens. */}
                <Link href="/signup" className="btn btn-primary mt-1 !min-h-[44px] w-full min-[360px]:!hidden">Sign up</Link>
              </div>
            )}

            <div className="mt-4 border-t border-line pt-3">
              <div className="label mb-1.5">Preferences</div>
              <HeaderControls roomy />
              <p className="mt-2 text-xs text-muted">Sound plays a soft click when match tiles snap into place. It is off by default.</p>
            </div>
          </div>
        </>
      )}
    </>
  );
}
