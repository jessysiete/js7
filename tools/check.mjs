// Post-build checks: every page has one <h1>, a title, a description, a canonical,
// valid JSON-LD, no unresolved placeholders, and every internal link resolves.
import { readFile, readdir, access } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { pageIntegrity } from "./page-integrity.mjs";
import { REDIRECTS, redirect } from "./redirects.mjs";
import { filterCommands } from "../src/palette-filter.mjs";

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
  pageIntegrity(html, (m) => fail(f, m));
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
// site.js runs every interactive feature; a syntax error silently kills all of them. Parse it.
{
  const { spawnSync } = await import("node:child_process");
  const r = spawnSync(process.execPath, ["--check", join(DIST, "assets/site.js")], { encoding: "utf8" });
  if (r.status !== 0) fail("assets/site.js", `syntax error:\n${r.stderr.trim()}`);
  if (!/function filterCommands/.test(js) || !/function pickActive/.test(js) || !/function readShares/.test(js) || !/function inOrder/.test(js)) fail("assets/site.js", "inlined helper modules (nav-active, palette-filter, reading-progress, version-order) are missing");
}
// /system/ introduces every part of the build, and the old addresses still work (JS7-1195, JS7-1196, JS7-1198).
{
  const { SITE } = await import("../content/site.mjs");
  const built = (path) => access(join(DIST, path, path.endsWith("/") ? "index.html" : "")).then(() => true, () => false);
  const hub = await readFile(join(DIST, "system/index.html"), "utf8").catch(() => "");
  const listed = [...(hub.match(/<ul class="hub-list"[\s\S]*?<\/ul>/)?.[0] || "").matchAll(/<a class="hub-link" href="([^"]+)"/g)].map((m) => m[1]);
  for (const path of ["/system/design/", "/system/design/kit/", "/system/agents/", "/system/history/", "/system/source/", "/changelog/"]) {
    if (!(await built(path))) fail("system", `${path} is missing`);
    if (!listed.includes(path)) fail("system/index.html", `must link to ${path}`);
  }
  const sitemap = await readFile(join(DIST, "sitemap.xml"), "utf8");
  // The roadmap has no page yet, so the System page and its menu show it as plain text with "coming soon". Once its page is built it must be a link like the rest.
  const roadmapLive = await built("/system/roadmap/");
  const soonRows = [...hub.matchAll(/<li class="hub-row is-soon">([\s\S]*?)<\/li>/g)].map((m) => m[1]);
  if (roadmapLive ? soonRows.length : soonRows.length !== 1 || /<(a|button)\b/.test(soonRows[0]) || !/Roadmap <small>coming soon<\/small>[\s\S]*<p>[^<]+<\/p>/.test(soonRows[0])) fail("system/index.html", roadmapLive ? "the roadmap is live, so its row can't say it's coming soon" : 'must list the roadmap once, as plain text with "coming soon" and a description');
  for (const f of files.filter((x) => /^(system|changelog)[\\/]/.test(x) && x.endsWith("index.html"))) {
    const path = `/${f.replaceAll("\\", "/").replace(/index\.html$/, "")}`, html = await readFile(join(DIST, f), "utf8");
    // A page straight under /system/ is a part of the build, so the list needs it.
    if (/^\/system\/[^/]+\/$/.test(path) && !listed.includes(path)) fail("system/index.html", `must link to ${path}`);
    if (!sitemap.includes(`<loc>${SITE.url}${path}</loc>`)) fail("sitemap.xml", `is missing ${path}`);
    const current = [...html.matchAll(/<a[^>]*class="menu-link"[^>]*>/g)].map((m) => m[0]).filter((a) => a.includes('aria-current="page"'));
    if (current.length !== 1 || !current[0].includes('data-section="system"')) fail(f, "System must be the one current menu item");
    // The section's menu starts with the System page, lists the same parts as it does, and marks the closest one to this page.
    const menus = [...html.matchAll(/<ul class="side-list"[\s\S]*?<\/ul>/g)].map((m) => [...m[0].matchAll(/<a([^>]*?) href="([^"]+)"/g)]);
    const lists = [...html.matchAll(/<ul class="side-list"[\s\S]*?<\/ul>/g)].map((m) => m[0]);
    for (const list of lists) {
      const soon = [...list.matchAll(/<li>((?:(?!<\/li>)[\s\S])*class="side-soon"[\s\S]*?)<\/li>/g)].map((m) => m[1]);
      if (roadmapLive ? soon.length : soon.join() !== '<span class="side-soon">Roadmap <small>coming soon</small></span>') fail(f, roadmapLive ? "the roadmap is live, so the System menu can't say it's coming soon" : 'the System menu must show the roadmap once, as plain text with "coming soon"');
    }
    if (menus.length !== 2) fail(f, "must have the System menu, beside the page and folded up for phones");
    for (const links of menus) {
      if (links.map((l) => l[2]).join() !== ["/system/", ...listed].join()) fail(f, "the System menu and the System page list different parts");
      const here = links.filter((l) => l[1].includes("aria-current"));
      const closest = links.map((l) => l[2]).filter((href) => path.startsWith(href)).sort((a, b) => b.length - a.length)[0];
      if (here.length !== 1 || here[0][2] !== closest) fail(f, "the System menu must mark the part this page belongs to");
    }
  }
  for (const f of files) {
    const html = await readFile(join(DIST, f), "utf8");
    for (const [, href] of html.matchAll(/(?:href|src|data-file-src)="(\/[^"]*)"/g)) {
      if (!roadmapLive && href.startsWith("/system/roadmap")) fail(f, `links to the roadmap, which has no page yet: ${href}`);
      if (redirect(href)) fail(f, `links to an old address: ${href}`);
      if (/^\/system\/#./.test(href)) fail(f, `${href}: the design system's sections are on /system/design/`);
    }
    // Breadcrumb data, read by search engines. An address must have the site's address once, and lead to a page.
    for (const [, ld] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) for (const node of JSON.parse(ld)["@graph"] || []) if (node["@type"] === "BreadcrumbList") for (const { item } of node.itemListElement) {
      if (!item.startsWith(`${SITE.url}/`) || item.split(SITE.url).length !== 2) fail(f, `breadcrumb address must start with ${SITE.url} exactly once: ${item}`);
      else if (!(await built(item.slice(SITE.url.length).split("#")[0]))) fail(f, `breadcrumb leads to a page that wasn't built: ${item}`);
    }
  }
  for (const [from, to] of REDIRECTS) {
    if (await built(`${from}/`)) fail("tools/redirects.mjs", `${from}/ is a page, so it can't redirect`);
    if (!(await built(`${to}/`))) fail("tools/redirects.mjs", `${from}/ leads to a missing page: ${to}/`);
  }
  for (const [old, now] of [["/system/kit", "/system/design/kit/"], ["/system/kit/", "/system/design/kit/"], ["/system/kit/?theme=teletype-light", "/system/design/kit/?theme=teletype-light"], ["/system/kit/tokens.json", "/system/design/kit/tokens.json"], ["/system/kitten/", null], ["/system/", null]]) {
    if (redirect(old) !== now) fail("tools/redirects.mjs", `${old} must ${now ? `lead to ${now}` : "not redirect"}, got ${redirect(old)}`);
  }
}
// /system/history/ shows every version in order, and each screenshot is there with its size and its own description (JS7-1240).
{
  const f = "system/history/index.html", html = await readFile(join(DIST, f), "utf8").catch(() => "");
  const { HISTORY } = await import("../content/history.mjs");
  const names = [...html.matchAll(/<li class="version"[^>]*>[\s\S]*?<h2[^>]*>([^<]+)</g)].map((m) => m[1].split(":")[0]);
  if (names.join() !== "v1,v1.1,v2,v3 beta,v3" || HISTORY.length !== 5) fail(f, `must show v1, v1.1, v2, v3 beta and v3 in that order, got ${names.join(", ")}`);
  // The sort only works with JavaScript, so it starts hidden, and the page is already in the order it says.
  if (!/data-history-sort hidden>/.test(html) || !/data-order="oldest" aria-pressed="true"/.test(html) || !/data-order="newest" aria-pressed="false"/.test(html)) fail(f, "must have the sort, hidden until site.js runs, with oldest first chosen");
  if ((html.match(/<li class="version" data-since="/g) || []).length !== HISTORY.length) fail(f, "every version needs its date in data-since, for the sort");
  const shots = [...html.matchAll(/<a class="shot[^"]*" href="([^"]+)"><img ([^>]+)>/g)], alts = new Set();
  if (shots.length !== 26) fail(f, `must show 26 screenshots, got ${shots.length}`);
  for (const [, href, attrs] of shots) {
    const at = (name) => attrs.match(new RegExp(`(?:^| )${name}="([^"]*)"`))?.[1];
    if (at("src") !== href) fail(f, `${href} opens a different image than it shows`);
    if (!at("alt") || alts.has(at("alt"))) fail(f, `${href} needs alt text of its own`);
    alts.add(at("alt"));
    if (at("loading") !== "lazy") fail(f, `${href} must load only when needed`);
    if (!(await access(join(DIST, href)).then(() => true, () => false))) fail(f, `${href} is missing`); // tools/history-test.mjs checks the files themselves
    const [w, h] = /-phone\.webp$/.test(href) ? ["780", "1688"] : ["1600", "1000"];
    if (at("width") !== w || at("height") !== h) fail(f, `${href} must say it's ${w} by ${h}, so the page doesn't jump`);
  }
}
// sitemap.xml and llms.txt must only list pages that exist.
{
  const { SITE } = await import("../content/site.mjs");
  const exists = async (u) => { const path = u.replace(SITE.url, "").split("#")[0]; const t = path.endsWith("/") ? join(DIST, path, "index.html") : join(DIST, path); try { await access(t); return true; } catch { return false; } };
  const sm = await readFile(join(DIST, "sitemap.xml"), "utf8");
  const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (!locs.length) fail("sitemap.xml", "no <loc> entries");
  for (const u of locs) if (!(await exists(u))) fail("sitemap.xml", `lists a missing page: ${u}`);
  const llmsTxt = await readFile(join(DIST, "llms.txt"), "utf8");
  for (const [, u] of llmsTxt.matchAll(/\]\((https?:[^)\s]+|\/[^)\s]*)\)/g)) if ((u.startsWith("/") || u.startsWith(SITE.url)) && !(await exists(u.startsWith("/") ? SITE.url + u : u))) fail("llms.txt", `links a missing page: ${u}`);
}
// The hover pill must be gated behind @media (hover: hover): on touch a bare :hover sticks on
// the last-tapped link and two items look selected at once (the double-pill regression).
const hovers = (css.match(/\.menu-link:hover/g) || []).length;
if (hovers !== 1) fail("assets/site.css", `expected exactly one .menu-link:hover rule, found ${hovers}`);
if (!/@media \(hover: hover\)\s*\{\s*\.menu-link:hover/.test(css)) fail("assets/site.css", ".menu-link:hover must be gated behind @media (hover: hover)");
// The scrollspy line must derive from scroll-padding-top (where anchor jumps land); a fixed
// offset drifts from it and reintroduces the off-by-one that lit the previous section.
if (!/scrollPaddingTop/.test(js)) fail("assets/site.js", "scrollspy must measure scrollPaddingTop, not a hardcoded offset");

// ── 3.5.0 home/work regressions (rendered output) ──
const { SKILLS } = await import("../content/site.mjs");
const home = await readFile(join(DIST, "index.html"), "utf8");
const skills = home.match(/<section[^>]*id="skills"[\s\S]*?<\/section>/)?.[0];
if (!skills) fail("index.html", "missing Skills & technical stack section (#skills)");
else {
  const rows = (skills.match(/class="skill-row"/g) || []).length;
  if (rows !== SKILLS.length) fail("index.html", `#skills renders ${rows} rows, SKILLS has ${SKILLS.length}`);
  if (!/<h2[^>]*id="skills-title"/.test(skills)) fail("index.html", "#skills needs an h2#skills-title (aria-labelledby target)");
  // Skills sits immediately after Selected work.
  if (!/id="work"[\s\S]*?<\/section>\s*(?:<!--[\s\S]*?-->\s*)?<section[^>]*id="skills"/.test(home)) fail("index.html", "#skills must directly follow the Selected work section");
}
if (/id="approach"|data-section="approach"/.test(home)) fail("index.html", "archived Layers/Approach band or nav item is back on the page");
const workHead = home.match(/<section[^>]*id="work"[\s\S]*?<\/div>/)?.[0] || "";
if (!/class="jump-link[^"]*"[^>]*href="\/?#skills"/.test(workHead)) fail("index.html", "Selected work head is missing the “Jump to skills” link to #skills");
if (!/class="about-tagline">Product thinking with technical range\.</.test(home)) fail("index.html", "About tagline missing");
// "Built in public" stats match their sources, and nothing there names a retired style (JS7-1200).
{
  const { BUILT_IN_PUBLIC } = await import("../content/site.mjs");
  const { CHANGELOG } = await import("../content/changelog.mjs");
  const meta = JSON.parse(await readFile(new URL("../design-system/tokens.json", import.meta.url), "utf8")).$extensions["com.jessysiete"];
  const live = meta.styles.filter((r) => meta.styleMeta[r].short === "Live");
  const built = home.match(/<section[^>]*id="built-in-public"[\s\S]*?<\/section>/)?.[0] || "";
  const stats = Object.fromEntries([...built.matchAll(/<dt>([^<]+)<\/dt><dd class="readout">([^<]*)<\/dd>/g)].map((m) => [m[1], m[2]]));
  // The agents this repo is run with: the rows of the README's maintenance table, minus its header.
  const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");
  const agents = (readme.split("## How the repo is maintained")[1]?.split("\n## ")[0].match(/^\| (?!Agent \|)/gm) || []).length;
  // The AI agents page describes those same agents.
  const guide = [...(await readFile(join(DIST, "system/agents/index.html"), "utf8")).matchAll(/<h3 class="h3">([^<]+)<\/h3>/g)].map((m) => m[1]);
  const named = [...(readme.split("## How the repo is maintained")[1]?.split("\n## ")[0] || "").matchAll(/^\| (?!Agent \|)([^|-][^|]*?) \|/gm)].map((m) => m[1].replace("-", " "));
  if (guide.join() !== named.join()) fail("system/agents/index.html", `describes ${guide.join(", ")}, but README.md lists ${named.join(", ")}`);
  const expected = {
    "epics completed": BUILT_IN_PUBLIC.epics,
    "tickets shipped": BUILT_IN_PUBLIC.tickets,
    "releases in the changelog": CHANGELOG.length,
    "AI agents with human approval": agents,
  };
  for (const [label, n] of Object.entries(expected)) if (stats[label] !== String(n)) fail("index.html", `Built in public: "${label}" shows ${stats[label]}, expected ${n}`);
  for (const r of meta.styles) if (!live.includes(r) && built.includes(meta.styleMeta[r].label)) fail("index.html", `Built in public names ${meta.styleMeta[r].label}, which isn't live`);
  if (/\b(two|\d+) styles\b/i.test(built)) fail("index.html", "Built in public copy must not hard-code a style count");
}
// Styles (tokens.json). Links need a cue besides color: an underline, or 3:1 against body text (WCAG 1.4.1).
// The repo's tokens.css has every style; one marked `published: false` reaches nothing the site serves.
{
  const { ratio, resolve, modesOf } = await import("./contrast.mjs");
  const tokens = JSON.parse(await readFile(new URL("../design-system/tokens.json", import.meta.url), "utf8"));
  const { styles, styleMeta } = tokens.$extensions["com.jessysiete"];
  const underline = (r) => tokens.behavior[r]?.["link-underline"]?.$value ?? (styleMeta[r].inherits ? underline(styleMeta[r].inherits) : "none");
  for (const r of styles) if (underline(r) === "none") for (const mode of modesOf(r)) {
    const c = resolve(r, mode), contrast = ratio(c.link, c.text);
    if (contrast < 3) fail("design-system/tokens.json", `${r} · ${mode}: links have no underline and are only ${contrast.toFixed(2)}:1 against body text (needs 3:1)`);
  }
  const source = await readFile(new URL("../design-system/tokens.css", import.meta.url), "utf8");
  for (const r of styles) if (!source.includes(`[data-style="${r}"] {`)) fail("design-system/tokens.css", `has no [data-style="${r}"] block; run the build`);
  const served = (await readdir(DIST, { recursive: true })).filter((f) => /\.(html|css|json)$/.test(f));
  for (const r of styles.filter((x) => styleMeta[x].published === false)) {
    const named = new RegExp(`["-]${r}["=-]`); // "id", data-id=, "id-dark"
    for (const f of served) if (named.test(await readFile(join(DIST, f), "utf8"))) fail(f, `serves ${styleMeta[r].label}, which tokens.json marks published: false`);
  }
}
// Retired styles leave nothing behind in what the site serves. Published history may name them:
// the changelog, the launch note in the kit's design-system.json, and one line in Teletype.md saying what it was called.
{
  const RETIRED = ["boardroom", "nightshift"];
  const history = /^(changelog[\\/]|system[\\/]design[\\/]kit[\\/]design-system\.json$)/;
  for (const f of await readdir(DIST, { recursive: true })) {
    if (history.test(f)) continue;
    let text = /\.(html|css|js|json|md|txt|xml|svg|webmanifest)$/.test(f) ? await readFile(join(DIST, f), "utf8") : "";
    if (/(^|[\\/])Teletype\.md$/.test(f)) text = text.replace("Formerly Nightshift,", ""); // once: any other mention fails
    for (const r of RETIRED) if (`${f}\n${text}`.toLowerCase().includes(r)) fail(f, `still carries the retired ${r} style`);
    // A look is a "style" and dark or light is a "mode" (JS7-1224).
    if (/\bregister(s|meta)?\b/i.test(text)) fail(f, 'says "register"; the word is "style"');
  }
}
// Dark or light: the early script in <head>, site.js and the CSS share one attribute, and one storage key that must
// never change. Visitors' saved choices live under it, so renaming it would reset them (JS7-1224).
{
  const js = await readFile(join(DIST, "assets/site.js"), "utf8"), tokensCss = await readFile(join(DIST, "design-system/tokens.css"), "utf8");
  for (const f of files) {
    const html = await readFile(join(DIST, f), "utf8");
    if (!html.includes('localStorage.getItem("js7-theme")') || !html.includes("d.dataset.colorMode=")) fail(f, "must restore the saved mode from js7-theme before first paint");
    if (!/<html [^>]*data-color-mode="dark"/.test(html)) fail(f, "must start in dark mode");
  }
  // The style is a separate choice under its own key. New visitors get the first style in tokens.json (JS7-1164).
  const { styles, styleMeta } = JSON.parse(await readFile(new URL("../design-system/tokens.json", import.meta.url), "utf8")).$extensions["com.jessysiete"];
  if (styles[0] !== "teletype") fail("design-system/tokens.json", "Teletype must come first: it's the style new visitors see");
  for (const f of files) {
    const html = await readFile(join(DIST, f), "utf8");
    if (!html.includes(`<html lang="en" data-style="${styles[0]}"`)) fail(f, `must start in ${styles[0]}`);
    if (!html.includes(`s=localStorage.getItem("js7-style");if(${JSON.stringify(styles)}.includes(s))d.dataset.style=s`)) fail(f, "must restore a saved style before first paint, and only one that exists");
    for (const r of styles) if (!new RegExp(`data-set-style="${r}"[\\s\\S]*?<span class="look-name">${styleMeta[r].label}</span>`).test(html)) fail(f, `the style panel doesn't offer ${styleMeta[r].label}`);
    if (!/data-look-toggle aria-expanded="false" aria-controls="look-panel"/.test(html) || !/id="look-panel"[^>]* hidden>/.test(html)) fail(f, "the style panel must start closed, with a button that opens it");
  }
  if (!js.includes('store.set("js7-style", style)') || !js.includes("root.dataset.style = style")) fail("assets/site.js", "must save the style as js7-style and set data-style");
  if (!js.includes('store.set("js7-theme", mode)') || !js.includes("root.dataset.colorMode = mode")) fail("assets/site.js", "must save the mode as js7-theme and set data-color-mode");
  for (const m of ["light", "dark"]) if (!tokensCss.includes(`[data-color-mode="${m}"] { color-scheme: ${m}; }`)) fail("design-system/tokens.css", `has no ${m} mode rule`);
}
// /system/design/ and the kit show every style in tokens.json, in every mode it has, with its status (JS7-1163).
{
  const { modesOf } = await import("./contrast.mjs");
  const { styles, styleMeta } = JSON.parse(await readFile(new URL("../design-system/tokens.json", import.meta.url), "utf8")).$extensions["com.jessysiete"];
  const system = await readFile(join(DIST, "system/design/index.html"), "utf8"), kit = await readFile(join(DIST, "system/design/kit/index.html"), "utf8");
  const bundle = await readFile(join(DIST, "system/design/kit/components/bundle.css"), "utf8");
  const concerns = system.match(/id="system-styles"[\s\S]*?<\/table>/)?.[0] || "";
  // A panel in one style inside a page in another inherits any component token its own block leaves out.
  const own = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const componentTokens = (r) => new Set([...(own.match(new RegExp(`\\[data-style="${r}"\\] \\{([^}]*)\\}`))?.[1] || "").matchAll(/(--[\w-]+):/g)].map((m) => m[1]));
  const wanted = componentTokens(styles[0]);
  if (!wanted.size) fail("assets/site.css", `has no component tokens for ${styles[0]}`);
  for (const r of styles) {
    const { label, short, fonts } = styleMeta[r];
    for (const mode of modesOf(r)) {
      const specimen = system.split(`<div class="specimen" data-style="${r}" data-color-mode="${mode}">`)[1]?.split('<div class="specimen"')[0] || "";
      if (!specimen.includes(`<span class="chrome-pill">${short}</span>`)) fail("system/design/index.html", `must preview ${label} in ${mode} mode, with its status (${short})`);
      if (!kit.includes(`data-kit-theme="${r}-${mode}"`)) fail("system/design/kit/index.html", `must offer ${label} in ${mode} mode`);
      if (!bundle.includes(`[data-theme="${r}-${mode}"] {`)) fail("system/design/kit/components/bundle.css", `has no ${r}-${mode} tokens`);
    }
    // A live style is never called unfinished. The changelog is history, so it may (JS7-1164).
    if (short === "Live") for (const f of [...files, "llms.txt"]) if (!/^changelog/.test(f) && new RegExp(`${label}[^.<]{0,40}(in progress|WIP)`, "i").test(await readFile(join(DIST, f), "utf8"))) fail(f, `calls ${label} unfinished, but it's live`);
    if (!concerns.includes(`<th scope="col">${label}</th>`)) fail("system/design/index.html", `the styles table is missing ${label}`);
    if (!new RegExp(`<p class="note">[^<]*${label}`).test(kit)) fail("system/design/kit/index.html", `must state ${label}'s status`);
    for (const name of wanted) if (!componentTokens(r).has(name)) fail("assets/site.css", `${label} has no ${name}, so its panels would inherit ${styleMeta[styles[0]].label}'s`);
    // A style that isn't live doesn't cost the other pages its fonts.
    if (fonts) for (const f of files) {
      const loads = (await readFile(join(DIST, f), "utf8")).includes(`<link rel="stylesheet" href="${fonts}">`), previews = /^system[\\/]design[\\/]index\.html$/.test(f);
      if (loads !== previews) fail(f, `${previews ? "must" : "must not"} load ${label}'s fonts`);
    }
    if (fonts && !bundle.includes(`@import url("${fonts}")`)) fail("system/design/kit/components/bundle.css", `doesn't load ${label}'s fonts`);
  }
  // The cards are the same in every style, so one that names a style in its text needs a line for each.
  for (const [, doc] of kit.matchAll(/<iframe class="kit-frame"[^>]*srcdoc="([^"]*)"/g)) {
    const body = doc.split("&lt;body&gt;")[1]?.replace(/&lt;!--[\s\S]*?--&gt;/g, "").toLowerCase() || "";
    const named = styles.filter((r) => body.includes(styleMeta[r].label.toLowerCase()));
    if (named.length && named.length !== styles.length) fail("system/design/kit/index.html", `a card names ${named} but no other style`);
  }
}
// A bar can be darker than the page in light mode, so what sits on one uses the on-chrome tokens (JS7-1159).
{
  const bars = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [rule, token] of [['.menubar .seg-btn[aria-pressed="true"]', "--menu-chip-on-bg"], [".menubar :focus-visible", "--menu-focus"], [".menubar .btn-secondary", "--menu-text"], [".status-line a", "--chrome-link"], [".menu-link::before", "--chrome-muted"], [":is(.statusbar, .chrome, .code-bar) :focus-visible", "--chrome-focus"]]) {
    if (!bars.split(`${rule} {`)[1]?.split("}")[0].includes(`var(${token})`)) fail("assets/site.css", `${rule} must use ${token}, or it can vanish into Geometric's bars in light mode`);
  }
}
// Every menu item has a section color, and the bar takes the current one's (JS7-1237).
{
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const { color } = JSON.parse(await readFile(new URL("../design-system/tokens.json", import.meta.url), "utf8"));
  const ids = [...(await readFile(join(DIST, "index.html"), "utf8")).matchAll(/class="menu-link" data-section="([^"]+)"/g)].map((m) => m[1]);
  if (!ids.length) fail("index.html", "the menu has no sections");
  for (const id of ids) if (!rules.includes(`.menubar:has([data-section="${id}"][aria-current]), .menu-link[data-section="${id}"] { --section: var(--color-section-${id}); }`)) fail("assets/site.css", `the menu item "${id}" has no section color`);
  for (const [style, set] of Object.entries(color)) {
    const used = ["home", ...ids].map((id) => set[`section-${id}`]?.$value);
    if (used.includes(undefined) || new Set(used).size !== used.length) fail("design-system/tokens.json", `${style}: each menu section, and home, needs a color of its own`);
  }
}
// The styles differ in shape, not only color, and get there through tokens alone (JS7-1229).
{
  const { shape } = JSON.parse(await readFile(new URL("../design-system/tokens.json", import.meta.url), "utf8"));
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, "");
  if (shape.teletype["radius-pill"].$value === shape.geometric["radius-pill"].$value) fail("design-system/tokens.json", "Teletype and Geometric buttons have the same corners (radius-pill)");
  for (const k of Object.keys(shape.teletype)) if (!shape.geometric[k]) fail("design-system/tokens.json", `Geometric has no ${k}, so its panels would inherit Teletype's`);
  for (const [rule, token] of [[".btn", "--radius-pill"], [".chip", "--radius-pill"], [".tag", "--radius-pill"], [".field input", "--radius-control"], [".palette-list li", "--radius-control"], [".menu-link", "--menu-link-radius"]]) {
    if (!rules.split(`  ${rule} {`)[1]?.split("}")[0].includes(`border-radius: var(${token})`)) fail("assets/site.css", `${rule} must take its corners from ${token}`);
  }
  // The Dark/Light control must not clip: that cuts off its buttons' focus outline (JS7-1236).
  if (/\.seg \{[^}]*overflow(?!: visible)/.test(rules)) fail("assets/site.css", ".seg must not clip its overflow: it hides the focus outline on Dark and Light");
  if (!/\.seg-btn:focus-visible \{[^}]*z-index: 1/.test(rules)) fail("assets/site.css", "a focused .seg-btn must sit above its neighbor, or the neighbor covers its outline");
  const components = rules.slice(rules.indexOf("@layer reset {"));
  if (/\[data-style/.test(components)) fail("assets/site.css", "a component rule names a style: use a token instead");
}
// Shape accents are decoration: hidden from assistive technology, never above content, and only drawn by a
// style that has them (JS7-1160).
{
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const own = (style) => rules.match(new RegExp(`\\[data-style="${style}"\\] \\{([^}]*)\\}`))?.[1] || "";
  const token = (style, name) => own(style).match(new RegExp(`${name}: ([^;]*);`))?.[1];
  for (const name of ["--shape-mark", "--shape-art", "--shape-progress", "--bullet-mark"]) if (token("teletype", name) !== "none") fail("assets/site.css", `Teletype draws no shapes, so ${name} must be none`);
  // The shapes keep the light palette's pigments in both modes, so their values follow tokens.json.
  const { color } = JSON.parse(await readFile(new URL("../design-system/tokens.json", import.meta.url), "utf8"));
  const g = (k) => color.geometric[k].$value, bg = color.geometric.bg;
  const want = {
    "--shape-red": g("primary"),
    "--shape-blue": g("focus-ring"),
    "--shape-accent": `light-dark(${g("secondary")}, ${g("secondary-on-chrome")})`,
    "--shape-panel": `light-dark(${bg.$extensions["com.jessysiete"].dark}, ${bg.$value})`,
    "--shape-frame": `light-dark(${g("secondary-on-chrome")}, ${g("secondary")})`,
  };
  for (const [name, value] of Object.entries(want)) if (token("geometric", name) !== value) fail("assets/site.css", `Geometric's ${name} must be ${value}, to match tokens.json`);
  for (const [, sel, body] of rules.matchAll(/([^{}]*(?:shape-art|read-|\[data-shape\])[^{}]*)\{([^{}]*)\}/g)) if (/z-index/.test(body)) fail("assets/site.css", `${sel.trim()} must not set a z-index: shapes never sit above content`);
  for (const f of files) {
    const page = await readFile(join(DIST, f), "utf8");
    for (const [tag] of page.matchAll(/<(?:svg|span) class="(?:shape-art|read-progress)[^>]*>/g)) if (!tag.includes('aria-hidden="true"')) fail(f, `${tag} must be aria-hidden`);
    for (const [tag] of page.matchAll(/<h2[^>]*>/g)) if (!/chrome-title/.test(tag) && !/data-shape="[1-3]"/.test(tag)) fail(f, `${tag} has no shape`);
    // Reading progress: each shape points at a section that exists, and matches the shape on its heading.
    const marks = [...page.matchAll(/<span data-shape="(\d)" data-reads="([^"]+)">/g)];
    if (/^work[\\/]/.test(f) && !marks.length) fail(f, "has no reading progress");
    for (const [, shape, id] of marks) if (page.split(`<section class="cs-section" id="${id}"`)[1]?.match(/<h2[^>]*data-shape="(\d)"/)?.[1] !== shape) fail(f, `the progress shape for #${id} doesn't match its heading`);
  }
}
// Kit page: nothing in it scrolls sideways or gets cut off (JS7-1223). Cards fit their frame, and the file
// viewer wraps long lines. So does the code on /system/source/.
{
  const kitCss = css.replace(/\/\*[\s\S]*?\*\//g, "");
  if (/\.kit-frame[^{}]*\{[^}]*min-width/.test(kitCss)) fail("assets/site.css", ".kit-frame must not have a min-width: its card would scroll sideways");
  if (!/:is\(\.kit-file-body, \.code-wrap\) pre \{[^}]*white-space:\s*pre-wrap/.test(kitCss) || !/:is\(\.kit-file-body, \.code-wrap\) pre code \{[^}]*overflow-wrap:\s*anywhere/.test(kitCss)) fail("assets/site.css", "the kit's file viewer and the code on /system/source/ must wrap long lines (pre-wrap, and overflow-wrap: anywhere on its code)");
  const card = (name) => readFile(new URL(`../design-system-kit/components/${name}/preview.html`, import.meta.url), "utf8");
  if (!/@media \(max-width: 959px\)\s*\{[\s\S]*?\.cover \{[^}]*width: auto/.test(await card("Cover"))) fail("kit/Cover", "the 960px composition needs its narrow layout below 960px");
  // .palette is position: fixed and full width on phones, which runs past the edge of a padded card.
  if (!/class="window palette" style="position:relative;[^"]*width:auto/.test(await card("CommandPalette"))) fail("kit/CommandPalette", "the palette must sit in the card (position:relative, width:auto) or its right side is cut off");
}
// Title-bar glyphs are visible in every style, and never shorten a title (JS7-1225).
{
  const bars = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const glyphs = bars.match(/\.chrome-glyphs::before \{([^}]*)\}/)?.[1] || "";
  if (!glyphs) fail("assets/site.css", "has no .chrome-glyphs::before, so the title bars have no glyphs");
  // They take the bar's own text color. Painting them any other way once made them invisible.
  if (/(?:^|[;\s])(?:color|background[\w-]*)\s*:/.test(glyphs)) fail("assets/site.css", ".chrome-glyphs::before must inherit the title bar's color, with no color or background of its own");
  if (!/\.chrome-glyphs \{[^}]*flex: 0 99999 auto;[^}]*overflow: hidden/.test(bars)) fail("assets/site.css", ".chrome-glyphs must shrink before the title does, or long titles are cut short");
}
// Older Safari keeps a gradient's first light-dark() color after a mode switch, unless the gradient itself
// changes with the mode (JS7-1226).
{
  const src = css.replace(/\/\*[\s\S]*?\*\//g, "");
  if (!/\[data-color-mode="?dark"?\] \{ --mode-zero: 0%; \}/.test(src) || !/:root \{ --mode-zero: 0px; \}/.test(src)) fail("assets/site.css", "--mode-zero must be 0px, and 0% in dark mode: written the same way, it can't refresh a gradient");
  for (let i = src.indexOf("gradient("); i !== -1; i = src.indexOf("gradient(", i + 1)) {
    let end = i + 9;
    for (let depth = 1; depth && end < src.length; end++) depth += src[end] === "(" ? 1 : src[end] === ")" ? -1 : 0;
    const gradient = src.slice(i, end);
    if (/var\(--(color-|grid-line)/.test(gradient) && !gradient.includes("var(--mode-zero)")) fail("assets/site.css", `${gradient} needs var(--mode-zero), or older Safari keeps the old mode's color`);
  }
}
// Card metrics: one dot per slide; no empty metric shells for studies without metrics.
for (const [rot] of home.matchAll(/<div class="metric-rotator"[\s\S]*?<\/div>\s*<\/div>/g)) {
  const slides = (rot.match(/data-metric-slide/g) || []).length, dots = (rot.match(/data-metric-dot/g) || []).length;
  if (slides < 2 || slides !== dots) fail("index.html", `metric rotator has ${slides} slides and ${dots} dots`);
}
for (const f of files) {
  const html = await readFile(join(DIST, f), "utf8");
  if (/<ul class="readouts"[^>]*><\/ul>/.test(html)) fail(f, "empty Impact at a glance list (study without metrics should omit it)");
  if (/<span class="readout">\s*<\/span>/.test(html)) fail(f, "empty readout value");
}
const llms = await readFile(join(DIST, "llms.txt"), "utf8");
{
  const { SITE } = await import("../content/site.mjs");
  for (const u of SITE.sameAs) if (!llms.includes(u)) fail("llms.txt", `is missing the profile ${u}`);
}
if (/Headline:\s*(undefined|null)?\s*(undefined|null)?\s*\./.test(llms)) fail("llms.txt", "blank Headline clause for a study without metrics");
if (/source-of-truth/.test(llms)) fail("llms.txt", "still references the retired source-of-truth study");
// Scanlines paint behind content (z-index < 0), never over text.
const after = css.match(/body::after\s*\{([^}]*)\}/)?.[1] || "";
const z = Number(after.match(/z-index:\s*(-?\d+)/)?.[1]);
if (!(z < 0)) fail("assets/site.css", `body::after (scanlines) must sit behind content (z-index < 0), found ${after ? z : "no rule"}`);
// Backdrop flicker (3.2.1): the grid must stay on its own fixed layer, body::before. Painted on the page
// itself with a fixed background, it repaints on every scroll frame and flickers during section jumps.
{
  const flicker = (m) => fail("assets/site.css", `${m} (this brings back the backdrop flicker on section jumps)`);
  // Comments go first: the one above body::before names the old declaration.
  const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{};]+)\{([^{}]*)\}/g)].map(([, sel, body]) => ({ sels: sel.split(",").map((x) => x.trim()), body }));
  if (rules.some((r) => /(?:^|[;\s])(?:background(?:-attachment)?|--page-backdrop)\s*:[^;]*\bfixed\b/.test(r.body))) flicker("no background may be fixed (background-attachment: fixed, or fixed in the shorthand)");
  if (rules.some((r) => r.sels.some((x) => /^(html|body|:root)(?![\w-])(?!.*(::|\s))/.test(x)) && /(?:^|[;\s])background(?:-image)?\s*:[^;]*var\(--page-backdrop\)/.test(r.body))) flicker("the page itself must not paint --page-backdrop; body::before does");
  const layer = rules.filter((r) => r.sels.includes("body::before")).map((r) => r.body).join(";");
  const values = (prop) => [...layer.matchAll(new RegExp(`(?:^|[;\\s])${prop}\\s*:\\s*([^;]+)`, "g"))].map((m) => m[1].trim());
  const every = (list, test) => list.length > 0 && list.every(test);
  if (!every(values("position"), (v) => v === "fixed")) flicker("body::before must be position: fixed");
  if (!every(values("z-index"), (v) => Number(v) < 0)) flicker("body::before must have a negative z-index");
  if (!every(values("background"), (v) => v.includes("var(--page-backdrop)"))) flicker("body::before must paint --page-backdrop");
}
// Changelog: every entry's type maps to a known badge (no neutral fallback), and the legend lists
// all four types, Feature included.
const cl = await readFile(join(DIST, "changelog/index.html"), "utf8");
if (/badge-neutral/.test(cl)) fail("changelog/index.html", "an entry has an unknown type (neutral badge)");
const legend = cl.match(/<dl class="cl-legend"[\s\S]*?<\/dl>/)?.[0] || "";
for (const label of ["Release", "Feature", "Improvement", "Fix"]) if (!new RegExp(`</span>${label}</span></dt><dd>[^<]+</dd>`).test(legend)) fail("changelog/index.html", `tag legend is missing the ${label} tag or its meaning`);
// Command palette: a real, labelled close button in its title bar; rows can't force sideways
// scrolling; phones get a near-full-height palette.
if (!/<dialog class="palette[^"]*"[\s\S]*?<button type="button" class="window-close[^"]*" data-close-palette aria-label="Close command palette"/.test(home)) fail("index.html", "command palette is missing its labelled close button");
if (!/\[data-close-palette\]/.test(js)) fail("assets/site.js", "close button isn't wired to close the palette");
if (!/\.palette-list \{[^}]*overflow-x: hidden/.test(css) || !/\.palette-list li \{[^}]*grid-template-columns: minmax\(0, 1fr\)/.test(css)) fail("assets/site.css", "palette rows must wrap/truncate (no horizontal scroll)");
if (!/@media \(max-width: 600px\)\s*\{[^@]*\.palette \{[^}]*height: (8\d|9\d)dvh/.test(css)) fail("assets/site.css", "palette must fill most of the viewport height on phones");
// The palette stays on screen wherever the page is scrolled. It is also a .window (position: relative), which
// overrides the browser's fixed position for a modal dialog, so .palette must set fixed, after .window.
{
  const at = css.search(/\.palette \{[^}]*position:\s*fixed/), windowAt = css.search(/\.window \{[^}]*position:/);
  if (at < 0 || at < windowAt || /\.palette(?:\[open\])? \{[^}]*position:\s*(?!fixed)[a-z]/.test(css)) fail("assets/site.css", ".palette must be position: fixed, after .window, or opening it scrolls the page to the top and cuts it off on phones");
}
// Palette, phones: bottom-sheet look with no keyboard instructions, and no on-screen keyboard on open.
const pal = home.match(/<dialog class="palette[\s\S]*?<\/dialog>/)?.[0] || "";
if (!/class="palette-hint[^"]*">[\s\S]*?<span class="when-desk">[^<]*esc[^<]*<\/span><span class="when-touch">Tap an item to open<\/span>/.test(pal)) fail("index.html", "palette hint must swap keyboard keys for a touch hint on phones");
if (!/@media \(max-width: 600px\)\s*\{[^@]*\.palette \.when-desk \{ display: none; \}/.test(css)) fail("assets/site.css", "keyboard-only palette text must be hidden on phones");
if (!/\.palette-btn kbd \{ display: none; \}/.test(css)) fail("assets/site.css", "⌘K hint on the Run button must hide on phones");
if (!/if \(touch\(\)\)[^;]*\.focus\([^)]*\); else input\.focus\(\)/.test(js)) fail("assets/site.js", "palette must not focus the search field (keyboard) on touch screens");
if (!/<ul id="palette-list"[^>]*tabindex="-1"/.test(pal)) fail("index.html", "palette list must be focusable so touch opens can park focus there");
if (!/cmd-group[\s\S]*cmd-go/.test(js) || !/\.cmd-group \{ display: block;/.test(css)) fail("assets/site.*", "phone palette rows need their group eyebrow and chevron");
// Palette, desktop: hover moves the one highlight; rows use the pointing-hand cursor.
if (!/addEventListener\("mousemove"[^\n]*select\(i\)/.test(js)) fail("assets/site.js", "hovering a palette row must highlight it");
if (!/\.palette-list li \{[^}]*cursor: pointer/.test(css)) fail("assets/site.css", "palette rows must use the pointer cursor");
// Palette: every page has a command, and every command opens a page that exists. The command list is run
// here with a stand-in for location, so a new page that nobody adds to the palette fails.
{
  const { runInNewContext } = await import("node:vm");
  const code = js.match(/const href = \(id\)[\s\S]*?const commands = \[[\s\S]*?\n  \];/)?.[0];
  if (!code) fail("assets/site.js", "can't find the palette's command list");
  else {
    const workIndex = home.match(/<script[^>]*id="work-index"[^>]*>([\s\S]*?)<\/script>/)?.[1];
    const location = {}, opened = new Set(), chosen = [], modes = [];
    const { styles, styleMeta } = JSON.parse(await readFile(new URL("../design-system/tokens.json", import.meta.url), "utf8")).$extensions["com.jessysiete"];
    const styleList = styles.map((id) => ({ id, label: styleMeta[id].label }));
    const commands = runInNewContext(`${code}\ncommands`, { bundle: false, location, $: () => ({ textContent: workIndex }), STYLES: styleList, setStyle: (id) => chosen.push(id), setMode: (mode) => modes.push(mode), copyAndTrack() {} });
    for (const c of commands) { delete location.href; c.run(); if (location.href) opened.add(location.href); }
    if (chosen.join() !== styles.join()) fail("assets/site.js", `the command palette needs one command per style, found ${chosen.join(", ") || "none"}`);
    // Visitors who say "theme" find every style and mode, though the palette never shows that word (JS7-1238).
    chosen.length = modes.length = 0;
    for (const c of filterCommands(commands, "theme")) c.run();
    if (chosen.join() !== styles.join() || modes.join() !== "dark,light") fail("assets/site.js", `typing "theme" in the command palette must find every style and mode, found ${[...chosen, ...modes].join(", ") || "none"}`);
    for (const c of commands) if (/^(Style|Mode)$/.test(c.group) && /theme/i.test(`${c.group} ${c.label} ${c.hint}`)) fail("assets/site.js", `the command palette must not show the word "theme": ${c.label}`);
    const pages = files.filter((f) => /(^|[\\/])index\.html$/.test(f)).map((f) => `/${f.replace(/\\/g, "/").replace(/index\.html$/, "")}`);
    for (const page of pages) if (!opened.has(page)) fail("assets/site.js", `the command palette has no entry for ${page}`);
    for (const page of opened) if (!pages.includes(page)) fail("assets/site.js", `a command palette entry opens a missing page: ${page}`);
  }
}
// Changelog legend: badge + meaning pairs share one grid so both columns line up.
if (!/\.cl-legend > div \{ display: contents; \}/.test(css)) fail("assets/site.css", "legend pairs must sit on the shared grid");
// Related work + pager: each study page shows its `related:` studies in order (full titles) and
// labels prev/next with `short:` (falling back to the title).
{
  const { frontmatter } = await import("../src/frontmatter.mjs");
  const dir = fileURLToPath(new URL("../content/case-studies", import.meta.url));
  const recs = (await Promise.all((await readdir(dir)).filter((x) => x.endsWith(".md")).map(async (x) => frontmatter(await readFile(join(dir, x), "utf8")).data))).sort((a, b) => a.order - b.order);
  const decode = (t) => t.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  for (const [i, r] of recs.entries()) {
    const f = `work/${r.slug}/index.html`;
    const page = await readFile(join(DIST, f), "utf8");
    const rel = page.match(/<section class="cs-section related"[\s\S]*?<\/section>/)?.[0] || "";
    const shown = [...rel.matchAll(/href="\/work\/([^/]+)\/"/g)].map((m) => m[1]);
    if (JSON.stringify(shown) !== JSON.stringify(r.related || [])) fail(f, `Related work shows [${shown}] but related: is [${r.related || []}]`);
    if ((r.related || []).length && !/<h2 id="[^"]+-related-h"[^>]*>Related work<\/h2>/.test(rel)) fail(f, "Related work section is missing its heading");
    const pager = page.match(/<nav class="pager"[\s\S]*?<\/nav>/)?.[0] || "";
    const labels = [...pager.matchAll(/<span>([^<]+)<\/span><\/a>/g)].map((m) => decode(m[1]));
    const prev = recs[(i - 1 + recs.length) % recs.length], next = recs[(i + 1) % recs.length];
    const want = [prev.short || prev.title, next.short || next.title];
    if (JSON.stringify(labels) !== JSON.stringify(want)) fail(f, `pager labels ${JSON.stringify(labels)}, want ${JSON.stringify(want)}`);
  }
}
// External links in study text: a link to another site carries the external-link markup (page-integrity
// checks its parts), and a link within this site doesn't. The footer sits outside <main>.
{
  const { SITE } = await import("../content/site.mjs");
  const origin = new URL(SITE.url).origin;
  for (const f of files) {
    const main = (await readFile(join(DIST, f), "utf8")).match(/<main[\s\S]*<\/main>/)?.[0] || "";
    if (!main) fail(f, "no <main> to check for external links");
    for (const [a, href] of main.matchAll(/<a\s[^>]*href="([^"]*)"[^>]*>/g)) {
      const marked = /class="[^"]*\bexternal-link(?![\w-])/.test(a), away = new URL(href, SITE.url).origin !== origin && /^https?:/i.test(href);
      if (marked && !away) fail(f, `link within this site is marked as external: ${href}`);
      if (away && !marked && f.startsWith("work")) fail(f, `external link without the external-link markup: ${href}`);
    }
  }
}
// Study rail: only the TOC is sticky; the context window scrolls with the page (it can be taller
// than the viewport, which hid its bottom and the TOC). No nested scroll region in the rail.
const asideRule = css.match(/\.study-aside \{([^}]*)\}/)?.[1] || "";
if (/position:\s*sticky/.test(asideRule)) fail("assets/site.css", ".study-aside must not be sticky (the context window would be clipped on desktop)");
if (/overflow(-y)?:\s*(auto|scroll)/.test(asideRule)) fail("assets/site.css", ".study-aside must not be a nested scroll region");
if (!/\.study-aside \.toc \{[^}]*position:\s*sticky/.test(css)) fail("assets/site.css", "the study TOC (.study-aside .toc) must be sticky on desktop");
if (!/@media \(max-width: 1000px\)\s*\{[^@]*\.study-aside \.toc \{ display: none; \}/.test(css)) fail("assets/site.css", "the study TOC in the rail must be hidden on single-column (≤1000px) layouts, where the row under the breadcrumb has its links");
if (!/@media \(min-height: 24rem\) \{ \.side-fold \{ position: sticky;/.test(css)) fail("assets/site.css", "the page menu's row (.side-fold) must stay in place while the page scrolls");
for (const f of files.filter((x) => /^work\/.+index\.html$/.test(x))) {
  const lists = [...(await readFile(join(DIST, f), "utf8")).matchAll(/<ol class="toc-list"[\s\S]*?<\/ol>/g)].map((m) => m[0]);
  if (lists.length !== 2 || lists[0] !== lists[1]) fail(f, "needs the same list of sections in the row under the breadcrumb and in the rail");
}
// Mobile: hero CTAs stack full-width.
if (!/@media \(max-width: 600px\)\s*\{\s*\.hero \.cta-row \{ flex-direction: column; \}\s*\.hero \.cta-row > \.btn \{ width: 100%; \}/.test(css)) fail("assets/site.css", "hero CTAs must stack full-width under 600px");

// GA4 and consent: every page carries one loader. It loads the tag only on the live site, and only for
// a visitor who accepted, or who is outside the consent regions and hasn't rejected. The loader is run
// here against fake hosts, time zones and stored choices, so a broken guard fails even if the text looks right.
{
  const { runInNewContext } = await import("node:vm");
  const { SITE } = await import("../content/site.mjs");
  const GA_ID = "G-26TQ409RVG";
  const live = new URL(SITE.url).hostname;
  const run = (code, hostname, { zone = "America/New_York", choice = null, cookies = "" } = {}) => {
    const added = [], cleared = [], store = new Map(choice ? [["js7-consent", choice]] : []);
    const document = { createElement: () => ({}), head: { append: (s) => added.push(s) }, addEventListener() {}, get cookie() { return cookies; }, set cookie(v) { cleared.push(v); } };
    const ctx = {
      location: { hostname }, document, addEventListener() {}, dispatchEvent() {}, Event: class {},
      Intl: { DateTimeFormat: () => ({ resolvedOptions: () => ({ timeZone: zone }) }) },
      localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
    };
    ctx.window = ctx;
    runInNewContext(code, ctx);
    // JSON round trip: objects from the other context don't share this one's prototypes.
    const calls = () => JSON.parse(JSON.stringify(ctx.dataLayer.map((a) => [...a])));
    return { added, cleared, store, calls, consent: ctx.analyticsConsent, stub: typeof ctx.gtag === "function", disabled: () => ctx[`ga-disable-${GA_ID}`] };
  };
  const tagSrc = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  for (const f of files) {
    const html = await readFile(join(DIST, f), "utf8");
    if (/gtm\.js/.test(html)) fail(f, "loads gtm.js; GA4 must use the documented gtag/js snippet");
    if (/<script[^>]*src="[^"]*googletagmanager/.test(html)) fail(f, "loads the GA4 tag without the host and consent checks");
    // Tags become spaces so the footer badge ("<b>NO</b><span>TRACKERS</span>") is caught too.
    if (/no\s+trackers/i.test(html.replace(/<[^>]+>/g, " "))) fail(f, 'says "no trackers" but loads Google Analytics');
    const loader = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).filter((c) => c.includes("googletagmanager"));
    if (loader.length !== 1) { fail(f, `expected one GA4 loader, found ${loader.length}`); continue; }
    if (html.indexOf(loader[0]) > html.indexOf("</head>")) fail(f, "the GA4 loader must sit in <head>");
    const defaults = (calls) => calls.filter((c) => c[0] === "consent" && c[1] === "default").map((c) => c[2]);
    for (const host of [live, `www.${live}`]) {
      for (const [who, opts, on] of [
        ["a US visitor", {}, true],
        ["a US visitor who rejected", { choice: "denied" }, false],
        ["an EU visitor who hasn't chosen", { zone: "Europe/Paris" }, false],
        ["an EU visitor who accepted", { zone: "Europe/Paris", choice: "granted" }, true],
        ["an EU visitor who rejected", { zone: "Europe/Paris", choice: "denied" }, false],
        ["a visitor with no time zone", { zone: undefined }, false],
        ["a visitor with a corrupt stored choice", { zone: "Europe/London", choice: "yes" }, false],
      ]) {
        const r = run(loader[0], host, "zone" in opts && opts.zone === undefined ? { zone: "" } : opts);
        const calls = r.calls(), names = calls.map((c) => c[0]);
        if (r.added.length !== (on ? 1 : 0)) fail(f, `GA4 tag must ${on ? "load once" : "not load"} for ${who} on ${host}`);
        if (r.consent.granted !== on || r.disabled() !== !on) fail(f, `analytics must be ${on ? "on" : "off"} for ${who} on ${host}`);
        const d = defaults(calls);
        if (d.length !== 2 || calls[0][1] !== "default" || calls[1][1] !== "default") fail(f, "the two consent defaults must come before everything else");
        else {
          if (d[0].analytics_storage !== "denied" || !["FR", "NO", "GB", "CH"].every((c) => d[0].region?.includes(c))) fail(f, "analytics_storage must default to denied in the EEA, the UK and Switzerland");
          if (d[1].analytics_storage !== "granted" || d[1].region) fail(f, "analytics_storage must default to granted elsewhere");
          for (const x of d) for (const k of ["ad_storage", "ad_user_data", "ad_personalization"]) if (x[k] !== "denied") fail(f, `${k} must default to denied everywhere`);
        }
        if (on) {
          if (r.added[0]?.src !== tagSrc || !r.added[0]?.async) fail(f, `GA4 loader must add one async gtag/js script on ${host}`);
          if (names.slice(-2).join() !== "js,config" || calls.at(-1)[1] !== GA_ID) fail(f, `GA4 loader must call gtag js, then config ${GA_ID}, after the consent calls`);
        } else if (names.includes("js") || names.includes("config")) fail(f, `GA4 must not be configured for ${who}`);
      }
      // Accept loads the tag once; a later Reject switches it off, is stored, and clears GA's cookies.
      const r = run(loader[0], host, { zone: "Europe/Paris", cookies: "_ga=1; _ga_26TQ409RVG=2; other=3" });
      r.consent.set("granted"); r.consent.set("denied"); r.consent.set("granted");
      if (r.added.length !== 1 || r.store.get("js7-consent") !== "granted" || r.disabled()) fail(f, "accepting must load the tag once and store the choice");
      r.cleared.length = 0;
      r.consent.set("denied");
      if (!r.disabled() || r.store.get("js7-consent") !== "denied" || r.calls().at(-1)[2].analytics_storage !== "denied") fail(f, "rejecting after accepting must switch analytics off and store the choice");
      if (!r.cleared.some((c) => c.startsWith("_ga=;")) || !r.cleared.some((c) => c.startsWith("_ga_26TQ409RVG=;")) || r.cleared.some((c) => c.startsWith("other"))) fail(f, "rejecting must clear Google Analytics cookies, and only those");
    }
    for (const host of ["localhost", "127.0.0.1", "", "jessysiete-js7.herokuapp.com", `${live}.example.com`]) {
      const { added, calls, stub, consent } = run(loader[0], host);
      consent.set("granted");
      if (added.length || calls().some((c) => c[0] !== "consent")) fail(f, `GA4 loader must load nothing on "${host}"`);
      if (!stub) fail(f, `gtag() must exist on "${host}" so event calls are safe`);
    }
    // Banner: hidden until site.js decides, both choices present and styled the same, reachable from the footer.
    const banner = html.match(/<section class="consent[^"]*" id="consent"[^>]*>[\s\S]*?<\/section>/)?.[0] || "";
    if (!/^<section[^>]*\shidden>/.test(banner)) fail(f, "the consent banner is missing, or isn't hidden by default");
    const cls = (v) => banner.match(new RegExp(`<button type="button" class="([^"]+)" data-consent="${v}">`))?.[1];
    if (!cls("granted") || cls("granted") !== cls("denied")) fail(f, "the consent banner needs Accept and Reject buttons with the same style");
    if (!/data-consent-close aria-label="[^"]+"/.test(banner)) fail(f, "the consent banner needs a labelled close button");
    const foot = html.match(/<footer class="statusbar"[\s\S]*?<\/footer>/)?.[0] || "";
    if (!/<a href="\/privacy\/">/.test(foot) || !/data-consent-open/.test(foot)) fail(f, "the footer needs the Privacy link and the Cookie settings button");
  }
  // The banner wears the opposite mode so it stands out from the page's own windows.
  for (const [page, own] of [["dark", "light"], ["light", "dark"]]) if (!css.includes(`[data-color-mode="${page}"] .consent { color-scheme: ${own}; }`)) fail("assets/site.css", `the consent banner must use the ${own} palette in ${page} mode`);
  // /privacy/ gives the privacy contact, and that address appears nowhere else.
  const privacy = await readFile(join(DIST, "privacy/index.html"), "utf8");
  if (!privacy.includes(`href="mailto:${SITE.privacyEmail}"`)) fail("privacy/index.html", `must give ${SITE.privacyEmail} as the contact`);
  if (!/expires after 2 months/.test(privacy) || !/Summary reports[^.]*kept longer/.test(privacy)) fail("privacy/index.html", "must state the 2-month retention and that summary reports are kept longer");
  for (const f of files) if (f !== join("privacy", "index.html") && (await readFile(join(DIST, f), "utf8")).includes(SITE.privacyEmail)) fail(f, `${SITE.privacyEmail} belongs on /privacy/ only`);
  if (!(await readFile(join(DIST, "sitemap.xml"), "utf8")).includes(`${SITE.url}/privacy/<`)) fail("sitemap.xml", "is missing /privacy/");
}

// "Copy email" is the main contact action, and a button, so GA4 can't see it without an event.
// Every email copy button must say which event to send and where it sits on the page.
{
  const { SITE } = await import("../content/site.mjs");
  const locations = [];
  for (const f of files) {
    const html = await readFile(join(DIST, f), "utf8");
    for (const [tag] of html.matchAll(/<button[^>]*\sdata-copy="[^"]*"[^>]*>/g)) {
      if (!tag.includes(`data-copy="${SITE.email}"`)) continue;
      const location = tag.match(/data-track-location="([^"]+)"/)?.[1];
      if (!/data-track="copy_email"/.test(tag) || !location) fail(f, `email copy button must carry data-track="copy_email" and a data-track-location: ${tag}`);
      else if (f === "index.html") locations.push(location);
    }
  }
  if (locations.join() !== "hero,contact") fail("index.html", `expected tracked "Copy email" buttons in hero and contact, found [${locations}]`);
  if (!/label: "Copy email address"[^\n]*"copy_email", "palette"/.test(js)) fail("assets/site.js", 'palette "Copy email address" must send copy_email with location "palette"');
}

console.log(errors ? `check: ${errors} problem(s) in ${files.length} pages` : `check: ${files.length} pages ok`);
process.exit(errors ? 1 : 0);
