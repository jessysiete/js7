// The published form of a roadmap ticket, and the rules it must meet.
//
// The tickets themselves are private Markdown files kept elsewhere. A private script turns the
// approved ones into the small files described here, and stops if `publishedProblems()` finds
// anything. The site's build checks them again before it renders them. Both use this one file,
// so the list of allowed fields can't drift apart.
//
// A published file is one frontmatter block (flat `key: value` lines) and a Markdown body.
//
// No real names, tickets or private paths belong in this file or its tests: this repository is public.

export const TYPES = ["Release", "Feature", "Improvement", "Fix"];
// Backlog is an idea that may change or never happen. Planned is agreed and ready to start.
export const TICKET_STATUSES = ["Backlog", "Planned", "In progress", "Blocked", "Shipped", "Won't do"];
// How far work in progress has got, from first design to waiting for its launch. A ticket may leave it out.
export const STAGES = ["In design", "In development", "In review", "In testing", "Ready to deploy"];
export const TOPICS = ["Accessibility", "Mobile"];
export const GOAL_STATUSES = ["Planned", "In progress", "Done"];

const KEY = /^JS7-\d{4}$/;
const GOAL_KEY = /^JS7-E-\d+$/;
const VERSION = /^v\d+\.\d+\.\d+$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const COUNT = /^\d+$/;
const oneOf = (list) => (v) => list.includes(v);
const listOf = (list) => (v) => { const a = v.split(", "); return a.every((x) => list.includes(x)) && new Set(a).size === a.length; };
const text = (v) => v.length > 0 && v.length <= 60;

/** Every field a published file may have. Anything else is an error, never passed through. */
export const FIELDS = {
  ticket: {
    key: { required: true, test: (v) => KEY.test(v) },
    title: { required: true, test: text },
    type: { required: true, test: oneOf(TYPES) },
    status: { required: true, test: oneOf(TICKET_STATUSES) },
    stage: { test: oneOf(STAGES) },
    release: { test: (v) => VERSION.test(v) },
    date: { test: (v) => DATE.test(v) },
    area: { required: true, test: text },
    topics: { test: listOf(TOPICS) },
    goal: { required: true, test: (v) => GOAL_KEY.test(v) },
    written_after: { test: (v) => v === "true" },
  },
  goal: {
    key: { required: true, test: (v) => GOAL_KEY.test(v) },
    title: { required: true, test: text },
    status: { required: true, test: oneOf(GOAL_STATUSES) },
    area: { required: true, test: text },
    tickets: { required: true, test: (v) => COUNT.test(v) },
    done: { required: true, test: (v) => COUNT.test(v) },
    behind_the_scenes: { required: true, test: (v) => COUNT.test(v) },
  },
};

/** Text that never belongs in a published ticket. `find` returns every match on one line. */
export const TEXT_RULES = [
  { id: "email", says: "an email address", re: /[\w.+-]+@[\w-]+\.[\w.-]*\w/g },
  { id: "path", says: "a private path or file", re: /(?:\/Users\/|\/home\/|\/mnt\/|~\/|\b[A-Z]:\\|\b(?:project-agents|dev-resources)\b|\bhandoffs\/)[^\s`)]*/g },
  { id: "key", says: "a key or account ID", re: /\b(?:gh[pousr]_\w{8,}|github_pat_\w{8,}|sk-[\w-]{8,}|xox[a-z]-[\w-]{8,}|AKIA[A-Z0-9]{12,}|AIza[\w-]{20,}|HRKU-[\w-]{8,}|G-[A-Z0-9]{8,}|GTM-[A-Z0-9]{5,}|UA-\d{4,}-\d+)|-----BEGIN [A-Z ]*KEY-----|\b(?=\w*\d)(?=\w*[A-Za-z])\w{32,}\b/g },
  { id: "placeholder", says: "an unfinished placeholder", re: /\[ask [^\]]*\]|\b(?:TODO|TBD|FIXME)\b/gi },
];

/** Problems with the text itself: [{ line, rule, says, found }]. Lines count from 1. */
export function textProblems(src, rules = TEXT_RULES) {
  return src.split("\n").flatMap((l, i) => rules.flatMap((r) => [...l.matchAll(r.re)].map((m) => ({ line: i + 1, rule: r.id, says: r.says, found: m[0] }))));
}

/** Split a published file into { data, body, bodyLine }. Values stay strings. Throws on a broken block. */
export function parsePublished(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) throw new Error("no frontmatter block at the top");
  const data = {};
  for (const l of m[1].split("\n")) {
    const kv = l.match(/^([a-z_]+): (.*)$/);
    if (!kv) throw new Error(`can't read the line "${l}"`);
    if (Object.hasOwn(data, kv[1])) throw new Error(`"${kv[1]}" appears twice`);
    data[kv[1]] = kv[2].trim();
  }
  return { data, body: src.slice(m[0].length).trim(), bodyLine: m[0].split("\n").length };
}

/** The file for a ticket or goal. Fields come out in the order of FIELDS; unset ones are left out. */
export function formatPublished(kind, data, body) {
  const known = Object.keys(FIELDS[kind]);
  const extra = Object.keys(data).filter((k) => !known.includes(k));
  if (extra.length) throw new Error(`unknown field: ${extra.join(", ")}`);
  const lines = known.filter((k) => data[k] !== undefined && data[k] !== null).map((k) => `${k}: ${data[k]}`);
  return `---\n${lines.join("\n")}\n---\n\n${body.trim()}\n`;
}

/** Everything wrong with one published file: [{ line, rule, says, found }]. Empty means it can be shown. */
export function publishedProblems(kind, src) {
  let file;
  try { file = parsePublished(src); } catch (e) { return [{ line: 1, rule: "format", says: e.message, found: "" }]; }
  const { data, body } = file;
  const out = [];
  const at = (k) => src.split("\n").findIndex((l) => l.startsWith(`${k}: `)) + 1 || 1;
  const add = (line, rule, says, found = "") => out.push({ line, rule, says, found });
  for (const [k, v] of Object.entries(data)) {
    const f = Object.hasOwn(FIELDS[kind], k) ? FIELDS[kind][k] : null;
    if (!f) add(at(k), "field", "a field that isn't on the allowed list", k);
    else if (!f.test(v)) add(at(k), "value", `a value that ${k} can't have`, v);
  }
  for (const [k, f] of Object.entries(FIELDS[kind])) if (f.required && !Object.hasOwn(data, k)) add(1, "field", "a missing field", k);
  if (kind === "ticket") {
    if (data.stage && data.status !== "In progress") add(at("stage"), "value", "a stage on a ticket that isn't in progress", data.stage);
    const shipped = data.status === "Shipped", dropped = data.status === "Won't do";
    // Work goes live before its version is published, so a shipped ticket always has a date but may have no release yet.
    if (shipped && !data.date) add(at("status"), "value", "a shipped ticket with no date");
    // A ticket that was turned down has the date of the decision, and never a release.
    if (dropped && !data.date) add(at("status"), "value", "a ticket that won't be done, with no date");
    if (!shipped && (data.release || (data.date && !dropped))) add(at("status"), "value", "a release or date on a ticket that hasn't shipped");
  }
  if (kind === "goal" && Number(data.done) > Number(data.tickets)) add(at("done"), "value", "more tickets done than there are", data.done);
  if (!body) add(1, "format", "no text");
  return [...out, ...textProblems(src)];
}

/** Problems across the whole set: duplicate keys, and tickets whose goal isn't published. */
export function collectionProblems(tickets, goals) {
  const out = [];
  const goalKeys = new Set(goals.map((g) => g.key));
  const seen = new Set();
  for (const { key } of [...goals, ...tickets]) { if (seen.has(key)) out.push(`${key} is published twice`); seen.add(key); }
  for (const t of tickets) if (!goalKeys.has(t.goal)) out.push(`${t.key} belongs to ${t.goal}, which isn't published`);
  return out;
}
