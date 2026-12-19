// Unit tests for the changelog + version invariant. No DOM, no deps.
//
// Guards the promise that the footer version ALWAYS matches the most up-to-date
// changelog, and that the two changelogs stay true mirrors:
//   1. SITE.version === newest entry in content/changelog.mjs
//   2. SITE.version === newest "## x.y.z" heading in CHANGELOG.md
//   3. every version appears in BOTH logs with the same date and type
//   4. each public entry is well-formed (semver, ISO date, known type, copy)
//   5. entries are ordered newest-first (strictly descending semver)
//   6. package.json "version" matches too (npm tooling and anything reading it)
//   7. design-system/tokens.json version matches (bumped with the site; Jessica, 2026-12-19)
//   8. package-lock.json "version" (root and packages[""]) matches package.json (JS7-1204)
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { SITE } from "../content/site.mjs";
import { CHANGELOG } from "../content/changelog.mjs";

const TYPES = new Set(["new-release", "feature", "improvement", "fix"]);
let fails = 0;
const ok = (name, cond, detail = "") => { if (!cond) { fails++; console.error(`✗ ${name}${detail ? `: ${detail}` : ""}`); } };

// semver → comparable tuple; returns null if not x.y.z.
const parseVer = (v) => (/^\d+\.\d+\.\d+$/.test(v) ? v.split(".").map(Number) : null);
const cmp = (a, b) => { for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; };

// Parse the dev log (CHANGELOG.md): "## 3.4.0 · 2026-12-08 · improvement".
const mdRaw = await readFile(fileURLToPath(new URL("../CHANGELOG.md", import.meta.url)), "utf8");
const mdEntries = [...mdRaw.matchAll(/^##\s+(\d+\.\d+\.\d+)\s+·\s+(\d{4}-\d{2}-\d{2})\s+·\s+([\w-]+)\s*$/gm)]
  .map((m) => ({ version: m[1], date: m[2], type: m[3] }));

// 6: package.json agrees (it drifted to 3.1.0 while the site reached 3.5.0).
const pkg = JSON.parse(await readFile(fileURLToPath(new URL("../package.json", import.meta.url)), "utf8"));
ok("package.json version matches SITE.version", pkg.version === SITE.version, `package.json=${pkg.version}, SITE.version=${SITE.version}`);

// 8: package-lock.json agrees with package.json in both version fields, so a
// fresh clone's `npm install` doesn't rewrite a tracked file (JS7-1204).
const lock = JSON.parse(await readFile(fileURLToPath(new URL("../package-lock.json", import.meta.url)), "utf8"));
ok("package-lock.json version matches package.json", lock.version === pkg.version, `package-lock.json=${lock.version}, package.json=${pkg.version}`);
ok("package-lock.json packages[\"\"].version matches package.json", lock.packages?.[""]?.version === pkg.version, `package-lock.json packages[""]=${lock.packages?.[""]?.version}, package.json=${pkg.version}`);

// 7: the design-system version is bumped with the site version.
const tokens = JSON.parse(await readFile(fileURLToPath(new URL("../design-system/tokens.json", import.meta.url)), "utf8"));
const tokensVer = tokens.$extensions?.["com.jessysiete"]?.version;
ok("design-system/tokens.json version matches SITE.version", tokensVer === SITE.version, `tokens.json=${tokensVer}, SITE.version=${SITE.version}`);

// 1 + 2: the three version sources agree.
ok("public changelog not empty", CHANGELOG.length > 0);
ok("dev changelog parsed", mdEntries.length > 0, "no '## x.y.z · date · type' headings matched in CHANGELOG.md");
ok("SITE.version === content/changelog.mjs latest", SITE.version === CHANGELOG[0]?.version, `SITE.version=${SITE.version}, changelog.mjs=${CHANGELOG[0]?.version}`);
ok("SITE.version === CHANGELOG.md latest", SITE.version === mdEntries[0]?.version, `SITE.version=${SITE.version}, CHANGELOG.md=${mdEntries[0]?.version}`);

// 4: each public entry is well-formed.
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
for (const e of CHANGELOG) {
  const at = `entry ${e.version}`;
  ok(`${at} valid semver`, parseVer(e.version) !== null, `"${e.version}"`);
  ok(`${at} valid date`, DATE_RE.test(e.date) && !Number.isNaN(Date.parse(e.date)), `"${e.date}"`);
  ok(`${at} known type`, TYPES.has(e.type), `"${e.type}"`);
  ok(`${at} has tag`, typeof e.tag === "string" && e.tag.trim().length > 0);
  ok(`${at} has title`, typeof e.title === "string" && e.title.trim().length > 0);
  const paras = Array.isArray(e.summary) ? e.summary : [e.summary];
  ok(`${at} has summary`, paras.length > 0 && paras.every((p) => typeof p === "string" && p.trim().length >= 20), "summary should be a human sentence, or an array of paragraphs");
}

// 5: newest-first, strictly descending, no duplicate versions.
for (let i = 1; i < CHANGELOG.length; i++) {
  const a = parseVer(CHANGELOG[i - 1].version), b = parseVer(CHANGELOG[i].version);
  if (a && b) ok(`order ${CHANGELOG[i - 1].version} > ${CHANGELOG[i].version}`, cmp(a, b) > 0, "entries must be newest-first with no duplicates");
}

// 3: the two logs are mirrors — same version set, same date + type per version.
const pub = new Map(CHANGELOG.map((e) => [e.version, e]));
const dev = new Map(mdEntries.map((e) => [e.version, e]));
for (const v of pub.keys()) ok(`${v} present in CHANGELOG.md`, dev.has(v), "public entry has no dev-log counterpart");
for (const v of dev.keys()) ok(`${v} present in content/changelog.mjs`, pub.has(v), "dev-log entry has no public counterpart");
for (const [v, e] of pub) {
  if (!dev.has(v)) continue;
  ok(`${v} date matches across logs`, e.date === dev.get(v).date, `public=${e.date}, dev=${dev.get(v).date}`);
  ok(`${v} type matches across logs`, e.type === dev.get(v).type, `public=${e.type}, dev=${dev.get(v).type}`);
}

console.log(fails ? `changelog: ${fails} failure(s)` : `changelog: all ${CHANGELOG.length} entries consistent, version ${SITE.version} in sync`);
process.exit(fails ? 1 : 0);
