// Unit tests for /system/history/: the sort (src/version-order.mjs), and the versions and screenshots
// it shows (content/history.mjs, static/history/). No DOM, no deps, no build needed.
import { readFile, readdir } from "node:fs/promises";
import { inOrder, orderFrom } from "../src/version-order.mjs";
import { HISTORY } from "../content/history.mjs";

let fails = 0;
const fail = (m) => { fails++; console.error(`✗ ${m}`); };
const eq = (name, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); };
const ids = (items) => items.map((x) => x.id).join("");

/* the sort */
const A = { id: "a", since: "2024-08-15" }, B = { id: "b", since: "2025-03-27" }, C = { id: "c", since: "2025-04-05" };
eq("oldest first", ids(inOrder([B, C, A], "oldest")), "abc");
eq("newest first", ids(inOrder([B, C, A], "newest")), "cba");
eq("there and back gives the first order again", ids(inOrder(inOrder([A, B, C], "newest"), "oldest")), "abc");
const twin = { id: "t", since: B.since };
eq("equal dates keep their order, oldest first", ids(inOrder([A, B, twin], "oldest")), "abt");
eq("equal dates keep their order, newest first", ids(inOrder([A, B, twin], "newest")), "bta");
eq("a list with an undated item stays as it is", ids(inOrder([B, { id: "x" }, A], "newest")), "bxa");
eq("no items", inOrder([], "newest"), []);
const list = [B, A];
inOrder(list, "oldest");
eq("the list it's given doesn't change", ids(list), "ba");

/* the order in the address */
eq("no order: oldest", orderFrom(""), "oldest");
eq("?order=newest", orderFrom("?order=newest"), "newest");
eq("?order=oldest", orderFrom("?order=oldest"), "oldest");
eq("an order it doesn't know: oldest", orderFrom("?order=sideways"), "oldest");
eq("beside another setting", orderFrom("?a=1&order=newest"), "newest");

/* the versions */
const real = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || "") && new Date(`${d}T00:00Z`).toJSON()?.startsWith(d);
eq("versions are written oldest first", inOrder(HISTORY, "oldest").map((v) => v.title), HISTORY.map((v) => v.title));
eq("no two versions share a date", new Set(HISTORY.map((v) => v.since)).size, HISTORY.length);
const wanted = [];
for (const v of HISTORY) {
  const at = `"${v.title}"`;
  for (const k of ["title", "when", "text"]) if (!v[k]?.trim()) fail(`${at} needs ${k}`);
  if (!real(v.since)) fail(`${at} needs since, as a real date like 2025-03-27, got ${v.since}`);
  if (!v.when?.includes(v.since?.slice(0, 4))) fail(`${at} says "${v.when}", but since is ${v.since}`);
  if (!v.stages?.length) { fail(`${at} needs at least one set of screenshots`); continue; }
  if (v.stages.length > 1 && v.stages.some((s) => !s.heading)) fail(`${at} has several sets of screenshots, so each needs a heading`);
  const dated = v.stages.filter((s) => s.since);
  if (dated.length && dated.length !== v.stages.length) fail(`${at}: give every set of screenshots a date, or none`);
  for (const s of dated) if (!real(s.since)) fail(`${at}: "${s.heading}" needs a real date, got ${s.since}`);
  if (dated.length && dated[0].since !== v.since) fail(`${at} starts ${v.since}, but its first set of screenshots is ${dated[0].since}`);
  eq(`${at}: sets of screenshots are written oldest first`, inOrder(v.stages, "oldest").map((s) => s.shots), v.stages.map((s) => s.shots));
  for (const s of v.stages) {
    for (const k of ["shots", "name", "page"]) if (!s[k]) fail(`${at}: a set of screenshots needs ${k}`);
    const modes = s.modes || ["dark", "light"];
    if (!modes.length || modes.some((m) => !["dark", "light"].includes(m))) fail(`${at}: modes can only be dark and light, got ${modes.join(", ")}`);
    if (modes.length < 2 && !v.note) fail(`${at} has one mode, so its note must say so`);
    for (const m of modes) for (const [screen, size] of [["desktop", "1600x1000"], ["phone", "780x1688"]]) wanted.push([`${s.shots}-${m}-${screen}.webp`, size]);
  }
}

/* the screenshots */
const dir = new URL("../static/history/", import.meta.url);
const there = (await readdir(dir)).filter((f) => !f.startsWith("."));
for (const f of there) if (!wanted.some(([w]) => w === f)) fail(`static/history/${f} isn't used by any version`);
for (const [f, size] of wanted) {
  if (!there.includes(f)) { fail(`static/history/${f} is missing`); continue; }
  const file = await readFile(new URL(f, dir));
  // A lossy WebP file holds its width and height at byte 26, 14 bits each.
  if (file.toString("latin1", 12, 16) !== "VP8 ") { fail(`static/history/${f} must be a lossy WebP file`); continue; }
  const got = `${file.readUInt16LE(26) & 0x3fff}x${file.readUInt16LE(28) & 0x3fff}`;
  if (got !== size) fail(`static/history/${f} is ${got}, but must be ${size}`);
  if (file.length > 150_000) fail(`static/history/${f} is ${Math.round(file.length / 1000)} KB. Keep it under 150 KB`);
}

console.log(fails ? `history: ${fails} failure(s)` : `history: sort, ${HISTORY.length} versions and ${wanted.length} screenshots ok`);
process.exit(fails ? 1 : 0);
