// Checks the single-file artifact (artifact/index.html, built by `npm run test:artifact`).
// In bundle mode every page is a hidden view in one document and links are "#id" hashes, so
// a link that works on the website can silently break here. Guards:
//   - one view per page (home, each study, system) and the inlined script parses
//   - every href="#…" lands on an element or a data-view
//   - no "/…" site-relative links that only resolve on the server (they 404 from a file)
//   - no analytics tag (opening the file must not count as a visit) and no consent banner
//   - the shared page-integrity rules (unique ids, ARIA references, leaked "undefined", noopener)
import { readFile, readdir, writeFile, mkdtemp } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { pageIntegrity } from "./page-integrity.mjs";

const file = fileURLToPath(new URL("../artifact/index.html", import.meta.url));
let html;
try { html = await readFile(file, "utf8"); } catch { console.error("✗ artifact/index.html not found — run `npm run test:artifact`"); process.exit(1); }
let errors = 0;
const fail = (m) => { errors++; console.error(`✗ artifact/index.html: ${m}`); };

const studies = (await readdir(fileURLToPath(new URL("../content/case-studies", import.meta.url)))).filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, ""));
const views = new Set([...html.matchAll(/data-view="([^"]+)"/g)].map((m) => m[1]));
for (const v of ["top", "system", ...studies]) if (!views.has(v)) fail(`missing view "${v}"`);

const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
for (const [, frag] of html.matchAll(/href="#([^"]*)"/g)) if (frag && !ids.has(frag) && !views.has(frag)) fail(`link to #${frag} lands nowhere`);
for (const [, href] of html.matchAll(/href="(\/[^"]*)"/g)) fail(`site-relative link "${href}" won't resolve in a single file`);

if (/googletagmanager/.test(html)) fail("contains the GA4 tag; analytics belongs on the live site only");
if (/id="consent"|<button[^>]*data-consent-open/.test(html)) fail("contains the consent banner or its button; there's no analytics here to consent to");

pageIntegrity(html, fail);

// The inlined module script must parse.
const js = [...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("\n");
if (!js.trim()) fail("no inlined script");
else {
  const tmp = join(await mkdtemp(join(tmpdir(), "artifact-")), "site.mjs");
  await writeFile(tmp, js);
  const r = spawnSync(process.execPath, ["--check", tmp], { encoding: "utf8" });
  if (r.status !== 0) fail(`inlined script has a syntax error:\n${r.stderr.trim()}`);
}

if (errors) { console.error(`artifact: ${errors} problem(s)`); process.exit(1); }
console.log(`artifact: ${views.size} views ok`);
