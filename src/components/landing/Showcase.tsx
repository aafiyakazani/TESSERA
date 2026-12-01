/**
 * Three small, honest pictures of the product for the landing page: a brief broken into tiles, a match score
 * with its breakdown and a visible gap, and a scope-change flag with a mini-quote. They are illustrative and
 * say so; the numbers use the same weights as the real scoring (skills 50, experience 15, budget 20, availability 15).
 */
const PARTS = [["Skills", 38, 50], ["Experience", 15, 15], ["Budget", 14, 20], ["Availability", 12, 15]] as const;

function Bar({ got, of }: { got: number; of: number }) {
  return <div className="mt-1 h-1.5 rounded-full bg-line" role="presentation"><div className="h-full rounded-full bg-accent" style={{ width: `${Math.round((got / of) * 100)}%` }} /></div>;
}

export function Showcase() {
  return (
    <section aria-labelledby="see" className="space-y-8">
      <div>
        <h2 id="see" className="text-4xl">See what it does</h2>
        <p className="mt-2 max-w-2xl text-muted">Three things Tessera does that a plain job board does not. These are illustrations with made-up people, not live data.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* 1. A messy brief becomes tiles */}
        <article className="card flex flex-col p-5 sm:p-6" aria-labelledby="sc-brief">
          <p className="label">1 · Write it messy</p>
          <h3 id="sc-brief" className="mt-1 text-2xl">Your brief becomes tiles</h3>
          <blockquote className="mt-3 rounded-md border border-line bg-sunken p-3 text-sm text-muted">“We run a bakery with three shops. I need a site where people can order bread for pickup. Around $2,500, ideally live in a month.”</blockquote>
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-md border border-line p-3"><div className="label">Deliverables</div><ul className="mt-1 space-y-0.5"><li>Menu page</li><li>Ordering form</li><li>Pickup times</li></ul></div>
            <div className="rounded-md border border-line p-3"><div className="label">Skills</div><div className="mt-1 flex flex-wrap gap-1"><span className="chip chip-accent">React</span><span className="chip chip-accent">Stripe</span></div></div>
            <div className="rounded-md border border-line p-3"><div className="label">Budget</div><div className="mt-1 font-display text-2xl leading-none">$2,500</div><div className="mt-1 text-xs text-muted">in the fair range</div></div>
            <div className="rounded-md border border-line p-3"><div className="label">Timeline</div><div className="mt-1 font-display text-2xl leading-none">28 days</div></div>
          </div>
        </article>

        {/* 2. Honest match score with a visible gap */}
        <article className="card flex flex-col p-5 sm:p-6" aria-labelledby="sc-score">
          <p className="label">2 · See honest matches</p>
          <h3 id="sc-score" className="mt-1 text-2xl">A score you can check</h3>
          <div className="mt-3 flex items-baseline gap-3"><span className="font-display text-6xl leading-none">79</span><span className="chip chip-accent">Strong fit</span><span className="text-xs text-muted">match score</span></div>
          <ul className="mt-4 space-y-2.5 text-sm" aria-label="Score breakdown">
            {PARTS.map(([name, got, of]) => (
              <li key={name}><div className="flex justify-between text-xs"><span>{name}</span><span>{got} / {of}</span></div><Bar got={got} of={of} /></li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-1.5 text-sm"><span className="chip chip-accent">React</span><span className="chip chip-accent">Stripe</span><span className="chip chip-gap" title="A skill the project needs that this person has not listed">needs SQL</span></div>
          <p className="mt-2 text-xs text-muted">A gap is shown, not hidden: you see exactly what is missing.</p>
        </article>

        {/* 3. A scope change is flagged, with a fair quote */}
        <article className="card flex flex-col p-5 sm:p-6" aria-labelledby="sc-scope">
          <p className="label">3 · Work with fewer surprises</p>
          <h3 id="sc-scope" className="mt-1 text-2xl">Scope changes get flagged</h3>
          <div className="mt-3 space-y-3 text-sm">
            <div className="max-w-[92%] rounded-lg bg-ink px-4 py-2.5 text-bg">Could you also add a loyalty points system and a mobile app?</div>
            <div className="rounded-md border border-dashed border-warn/70 bg-warn/5 p-3" role="note">
              <div className="text-xs font-semibold uppercase tracking-wide text-warn">Outside the agreed scope</div>
              <p className="mt-1">Loyalty points and a mobile app are not in the deliverables you agreed.</p>
              <div className="mt-2 flex flex-wrap gap-1.5"><span className="chip chip-gap">Loyalty points</span><span className="chip chip-gap">Mobile app</span></div>
              <div className="mt-3 rounded-md border border-line bg-surface p-3"><div className="label">Drafted mini-quote</div><div className="mt-1 font-display text-2xl leading-none">$1,100 <span className="text-sm text-muted">· 12 days</span></div></div>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted">The original scope and price stay as agreed; the extra work is quoted separately.</p>
        </article>
      </div>
    </section>
  );
}
