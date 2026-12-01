"use client";
import Link from "next/link";
import { useEffect } from "react";

/** Shown when a page fails while loading. The header and footer stay, so the person is never left on a blank screen. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("[page error]", error.digest ?? "", error.message); }, [error]);
  return (
    <div className="mx-auto max-w-xl py-10" role="alert">
      <div className="card p-6 sm:p-8">
        <p className="label">Something went wrong</p>
        <h1 className="mt-1 text-4xl">We could not load this page.</h1>
        <p className="mt-3 text-muted">This is usually temporary. Your information is safe. Try again, and if it keeps happening, go back to the start and come in from there.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary" onClick={reset}>Try again</button>
          <Link href="/" className="btn btn-ghost">Back to home</Link>
        </div>
        {error.digest && <p className="mt-6 text-xs text-muted">Reference: <code>{error.digest}</code> (quote this if you contact us)</p>}
      </div>
    </div>
  );
}
