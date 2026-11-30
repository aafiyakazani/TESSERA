import type { ProjectDTO } from "@/lib/types";

/**
 * The whole brief, never clipped: the short summary, the client's full original description, every
 * deliverable and skill. Used on the project detail pages (cards elsewhere show only a preview).
 */
export function ProjectBriefDetails({ project }: { project: ProjectDTO }) {
  const { summary, deliverables } = project.brief;
  const full = project.rawBrief?.trim();
  const showFull = !!full && full !== summary?.trim();
  return (
    <div className="space-y-5 break-words">
      {summary && <p className="text-lg text-muted">{summary}</p>}
      {showFull && (
        <section aria-labelledby="full-desc">
          <h2 id="full-desc" className="label">Full description</h2>
          <p className="mt-1 whitespace-pre-wrap">{full}</p>
        </section>
      )}
      {project.requiredSkills.length > 0 && (
        <section aria-labelledby="req-skills">
          <h2 id="req-skills" className="label">Skills needed</h2>
          <div className="mt-1 flex flex-wrap gap-1.5">{project.requiredSkills.map((s) => <span key={s} className="chip chip-accent">{s}</span>)}</div>
        </section>
      )}
      {deliverables.length > 0 && (
        <section aria-labelledby="deliv">
          <h2 id="deliv" className="label">Deliverables</h2>
          <ul className="mt-1 list-disc space-y-1 pl-5">{deliverables.map((d, i) => <li key={`${i}-${d}`}>{d}</li>)}</ul>
        </section>
      )}
      {project.availabilityNote && <p className="text-sm"><span className="label mr-1">Availability</span>{project.availabilityNote}</p>}
    </div>
  );
}
