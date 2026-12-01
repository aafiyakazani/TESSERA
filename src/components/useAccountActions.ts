"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "./Providers";

type R = "client" | "freelancer";

/** Switch to (or add) the other profile, and sign out. Shared by the desktop account menu and the mobile menu. */
export function useAccountActions({ role, roles, onDone }: { role: R; roles: R[]; onDone?: () => void }) {
  const other: R = role === "client" ? "freelancer" : "client";
  const hasOther = roles.includes(other);
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function switchTo(create: boolean) {
    setBusy(true);
    try {
      const r = await fetch("/api/account/role", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role: other, create }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { toast(d.error ?? "Could not switch profiles.", "error"); setBusy(false); return; }
      onDone?.();
      toast(create ? `Your ${other} profile is ready. Let's set it up.` : `Switched to your ${other} profile.`);
      router.push(d.redirect ?? "/dashboard");
      router.refresh();
    } catch {
      toast("Could not reach the server.", "error");
    }
    setBusy(false);
  }

  async function signOut() {
    setBusy(true);
    await fetch("/api/auth/logout", { method: "POST" });
    onDone?.();
    router.push("/");
    router.refresh();
  }

  return { other, hasOther, busy, switchTo, signOut };
}
