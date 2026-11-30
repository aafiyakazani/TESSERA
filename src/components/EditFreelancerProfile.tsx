"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "./Providers";

/**
 * Opens the freelancer profile form. If the person's client profile is the active one, /profile/edit would show
 * the CLIENT form (which has no sidequests or skills), so switch to the freelancer profile first.
 */
export function EditFreelancerProfile({ activeRole, hash = "", className, children }: { activeRole: "client" | "freelancer"; hash?: string; className?: string; children: React.ReactNode }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const href = `/profile/edit${hash}`;
  if (activeRole === "freelancer") return <Link href={href} className={className}>{children}</Link>;

  async function go() {
    setBusy(true);
    try {
      const r = await fetch("/api/account/role", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role: "freelancer" }) });
      if (!r.ok) { toast("Could not switch to your freelancer profile.", "error"); setBusy(false); return; }
      router.push(href); router.refresh();
    } catch {
      toast("Could not reach the server.", "error"); setBusy(false);
    }
  }
  return <button type="button" className={className} onClick={go} disabled={busy} title="Switches to your freelancer profile">{children}</button>;
}
