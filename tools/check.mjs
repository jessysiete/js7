// Post-build checks: every page has one <h1>, a title, a description, a canonical,
// valid JSON-LD, no unresolved placeholders, and every internal link resolves.
import { readFile, readdir, access } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const DIST = fileURLToPath(new URL("../dist", import.meta.url));
const files = (await readdir(DIST, { recursive: true })).filter((f) => f.endsWith(".html"));
let errors = 0;
const fail = (f, m) => { errors++; console.error(`✗ ${f}: ${m}`); };
for (const f of files) {
  const html = await readFile(join(DIST, f), "utf8");
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) fail(f, "expected exactly one <h1>");
  if (!/<title>[^<]+<\/title>/.test(html)) fail(f, "missing <title>");
  if (!/<meta name="description" content="[^"]{50,}/.test(html)) fail(f, "missing or short meta description");
  if (!f.startsWith("404") && !/<link rel="canonical"/.test(html)) fail(f, "missing canonical");
  if (/\[NEEDS FROM YOU|\[\[|TODO/.test(html)) fail(f, "unresolved placeholder");
  for (const [, ld] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(ld); } catch { fail(f, "invalid JSON-LD"); } }
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const [, href] of html.matchAll(/href="(\/[^"#]*)(#[^"]*)?"/g)) {
    const target = href.endsWith("/") ? join(DIST, href, "index.html") : join(DIST, href);
    try { await access(target); } catch { fail(f, `broken link ${href}`); }
  }
  for (const [, frag] of html.matchAll(/href="#([^"]+)"/g)) if (!ids.has(frag)) fail(f, `missing anchor #${frag}`);
  // Nav links that scroll within the same page (href "#frag" or "/#frag") must target a real
  // section on it — guards the scrollspy pointing the active dot at a section that isn't there.
  for (const [, href] of html.matchAll(/<a[^>]*class="menu-link"[^>]*href="(\/?#[^"]+)"/g)) {
    const frag = href.slice(href.indexOf("#") + 1);
    if (!ids.has(frag)) fail(f, `nav link to missing section #${frag}`);
  }
}

// Nav styling + scrollspy wiring (asset-level, checked once).
const css = await readFile(join(DIST, "assets/site.css"), "utf8");
const js = await readFile(join(DIST, "assets/site.js"), "utf8");
// The hover pill must be gated behind @media (hover: hover): on touch a bare :hover sticks on
// the last-tapped link and two items look selected at once (the double-pill regression).
const hovers = (css.match(/\.menu-link:hover/g) || []).length;
if (hovers !== 1) fail("assets/site.css", `expected exactly one .menu-link:hover rule, found ${hovers}`);
if (!/@media \(hover: hover\)\s*\{\s*\.menu-link:hover/.test(css)) fail("assets/site.css", ".menu-link:hover must be gated behind @media (hover: hover)");
// The scrollspy line must derive from scroll-padding-top (where anchor jumps land); a fixed
// offset drifts from it and reintroduces the off-by-one that lit the previous section.
if (!/scrollPaddingTop/.test(js)) fail("assets/site.js", "scrollspy must measure scrollPaddingTop, not a hardcoded offset");

console.log(errors ? `check: ${errors} problem(s) in ${files.length} pages` : `check: ${files.length} pages ok`);
process.exit(errors ? 1 : 0);
