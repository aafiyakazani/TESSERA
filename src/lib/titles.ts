/**
 * What counts as a placeholder or junk project title. Used to (1) stop the rule-based builder producing
 * "Website project", (2) refuse to publish a project that still has one, and (3) find test junk to clean up.
 */
const GENERIC = /^(untitled|new|my|test|sample|a|the)?\s*(web ?site|app|mobile app|dashboard|video|content|animation|brand identity|branding|logo|design|project|brief|task|job)\s*(project|brief)?$/i;
const MASHING = /^(asdf|qwer|zxcv|test|testing|abc|abcd|xyz|foo|bar|baz|lorem|aaa|ggg|hhh)\w{0,4}$/i;

/** Why a title is a placeholder, or null if it is a real title. */
export function placeholderReason(title: string): string | null {
  const t = title.trim();
  if (!t) return "it is empty";
  if (GENERIC.test(t) || /^untitled\b/i.test(t)) return "it only names the kind of project";
  if (t.length < 4) return "it is too short to mean anything";
  if (/^(.)\1+$/i.test(t) || MASHING.test(t)) return "it looks like test text";
  if (!/\s/.test(t) && /^[a-z]+$/i.test(t) && !/[aeiouy]/i.test(t)) return "it looks like random letters";
  return null;
}

export const isPlaceholderTitle = (title: string) => placeholderReason(title) !== null;

/** Everything needed to decide whether an existing project looks like test junk. */
export type JunkCandidate = { title: string; rawBrief: string; hiredId: string | null; status: string };

/** Why a stored project looks like junk, or null. Hired or finished projects are never called junk. */
export function junkReason(p: JunkCandidate): string | null {
  if (p.hiredId || p.status === "active" || p.status === "completed") return null;
  const why = placeholderReason(p.title);
  if (why) return `title: ${why}`;
  if (p.rawBrief.trim().length < 15) return "the description is only a few characters";
  return null;
}

/** Pulls a short, specific title out of the client's first sentence. Never returns a generic "X project". */
export function titleFromSentence(first: string, assetLabel: string | null, subject: string | null): string {
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  if (assetLabel && subject && subject.split(" ").length <= 4) return `${assetLabel} for ${subject}`;
  let s = first.replace(/\s+/g, " ").replace(/[.!?]+$/, "").replace(/^(hi|hello|hey)[,!. ]+/i, "").trim();
  // The ask itself: what follows "need / want / looking for" ...
  const ask = s.match(/\b(?:need|want|looking for|would like|require)s?\s+(?:to\s+)?(?:(?:an?|the|some|our|my)\s+)?(.+)$/i);
  if (ask) s = ask[1];
  s = s.replace(/^(?:an?|the|some)\s+/i, "");
  s = s.split(/,|;|:|\s(?:built|using|with|that|which|so|because|by|to|and also)\s/i)[0].trim(); // stop at the first detail
  const words = s.split(" ").filter(Boolean).slice(0, 8);
  while (words.length > 1 && /^(and|or|for|with|to|of|the|a|an|in|on|at|my|our)$/i.test(words[words.length - 1])) words.pop();
  const title = cap(words.join(" "));
  if (!title || placeholderReason(title)) {
    // Too vague to name the project honestly; say so, and the owner is asked to rename it before publishing.
    return assetLabel && subject ? `${assetLabel} for ${subject}` : "Untitled project";
  }
  return title;
}
