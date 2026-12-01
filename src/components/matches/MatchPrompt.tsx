import Link from "next/link";

const NEEDED = ["skills", "hourly rate", "weekly availability"] as const;
/** What a score is made of: the same weights the real scoring uses (skills 50, experience 15, budget 20, availability 15). */
const EXAMPLE = [["Skills", 42, 50], ["Experience", 15, 15], ["Budget", 12, 20], ["Availability", 10, 15]] as const;

/** Shown instead of silently hiding scores: says exactly what is missing and what the result will look like. */
export function MatchPrompt({ missing }: { missing: string[] }) {
  return (
    <section aria-labelledby="match-prompt" className="card mb-6 border-warn/50 p-5 sm:p-6">
      <p className="label">Match scores are switched off</p>
      <h2 id="match-prompt" className="mt-1 text-3xl">Finish your profile to see how well you fit each project</h2>
      <p className="mt-2 text-sm text-muted">A score compares your profile with a project. Until these are filled in there is nothing to compare, so projects are listed newest first with no score.</p>
      <ul className="mt-4 space-y-1.5 text-sm" aria-label="What your profile needs">
        {NEEDED.map((n) => {
          const todo = missing.includes(n);
          return <li key={n} className="flex items-center gap-2"><span aria-hidden="true" className={`flex h-5 w-5 items-center justify-center rounded-full text-xs ${todo ? "border border-warn text-warn" : "bg-accent text-bg"}`}>{todo ? "" : "✓"}</span><span className={todo ? "font-medium" : "text-muted"}>{n[0].toUpperCase() + n.slice(1)}{todo ? " (missing)" : " (done)"}</span></li>;
        })}
      </ul>
      <div className="mt-5"><Link href="/profile/edit" className="btn btn-primary">Complete my profile</Link></div>
      <details className="mt-5 rounded-md border border-line bg-sunken p-4 text-sm">
        <summary className="cursor-pointer font-medium">What a score will look like</summary>
        <p className="mt-2 text-xs text-muted">An example with made-up numbers, not your data.</p>
        <div className="mt-3 flex items-baseline gap-3"><span className="font-display text-5xl leading-none">79</span><span className="chip chip-accent">Strong fit</span></div>
        <ul className="mt-3 space-y-2">
          {EXAMPLE.map(([name, got, of]) => (
            <li key={name}>
              <div className="flex justify-between text-xs"><span>{name}</span><span>{got} / {of}</span></div>
              <div className="mt-1 h-1.5 rounded-full bg-line" role="presentation"><div className="h-full rounded-full bg-accent" style={{ width: `${Math.round((got / of) * 100)}%` }} /></div>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
