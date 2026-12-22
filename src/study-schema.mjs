// Case-study frontmatter schema — shared by build.mjs (fails fast with a readable message) and
// tools/content-test.mjs. Field reference for writers: dev-resources/NEW-CASE-STUDY.md.

const str = (v) => typeof v === "string" && v.trim().length > 0;
const strList = (v) => Array.isArray(v) && v.length > 0 && v.every(str);

export const STATUSES = ["built", "verifying", "proposed", "finalizing"];

/** Required fields → [check, hint]. Optional: short (prev/next label), related (Related work block), status, metrics, headline_*. */
const REQUIRED = {
  slug: [(v) => typeof v === "string" && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v), "lowercase-with-dashes, same as the file name"],
  order: [(v) => Number.isInteger(v) && v > 0, "a whole number ≥ 1 (position on the home page)"],
  title: [str, "text"],
  subtitle: [str, "text"],
  type: [str, "text, e.g. System build"],
  description: [(v) => str(v) && v.trim().length >= 50, "text, at least 50 characters (used as the card blurb and meta description)"],
  lede: [(v) => str(v) || strList(v), "text, or a list of quoted paragraphs"],
  layers: [strList, "a list, e.g. [\"Systems\", \"Product\"]"],
  lenses: [strList, "a list of lens ids from LENSES in content/site.mjs"],
  tags: [strList, "a list of short labels"],
  context: [(v) => v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length > 0 && Object.values(v).every((x) => str(String(x ?? ""))), "a map of label: value, none blank"],
  decisions: [(v) => Array.isArray(v) && v.length > 0 && v.every((d) => d && str(d.title) && str(d.body)), "a list of { title, body }, none blank"],
  disclosure: [str, "text"],
};

/**
 * Validate one parsed study. `lensIds` = allowed lens ids (without "all").
 * Returns a list of human-readable problems; empty means valid.
 */
export function studyProblems(d, { lensIds = [], file = `${d?.slug}.md` } = {}) {
  const out = [];
  for (const [k, [check, hint]] of Object.entries(REQUIRED)) if (!check(d[k])) out.push(`${file}: "${k}" is missing or invalid — expected ${hint}`);
  if (typeof d.slug === "string" && d.slug !== file.replace(/^.*\//, "").replace(/\.md$/, "")) out.push(`${file}: "slug" is "${d.slug}" but the file is ${file}; they must match`);
  if (d.status != null && !STATUSES.includes(d.status)) out.push(`${file}: "status" must be one of ${STATUSES.join(", ")} (or removed)`);
  if (lensIds.length && Array.isArray(d.lenses)) for (const l of d.lenses) if (!lensIds.includes(l)) out.push(`${file}: lens "${l}" isn't in LENSES (${lensIds.join(", ")})`);
  if (d.related != null && !(Array.isArray(d.related) && d.related.every(str))) out.push(`${file}: "related" must be a list of slugs`);
  if (Array.isArray(d.related) && d.related.includes(d.slug)) out.push(`${file}: "related" lists the study itself`);
  if (d.short != null && !(str(d.short) && d.short.trim().length <= 40)) out.push(`${file}: "short" must be text of 40 characters or fewer (used in the prev/next links)`);
  return out;
}

/** Cross-study rules: unique slugs, unique order numbers, and `related:` slugs that exist. */
export function collectionProblems(studies) {
  const out = [];
  const dup = (key) => studies.map((s) => s[key]).filter((v, i, a) => a.indexOf(v) !== i);
  for (const v of new Set(dup("slug"))) out.push(`two case studies share slug "${v}"`);
  for (const v of new Set(dup("order"))) out.push(`two case studies share order ${v} — give each its own position`);
  const slugs = new Set(studies.map((s) => s.slug));
  for (const s of studies) for (const r of Array.isArray(s.related) ? s.related : []) if (!slugs.has(r)) out.push(`${s.slug}: related "${r}" isn't a case study`);
  return out;
}
