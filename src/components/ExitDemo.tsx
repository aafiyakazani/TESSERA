"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

/** Leaves the demo and goes to sign-up. The demo account is discarded. */
export function ExitDemo() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function go() {
    setBusy(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.push("/signup"); router.refresh();
  }
  return <button type="button" className="btn btn-primary !min-h-[36px] !px-3 !py-1.5 text-sm" onClick={go} disabled={busy}>Create a real account</button>;
}
