// Unit + content tests for the 3.5.0 home/work changes. No DOM, no deps, no build needed.
//
//   1. studyMetrics(): blank entries dropped; headline_metrics list (any length) wins over the
//      legacy headline_metric/_alt pairs; legacy pairs still work.
//   2. The real case studies parse with the build's own parser and normalize cleanly: no blank
//      metric placeholders left in frontmatter, and every card has 0, 1 or 2+ well-formed metrics.
//   3. Cross-links: every `related:` slug and every internal study link in a body/lede points to
//      a study that exists (guards the source-of-truth → zero-to-one rename).
//   4. SKILLS (the Skills & technical stack band) is well-formed.
//   6. Frontmatter schema (src/study-schema.mjs): every real study passes, and the validator
//      itself catches missing/blank fields, unknown lenses/status, and duplicate slug/order.
//   7. The public guide, content/NEW-CASE-STUDY.md, lists every field, status and lens the schema knows.
//   5. The archive stays a cold shelf: build.mjs imports nothing from archive/, and the
//      archived Layers band isn't wired back into the nav or scrollspy by accident.
import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { studyMetrics, filled } from "../src/study-metrics.mjs";
import { frontmatter, parseYaml } from "../src/frontmatter.mjs";
import { SKILLS, LENSES } from "../content/site.mjs";
import { studyProblems, collectionProblems, STATUSES } from "../src/study-schema.mjs";

let fails = 0;
const ok = (name, cond, detail = "") => { if (!cond) { fails++; console.error(`✗ ${name}${detail ? `: ${detail}` : ""}`); } };
const eq = (name, a, b) => ok(name, JSON.stringify(a) === JSON.stringify(b), `got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`);
const root = (rel) => fileURLToPath(new URL(`../${rel}`, import.meta.url));

// ── 1. studyMetrics ──
const M = (value, label) => ({ value, label });
eq("no metric fields → none", studyMetrics({}), { headlines: [], metrics: [] });
eq("blank legacy keys (parsed as null) → none", studyMetrics({ headline_metric: null, headline_label: null, headline_metric_alt: null, headline_label_alt: null, metrics: [{ value: null, label: null }] }), { headlines: [], metrics: [] });
eq("legacy single pair → 1", studyMetrics({ headline_metric: "+47%", headline_label: "throughput" }).headlines, [M("+47%", "throughput")]);
eq("legacy pair + alt → 2", studyMetrics({ headline_metric: "+47%", headline_label: "a", headline_metric_alt: "60→95%", headline_label_alt: "b" }).headlines, [M("+47%", "a"), M("60→95%", "b")]);
eq("value without label is dropped", studyMetrics({ headline_metric: "+47%", headline_label: "  " }).headlines, []);
eq("numeric values survive", studyMetrics({ metrics: [M(13, "markets")] }).metrics, [M(13, "markets")]);
const list = [M("1", "a"), M("2", "b"), M("3", "c"), M("4", "d")];
eq("headline_metrics list: any length, order kept", studyMetrics({ headline_metrics: list }).headlines, list);
eq("headline_metrics list wins over legacy pairs", studyMetrics({ headline_metrics: [M("1", "a")], headline_metric: "X", headline_label: "legacy" }).headlines, [M("1", "a")]);
eq("headline_metrics list drops blanks", studyMetrics({ headline_metrics: [M("1", "a"), M("", "b"), M("3", null)] }).headlines, [M("1", "a")]);
ok("filled() rejects null/undefined", !filled(null) && !filled(undefined) && !filled({}));

// The build's YAML parser turns a headline_metrics block into the list studyMetrics expects.
const yaml = parseYaml(`headline_metrics:\n  - value: "+47%"\n    label: throughput\n  - value: "~13"\n    label: markets\n  - value: "60→95%"\n    label: first-attempt success`);
eq("parseYaml: headline_metrics list of maps", studyMetrics(yaml).headlines, [M("+47%", "throughput"), M("~13", "markets"), M("60→95%", "first-attempt success")]);

// ── 2. real case studies ──
const dir = root("content/case-studies");
const studies = await Promise.all((await readdir(dir)).filter((f) => f.endsWith(".md")).map(async (f) => {
  const raw = await readFile(join(dir, f), "utf8");
  const { data, body } = frontmatter(raw);
  return { file: f, raw, body, ...data, ...studyMetrics(data) };
}));
const slugs = new Set(studies.map((s) => s.slug));
ok("case studies found", studies.length > 0);
for (const s of studies) {
  const fm = s.raw.match(/^---\n([\s\S]*?)\n---/)?.[1] || "";
  // Empty placeholders imply numbers that don't exist; METRICS.md says delete the keys instead.
  const blanks = [...fm.matchAll(/^\s*(?:- )?(headline_metrics?|headline_label|headline_metric_alt|headline_label_alt|value|label):[ \t]*$/gm)].map((m) => m[1]).filter((k) => k !== "headline_metrics");
  ok(`${s.file}: no blank metric keys`, blanks.length === 0, blanks.join(", "));
  if (/^metrics:\s*$/m.test(fm)) ok(`${s.file}: metrics: block is not empty`, s.metrics.length > 0);
  for (const m of [...s.headlines, ...s.metrics]) ok(`${s.file}: metric "${m.value}" has a label`, filled(m));
}
// zero-to-one is intentionally metric-free until its figures are confirmed (3.5.0).
const z = studies.find((s) => s.slug === "zero-to-one");
ok("zero-to-one exists", !!z);
if (z) eq("zero-to-one has no metrics yet", { h: z.headlines.length, m: z.metrics.length }, { h: 0, m: 0 });
const inbox = studies.find((s) => s.slug === "inbox-insight");
if (inbox) ok("inbox-insight card still rotates two headline metrics", inbox.headlines.length === 2, `${inbox.headlines.length}`);

// ── 6. frontmatter schema ──
const lensIds = LENSES.map((l) => l.id).filter((id) => id !== "all");
for (const s of studies) for (const p of studyProblems(s, { lensIds, file: s.file })) ok("schema", false, p);
for (const p of collectionProblems(studies)) ok("schema", false, p);
// The validator must actually catch things (a validator that passes everything is worse than none).
const good = studies.find((s) => s.slug === "inbox-insight");
if (good) {
  const bad = (patch) => studyProblems({ ...good, ...patch }, { lensIds, file: good.file });
  const missing = { ...good }; delete missing.disclosure;
  ok("schema catches a missing field", studyProblems(missing, { lensIds }).some((p) => p.includes('"disclosure"')));
  ok("schema catches a slug that doesn't match the file name", bad({ slug: "other" }).some((p) => p.includes('"slug" is "other"')));
  ok("schema catches a blank title", bad({ title: "  " }).length > 0);
  ok("schema catches a short description", bad({ description: "Too short." }).length > 0);
  ok("schema catches an unknown lens", bad({ lenses: ["tpm", "astronaut"] }).some((p) => p.includes("astronaut")));
  ok("schema catches an unknown status", bad({ status: "done" }).length > 0);
  ok("schema allows no status", bad({ status: undefined }).length === 0);
  ok("schema catches a blank decision", bad({ decisions: [{ title: "x", body: "" }] }).length > 0);
  ok("schema catches a blank context value", bad({ context: { role: null } }).length > 0);
  ok("schema catches a mis-parsed lede paragraph", bad({ lede: ["fine paragraph here", { Goal: "ship" }] }).length > 0);
  ok("schema accepts a lede list", bad({ lede: ["First paragraph.", "Second paragraph."] }).length === 0);
  ok("schema catches a non-numeric order", bad({ order: "2" }).length > 0);
  ok("schema catches duplicate order", collectionProblems([{ slug: "a", order: 1 }, { slug: "b", order: 1 }]).length === 1);
  ok("schema catches a self-reference in related", bad({ related: ["inbox-insight"] }).length > 0);
  ok("schema catches an unknown related slug", collectionProblems([{ slug: "a", order: 1, related: ["ghost"] }]).some((p) => p.includes("ghost")));
  ok("schema catches an over-long short name", bad({ short: "x".repeat(41) }).length > 0);
  ok("schema allows no short name", bad({ short: undefined }).length === 0);
  ok("schema catches duplicate slug", collectionProblems([{ slug: "a", order: 1 }, { slug: "a", order: 2 }]).length === 1);
}

// ── 7. the public guide (content/NEW-CASE-STUDY.md) lists what the schema checks ──
{
  const guide = await readFile(root("content/NEW-CASE-STUDY.md"), "utf8");
  const fields = (heading) => [...(guide.split(`### ${heading}\n`)[1] || "").split("\n#")[0].matchAll(/^\| `(\w+)`/gm)].map((m) => m[1]);
  const required = studyProblems({}, { file: "x.md" }).map((x) => x.match(/^x\.md: "(\w+)" is missing/)?.[1]).filter(Boolean);
  eq("guide lists the required fields, in the schema's order", fields("Required"), required);
  for (const f of ["status", "headline_metrics", "metrics", "related", "short"]) ok(`guide lists the optional field ${f}`, fields("Optional").includes(f));
  for (const f of fields("Optional")) ok(`guide's optional field ${f} isn't required`, !required.includes(f));
  for (const s of STATUSES) ok(`guide lists the status ${s}`, guide.includes(`\`${s}\``));
  for (const l of LENSES.filter((x) => x.id !== "all")) ok(`guide lists the lens ${l.id}`, guide.includes(`\`${l.id}\``));
  ok("guide doesn't link to private files", !/dev-resources|\]\([A-Z-]+\.md\)/.test(guide));
}

// ── 3. cross-links ──
ok("source-of-truth study is gone", !slugs.has("source-of-truth"));
for (const s of studies) {
  for (const r of s.related || []) ok(`${s.file}: related "${r}" exists`, slugs.has(r));
  // Bare-slug Markdown links in the body/lede, e.g. [Zero to One](zero-to-one), resolve to studies.
  for (const [, href] of `${[s.lede || ""].flat().join("\n")}\n${s.body}`.matchAll(/\]\(([a-z0-9-]+)\)/g)) ok(`${s.file}: link (${href}) is a study`, slugs.has(href));
  // lede: one paragraph (string) or a list of quoted paragraphs, none blank or mis-parsed into a map
  const lede = [s.lede].flat();
  ok(`${s.file}: lede is a paragraph or a list of paragraphs`, lede.length > 0 && lede.every((p) => typeof p === "string" && p.trim().length >= 20), "quote each lede paragraph so a colon inside it isn't read as a key");
  ok(`${s.file}: no mention of the retired "Single Source of Truth" study`, !/single source of truth|source-of-truth/i.test(`${[s.lede || ""].flat().join("\n")}\n${s.body}\n${(s.related || []).join(" ")}`));
}

// ── 4. SKILLS ──
ok("SKILLS has rows", Array.isArray(SKILLS) && SKILLS.length > 0);
const titles = new Set();
for (const g of SKILLS) {
  ok(`SKILLS "${g.title}": title`, typeof g.title === "string" && g.title.trim().length > 0);
  ok(`SKILLS "${g.title}": unique title`, !titles.has(g.title)); titles.add(g.title);
  ok(`SKILLS "${g.title}": one-line summary`, typeof g.line === "string" && g.line.trim().length >= 10);
  ok(`SKILLS "${g.title}": has tags`, Array.isArray(g.items) && g.items.length > 0);
  ok(`SKILLS "${g.title}": no blank or duplicate tags`, g.items.every((t) => typeof t === "string" && t.trim()) && new Set(g.items).size === g.items.length);
}

// ── 5. archive stays cold; Approach → Skills ──
const build = await readFile(root("build.mjs"), "utf8");
const siteJs = await readFile(root("src/site.js"), "utf8");
ok("build.mjs imports nothing from archive/", !/from\s+["'][^"']*archive\//.test(build));
ok("build.mjs no longer imports LAYERS", !/import\s*\{[^}]*\bLAYERS\b[^}]*\}\s*from/.test(build));
ok("nav has a Skills item", /item\("skills",\s*"Skills"/.test(build));
ok("nav has no Approach item", !/item\("approach"/.test(build));
ok("site.js section ids use skills, not approach", /\["work", "skills", "about"\]/.test(siteJs) && !/"approach"/.test(siteJs));

console.log(fails ? `content: ${fails} failure(s)` : `content: all metric, cross-link, skills and archive checks ok (${studies.length} studies)`);
process.exit(fails ? 1 : 0);
