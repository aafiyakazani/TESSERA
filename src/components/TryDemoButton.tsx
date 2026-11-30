"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Spinner } from "./forms";

/** Opens a ready-made, disposable demo account (it is deleted after 24 hours). */
export function TryDemoButton({ className = "btn btn-ghost", label = "Try the demo" }: { className?: string; label?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function go() {
    setBusy(true); setError(null);
    try {
      const r = await fetch("/api/demo", { method: "POST" });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setError(d.error ?? "Could not start the demo."); setBusy(false); return; }
      router.push(d.redirect ?? "/dashboard"); router.refresh();
    } catch {
      setError("Could not reach the server."); setBusy(false);
    }
  }
  return (
    <div>
      <button type="button" className={className} onClick={go} disabled={busy}>{busy ? <><Spinner /> Setting up your demo</> : label}</button>
      {error && <p role="alert" className="mt-2 text-sm text-risk">{error}</p>}
    </div>
  );
}
