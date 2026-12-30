// Unit tests for src/roadmap-format.mjs, the rules every published roadmap ticket must meet.
// The samples in tools/fixtures/roadmap/ are made up. No real ticket text belongs in this repository.
import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { FIELDS, STAGES, parsePublished, formatPublished, publishedProblems, collectionProblems, textProblems } from "../src/roadmap-format.mjs";

let fails = 0;
const ok = (name, cond, detail = "") => { if (!cond) { fails++; console.error(`✗ ${name}${detail ? `: ${detail}` : ""}`); } };
const eq = (name, a, b) => ok(name, JSON.stringify(a) === JSON.stringify(b), `got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`);
const dir = fileURLToPath(new URL("./fixtures/roadmap/", import.meta.url));

// ── 1. the samples pass, survive a round trip and belong together ──
const samples = await Promise.all((await readdir(dir)).filter((f) => f.endsWith(".md")).map(async (file) => {
  const src = await readFile(dir + file, "utf8");
  return { file, src, kind: file.startsWith("js7-e-") ? "goal" : "ticket", ...parsePublished(src) };
}));
const of = (kind) => samples.filter((s) => s.kind === kind);
ok("samples: at least two tickets and a goal", of("ticket").length >= 2 && of("goal").length >= 1);
for (const s of samples) {
  eq(`${s.file}: no problems`, publishedProblems(s.kind, s.src), []);
  eq(`${s.file}: same text after a round trip`, formatPublished(s.kind, s.data, s.body), s.src);
  eq(`${s.file}: named after its key`, s.file, `${s.data.key.toLowerCase()}.md`);
  // Real keys start at 1106, so a sample can't be mistaken for a real ticket.
  ok(`${s.file}: uses a sample key`, /^JS7-(0\d{3}|E-0)$/.test(s.data.key), s.data.key);
}
eq("samples: every ticket has its goal", collectionProblems(of("ticket").map((s) => s.data), of("goal").map((s) => s.data)), []);

// ── 2. each rule stops a file, and says which line ──
const base = samples.find((s) => s.data.key === "JS7-0001").src;
const rules = (src, kind = "ticket") => publishedProblems(kind, src).map((p) => p.rule);
const swap = (a, b) => { ok(`test setup: "${a}" is in the sample`, base.includes(a)); return base.replace(a, () => b); };
const line = "- One thing I can see.";
const stops = (name, rule, src) => ok(`stops ${name}`, rules(src).includes(rule), `got ${JSON.stringify(rules(src))}`);
stops("an unknown field", "field", swap("area: Site", "area: Site\nsource: somewhere"));
stops("a field named like an object method", "field", swap("area: Site", "area: Site\nconstructor: x"));
stops("a missing field", "field", swap("area: Site\n", ""));
stops("an unknown type", "value", swap("type: Feature", "type: Spike"));
stops("a private status", "value", swap("status: Shipped", "status: In review"));
stops("a shipped ticket with no date", "value", swap("date: 2020-01-01\n", ""));
stops("an unknown topic", "value", swap("area: Site", "area: Site\ntopics: Mobile, Secret"));
stops("a repeated topic", "value", swap("area: Site", "area: Site\ntopics: Mobile, Mobile"));
eq("a shipped ticket may wait for its version", rules(swap("release: v0.0.1\n", "")), []);
const dropped = swap("status: Shipped\nrelease: v0.0.1\n", "status: Won't do\n");
eq("a ticket that won't be done has a date and no release", rules(dropped), []);
stops("a ticket that won't be done, with no date", "value", dropped.replace("date: 2020-01-01\n", ""));
stops("a ticket that won't be done, with a release", "value", swap("status: Shipped", "status: Won't do"));
for (const s of ["Backlog", "Planned"]) {
  eq(`${s} needs no date`, rules(swap("status: Shipped\nrelease: v0.0.1\ndate: 2020-01-01\n", `status: ${s}\n`)), []);
  stops(`a release on work that is ${s}`, "value", swap("status: Shipped", `status: ${s}`));
}
const unfinished = (more) => swap("status: Shipped\nrelease: v0.0.1\ndate: 2020-01-01\n", `status: ${more}\n`);
for (const s of STAGES) {
  eq(`work in progress can be ${s}`, rules(unfinished(`In progress\nstage: ${s}`)), []);
  stops(`${s} on planned work`, "value", unfinished(`Planned\nstage: ${s}`));
}
eq("work in progress needs no stage", rules(unfinished("In progress")), []);
stops("a stage on shipped work", "value", swap("status: Shipped", "status: Shipped\nstage: In testing"));
stops("an unknown stage", "value", unfinished("In progress\nstage: Almost"));
stops("a title over 60 characters", "value", swap("Sample ticket that shipped", "x".repeat(61)));
stops("a repeated field", "format", swap("area: Site", "area: Site\narea: Home"));
stops("a file with no fields", "format", "Just text.\n");
stops("an email address", "email", swap(line, "- Write to someone@example.com."));
for (const p of ["/Users/someone/notes.md", "~/code/thing", "C:\\Users\\x", "/mnt/files/a.md", ["project", "agents/x.md"].join("-"), ["dev", "resources"].join("-")]) stops(`the path ${p}`, "path", swap(line, `- See \`${p}\`.`));
for (const k of ["ghp_abcdefgh1234", "github_pat_abcdefgh1234", "sk-abcdefgh1234", "G-ABCD123456", "GTM-ABC1234", `a1${"b2".repeat(16)}`]) stops(`a key like ${k.slice(0, 8)}`, "key", swap(line, `- The key is ${k}.`));
stops("an [ask] placeholder", "placeholder", swap(line, "- It took [ask someone] days."));
stops("a TODO", "placeholder", swap(line, "- TODO: finish this."));
eq("names the line", textProblems("fine\nfine\nme@example.com").map((p) => [p.line, p.found]), [[3, "me@example.com"]]);
eq("a commit hash, a version and a route aren't keys or paths", textProblems("`f472848` shipped in v3.8.0 at /system/roadmap/"), []);
ok("stops a goal with more done than there are", publishedProblems("goal", samples.find((s) => s.kind === "goal").src.replace("done: 3", "done: 9")).length === 1);
let threw = false; try { formatPublished("ticket", { key: "JS7-0001", source: "x" }, "y"); } catch { threw = true; }
ok("formatPublished refuses an unknown field", threw);

// ── 3. the set as a whole ──
eq("a ticket without its goal", collectionProblems([{ key: "JS7-0001", goal: "JS7-E-0" }], []), ["JS7-0001 belongs to JS7-E-0, which isn't published"]);
eq("a key used twice", collectionProblems([{ key: "JS7-0001", goal: "JS7-E-0" }, { key: "JS7-0001", goal: "JS7-E-0" }], [{ key: "JS7-E-0" }]), ["JS7-0001 is published twice"]);
ok("private fields aren't on the allowed list", ["source", "labels", "related", "resolution", "mirror", "kind", "public"].every((k) => !FIELDS.ticket[k] && !FIELDS.goal[k]));

if (fails) { console.error(`roadmap format: ${fails} failed`); process.exit(1); }
console.log(`roadmap format: ${samples.length} sample files and every rule pass`);
