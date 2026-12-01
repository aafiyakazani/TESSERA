"use client";
import { useEffect } from "react";
import "./globals.css";

/** Last line of defence: if the root layout itself fails, this replaces the whole page instead of a blank screen. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("[global error]", error.digest ?? "", error.message); }, [error]);
  return (
    <html lang="en">
      <body>
        <main className="mx-auto max-w-xl px-4 py-16" role="alert">
          <div className="card p-6 sm:p-8">
            <p className="label">Tessera</p>
            <h1 className="mt-1 text-4xl">Something went wrong.</h1>
            <p className="mt-3 text-muted">The site hit a problem loading. This is usually temporary. Try again in a moment.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className="btn btn-primary" onClick={reset}>Try again</button>
              {/* A plain link, not next/link: the router itself may be what failed. */}
              <a href="/" className="btn btn-ghost">Back to home</a>
            </div>
            {error.digest && <p className="mt-6 text-xs text-muted">Reference: <code>{error.digest}</code></p>}
          </div>
        </main>
      </body>
    </html>
  );
}
