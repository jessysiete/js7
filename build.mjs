#!/usr/bin/env node
// build.mjs — zero-dependency static site generator for the JS7 portfolio.
//
//   content/*.md + content/site.mjs + design-system/tokens.json
//        │
//        ├─► design-system/tokens.css          (generated, committed)
//        ├─► dist/                             (production: one HTML file per URL,
//        │     index.html, work/<slug>/index.html (+ index.md), system/, 404.html,
//        │     sitemap.xml, robots.txt, llms.txt, llms-full.txt, humans.txt, …)
//        └─► artifact/index.html               (single-file sandbox: every view
//                                               inlined, routed on #hash)
//
// Every page is complete HTML at build time: crawlers, ATS parsers and AI
// agents never need to run JavaScript to read it.

import { readFile, writeFile, mkdir, readdir, rm, cp, stat } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { studyMetrics } from "./src/study-metrics.mjs";
import { frontmatter } from "./src/frontmatter.mjs";
import { studyProblems, collectionProblems } from "./src/study-schema.mjs";
import { highlight, functionNames } from "./src/highlight.mjs";
import { FLOORS } from "./src/contrast-math.mjs";
import { esc, inlineMarkdown } from "./src/inline-markdown.mjs";
import { SITE as SITE_BASE, SKILLS, LENSES, AGENTS, BUILT_IN_PUBLIC } from "./content/site.mjs";
import { CHANGELOG } from "./content/changelog.mjs";
import { HISTORY } from "./content/history.mjs";
import { AGENT_GUIDE, SNIPPETS, BROKEN_STUDIES } from "./content/system.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const SITE = { ...SITE_BASE, url: (process.env.SITE_URL || SITE_BASE.url).replace(/\/$/, "") };
const p = (...s) => join(ROOT, ...s);
// Pin to the author's timezone so CI (which runs in UTC) doesn't report a day ahead.
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

/* ───────────────────────────── utilities ───────────────────────────── */

const slugify = (s) => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c");

const inline = (text, ctx) => inlineMarkdown(text, ctx, SITE.url);

/** Block Markdown: h2/h3, p, ul/ol, blockquote, GFM tables, fenced code, ::diagram shortcodes. */
function markdown(src, ctx) {
  const L = src.replace(/\r/g, "").split("\n");
  const out = [];
  for (let i = 0; i < L.length; ) {
    const line = L[i];
    if (!line.trim()) { i++; continue; }
    let m;
    if ((m = line.match(/^```(\w*)/))) {
      const lang = m[1] || "text"; const buf = [];
      for (i++; i < L.length && !L[i].startsWith("```"); i++) buf.push(L[i]);
      i++;
      out.push(`<div class="code"><div class="code-bar"><span>${esc(lang)}</span><button type="button" class="btn btn-ghost btn-sm" data-copy-code>Copy</button></div><pre tabindex="0"><code class="language-${esc(lang)}">${esc(buf.join("\n"))}</code></pre></div>`);
      continue;
    }
    if ((m = line.match(/^::diagram\s+([\w-]+)/))) { out.push(ctx.diagram(m[1])); i++; continue; }
    if ((m = line.match(/^(#{2,4})\s+(.*)$/))) {
      const lvl = m[1].length; const id = `${ctx.prefix}${slugify(m[2])}`;
      out.push(`<h${lvl} id="${id}">${inline(m[2], ctx)}</h${lvl}>`); i++; continue;
    }
    if (line.startsWith("|")) {
      const rows = [];
      for (; i < L.length && L[i].startsWith("|"); i++) rows.push(L[i]);
      const cells = (r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const head = cells(rows[0]); const body = rows.slice(2).map(cells);
      out.push(`<div class="scroll table-wrap"><table class="stack"><thead><tr>${head.map((h) => `<th scope="col">${inline(h, ctx)}</th>`).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c, j) => `<td data-l="${esc(head[j] || "")}">${inline(c, ctx)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    if (/^(- |\d+\. )/.test(line)) {
      const ordered = /^\d/.test(line); const items = [];
      for (; i < L.length && /^(- |\d+\. )/.test(L[i]); i++) items.push(L[i].replace(/^(- |\d+\. )/, ""));
      const tag = ordered ? "ol" : "ul";
      out.push(`<${tag}>${items.map((t) => `<li>${inline(t, ctx)}</li>`).join("")}</${tag}>`);
      continue;
    }
    if (line.startsWith("> ")) {
      const buf = [];
      for (; i < L.length && L[i].startsWith(">"); i++) buf.push(L[i].replace(/^>\s?/, ""));
      out.push(`<blockquote><p>${inline(buf.join(" "), ctx)}</p></blockquote>`);
      continue;
    }
    const buf = [];
    for (; i < L.length && L[i].trim() && !/^(```|::|#{2,4}\s|\||- |\d+\. |> )/.test(L[i]); i++) buf.push(L[i]);
    out.push(`<p>${inline(buf.join(" "), ctx)}</p>`);
  }
  return out.join("\n");
}

/** Split a study body into its ## sections. */
function sections(body) {
  const out = [];
  let fenced = false;
  for (const line of body.split("\n")) {
    if (line.startsWith("```")) fenced = !fenced;
    if (!fenced && line.startsWith("## ")) { const title = line.slice(3).trim(); out.push({ title, id: slugify(title), lines: [] }); }
    else out.at(-1)?.lines.push(line);
  }
  return out.map(({ lines, ...s }) => ({ ...s, body: lines.join("\n").trim() }));
}

/* ───────────────────────────── tokens → CSS ───────────────────────────── */

async function buildTokens() {
  const t = JSON.parse(await readFile(p("design-system/tokens.json"), "utf8"));
  const dark = (tok) => tok.$extensions?.["com.jessysiete"]?.dark;
  const color = (k, tok) => `  --color-${k}: light-dark(${tok.$value}, ${dark(tok)});${tok.$description ? ` /* ${tok.$description} */` : ""}`;
  const font = (k, tok) => `  --font-${k}: ${tok.$value.map((f) => (/\s/.test(f) && !f.startsWith("-") ? `"${f}"` : f)).join(", ")};`;
  const plain = (prefix) => (k, tok) => `  --${prefix}${k}: ${tok.$value};${tok.$description ? ` /* ${tok.$description} */` : ""}`;
  const group = (style) => [
    ...Object.entries(t.color[style] || {}).map(([k, v]) => color(k, v)),
    ...Object.entries(t.font[style] || {}).map(([k, v]) => font(k, v)),
    ...Object.entries(t.shape[style] || {}).map(([k, v]) => plain("")(k, v)),
    ...Object.entries(t.behavior[style] || {}).filter(([k]) => !k.startsWith("$")).map(([k, v]) => plain("")(k, v)),
  ].join("\n");
  const bez = (v) => `cubic-bezier(${v.join(", ")})`;
  const motion = Object.entries(t.motion).map(([k, v]) => `  --${k}: ${Array.isArray(v.$value) ? bez(v.$value) : v.$value};`).join("\n");
  const meta = t.$extensions["com.jessysiete"];
  const css = ([base, ...rest]) => `/* ${meta.system} design tokens v${meta.version}
 * GENERATED by build.mjs from design-system/tokens.json — edit the JSON, not this file.
 * Axes: data-style="${[base, ...rest].join("|")}" (style, scopable to any subtree)
 *       data-color-mode="light|dark" (mode; absent = follow the OS). Colors use light-dark(),
 *       so one declaration carries both modes and resolves against color-scheme. */
@layer tokens {
:root, [data-style="${base}"] {
${group(base)}
}
${rest.map((r) => `[data-style="${r}"] {\n${group(r)}\n}`).join("\n")}
:root {
${Object.entries(t.space).filter(([k]) => !k.startsWith("$")).map(([k, v]) => `  --space-${k}: ${v.$value};`).join("\n")}
${Object.entries(t.type).map(([k, v]) => `  --text-${k}: ${v.$value};`).join("\n")}
${motion}
  color-scheme: light dark;
}
[data-color-mode="light"] { color-scheme: light; }
[data-color-mode="dark"] { color-scheme: dark; }
${[base, ...rest].filter((r) => meta.styleMeta[r].modes?.length === 1).map((r) => `[data-style="${r}"] { color-scheme: ${meta.styleMeta[r].modes[0]}; } /* one mode so far, whatever data-color-mode says */\n`).join("")}@media (prefers-reduced-motion: reduce) {
  :root { --duration-micro: 0ms; --duration-fast: 0ms; --duration-standard: 0ms; --duration-complex: 0ms; --duration-type: 0ms; }
}
}
`;
  // The repo's tokens.css carries every style; the site serves only the published ones.
  await writeFile(p("design-system/tokens.css"), css(meta.styles));
  return { css: css(publishedStyles(meta)), tokens: publishedTokens(t) };
}

/** The styles the site may serve. `published: false` in tokens.json keeps one in the repo's token files only. */
const publishedStyles = (meta) => meta.styles.filter((r) => meta.styleMeta[r].published !== false);
/** The token set without unpublished styles. */
const publishedTokens = (tokens) => {
  const t = structuredClone(tokens), meta = t.$extensions["com.jessysiete"], keep = publishedStyles(meta);
  for (const r of meta.styles.filter((x) => !keep.includes(x))) for (const group of [meta.styleMeta, t.color, t.font, t.shape, t.behavior]) delete group[r];
  meta.styles = keep;
  return t;
};

/* ───────────────────────────── content ───────────────────────────── */

/** The message that stops the build when a case study is incomplete. /system/source/ shows examples of it. */
const studyReport = (problems) => `Case-study frontmatter problems (see dev-resources/NEW-CASE-STUDY.md):\n  - ${problems.join("\n  - ")}`;

async function loadStudies() {
  const dir = p("content/case-studies");
  const files = (await readdir(dir)).filter((f) => f.endsWith(".md"));
  const studies = await Promise.all(files.map(async (f) => {
    const raw = await readFile(join(dir, f), "utf8");
    const { data, body } = frontmatter(raw);
    return { ...data, ...studyMetrics(data), raw, body, sections: sections(body) };
  }));
  // Fail fast with readable messages instead of "undefined" on the page or a stack trace.
  const lensIds = LENSES.map((l) => l.id).filter((id) => id !== "all");
  const problems = [...studies.flatMap((s, i) => studyProblems(s, { lensIds, file: files[i] })), ...collectionProblems(studies)];
  if (problems.length) throw new Error(studyReport(problems));
  return studies.sort((a, b) => a.order - b.order);
}

/* ───────────────────────────── diagrams ───────────────────────────── */

const flow = (items) => `<ol class="flow">${items.map((t) => `<li><span>${esc(t)}</span></li>`).join("")}</ol>`;
const STATUS = { built: ["success", "Built"], verifying: ["warning", "Being verified"], proposed: ["info", "Proposed"], finalizing: ["warning", "Being finalized"] };
const badge = (status) => { const [tone, label] = STATUS[status] || ["neutral", status]; return `<span class="badge badge-${tone}"><span class="dot" aria-hidden="true"></span>${esc(label)}</span>`; };

const DIAGRAMS = {
  "inbox-journey": () => `<figure class="diagram journey">
  <div class="lane lane-before"><p class="lane-label mono">before</p>${flow(["Email", "Manual interpretation", "Manual coordination", "Inconsistent priority", "Fragmented visibility"])}</div>
  <div class="lane lane-after"><p class="lane-label mono">after</p>${flow(["Structured intake", "Classification", "Priority and ownership", "Centralized visibility", "Delivery", "Measurement"])}</div>
  <figcaption>Intake journey before and after structured classification. Original diagram; no confidential data.</figcaption>
</figure>`,
  "delivery-pipeline": () => `<figure class="diagram pipeline">
  <div class="trunk">${flow(["Stakeholder intake", "Work classification", "Structured work records"])}</div>
  <div class="branches">
    <div class="branch"><p class="lane-label mono">deterministic</p>${flow(["Rules", "Engineering tickets · 56% auto-created", "Engineering delivery"])}</div>
    <div class="branch branch-ai"><p class="lane-label mono">ai-assisted</p><ol class="flow"><li><span>Agent synthesis from completed work</span></li><li class="gate"><span>Human approval gate</span></li><li><span>Release documentation</span></li></ol></div>
  </div>
  <figcaption>Conceptual delivery architecture: one structured record feeds a deterministic branch and an AI-assisted branch. Not a proprietary implementation diagram.</figcaption>
</figure>`,
  "agent-catalog": () => `<figure class="diagram agents">
  <div class="rail"><p class="lane-label mono">shared oversight model</p><ol class="flow"><li><span>Trigger</span></li><li><span>Inputs</span></li><li><span>Agent drafts</span></li><li class="gate"><span>Human approval</span></li><li><span>Action</span></li></ol></div>
  <ul class="agent-grid" role="list">${AGENTS.map((a) => `<li class="agent"><p class="agent-name">${esc(a.name)}</p><p class="agent-job">${esc(a.job)}</p>${badge(a.status)}</li>`).join("")}</ul>
  <figcaption>Agent catalog and oversight model. Status labels reflect implementation state; nothing marked proposed or being verified is presented as running. Original diagram.</figcaption>
</figure>`,
  "rollout-board": () => {
    const n = 13; const cells = [];
    for (let k = 1; k <= n; k++) {
      cells.push(`<li class="mkt" style="--h:${Math.round(100 - ((k - 1) * 70) / (n - 1))}%"><span class="bar"></span><span class="mkt-n mono">${k}</span></li>`);
      if (k < n) cells.push(`<li class="buffer" aria-hidden="true"><span class="bar"></span></li>`);
    }
    return `<figure class="diagram rollout">
  <div class="rollout-head mono"><span>largest revenue first</span><span>smallest last</span></div>
  <ol class="board" aria-label="~13 marketplaces deployed in descending revenue order, each followed by a stabilization buffer">${cells.join("")}</ol>
  <p class="legend"><span class="key key-mkt" aria-hidden="true"></span>marketplace deployment <span class="key key-buf" aria-hidden="true"></span>stabilization buffer</p>
  <div class="mvp"><p class="lane-label mono">mvp scope</p><ul role="list"><li>Competitor pricing intelligence</li><li>Copywriting assistant</li><li>Multi-image upload with automatic metadata</li><li>Warehouse-management integration</li></ul></div>
  <figcaption>Phased rollout plan. Order and buffers reflect the plan; bar heights show rank only, not revenue values. Original diagram.</figcaption>
</figure>`;
  },
};

/* ───────────────────────────── page parts ───────────────────────────── */

function linker(mode) {
  const routes = { home: "/", system: "/system/", design: "/system/design/", work: "/#work", about: "/#about" };
  return {
    mode,
    // The single-file build has one System view: the design system.
    page: (id) => (mode === "bundle" ? `#${{ home: "top", design: "system" }[id] || id}` : routes[id] || `/work/${id}/`),
    anchor: (pageId, frag) => (mode === "bundle" ? `#${frag}` : `${pageId === "home" ? "/" : routes[pageId] || `/work/${pageId}/`}#${frag}`),
  };
}

const chromeBar = (title, extra = "") => `<div class="chrome"><span class="chrome-title mono">${esc(title)}</span>${extra}<span class="chrome-glyphs" aria-hidden="true"></span></div>`;

// Breadcrumb trail as a sticky location bar: rendered as the first child of a page's article so its
// containing block spans the whole scroll and it stays pinned under the menu bar across every page.
const locationBar = (items, extra = "") => `<nav aria-label="Breadcrumb" class="crumbs locationbar mono"><div class="page"><ol role="list">${items}</ol>${extra}</div></nav>`;

/* ── shape accents: decoration only, so hidden from assistive technology. A style shows them through tokens ── */
const SHAPE_COUNT = 3; // circle, square, triangle: the order site.css numbers them in
const SHAPE_PATHS = ["M7 0A7 7 0 1 1 7 14A7 7 0 1 1 7 0Z", "M.5 .5H13.5V13.5H.5Z", "M14 0V14H0Z"];
/** Give each heading on a page the next shape. Dialog titles have none. */
const withShapes = (html) => { let n = 0; return html.replace(/<h2(?![^>]*chrome-title)([^>]*)>/g, (_, attrs) => `<h2${attrs} data-shape="${(n++ % SHAPE_COUNT) + 1}">`); };
/** One shape per section id, in heading order, so each matches its section's heading. */
const readProgress = (ids) => `<span class="read-progress" aria-hidden="true" data-read-progress hidden>${ids.map((id, i) => { const s = i % SHAPE_COUNT; return `<span data-shape="${s + 1}" data-reads="${id}">${["fill", "line"].map((c) => `<svg class="read-${c}" viewBox="0 0 14 14"><path d="${SHAPE_PATHS[s]}"/></svg>`).join("")}</span>`; }).join("")}</span>`;
const SHAPE_ART = {
  // the composition from the original portfolio
  home: ["0 0 285 138", `<path class="red" d="M0 138 75 48H210L285 138Z"/><path class="accent" d="M255 28V103H200Z"/><circle class="blue" cx="171" cy="35" r="33"/><rect class="panel" x="84" y="72" width="26" height="46"/>`],
  study: ["0 0 300 216", `<circle class="blue" cx="96" cy="84" r="74"/><path class="red" d="M60 216 120 120H240L300 216Z"/><path class="accent" d="M252 12V120H168Z"/><rect class="panel" x="26" y="142" width="44" height="72"/>`],
  about: ["0 0 480 170", `<path class="red" d="M0 48H204L144 170H60Z"/><circle class="blue" cx="232" cy="116" r="54"/><path class="accent" d="M432 26V170H300Z"/><rect class="panel" x="374" y="98" width="40" height="70"/>`],
};
const shapeArt = (name) => `<svg class="shape-art shape-art-${name}" viewBox="${SHAPE_ART[name][0]}" aria-hidden="true" focusable="false">${SHAPE_ART[name][1]}</svg>`;

/** The menu bar's one control for style and mode: a button showing the current pair, and the panel it opens. */
const lookControl = () => `<button type="button" class="btn btn-secondary btn-sm look-btn" data-look-toggle aria-expanded="false" aria-controls="look-panel"><span class="look-swatch" aria-hidden="true"><i></i><i></i><i></i></span><span class="look-short">Style</span><span class="look-now"><span class="sr">now </span><span data-look-now>${STYLES.labels[STYLES.list[0]]} · Dark</span></span></button>
    <div class="look-panel" id="look-panel" role="group" aria-label="Style and mode" hidden>
      <div role="group" aria-labelledby="look-style-label"><p class="look-label" id="look-style-label">Style</p><div class="look-styles">${STYLES.list.map((r, i) => `<button type="button" class="look-style" data-set-style="${r}" aria-pressed="${i === 0}"><span class="look-sample" data-style="${r}" aria-hidden="true"><span class="look-aa">Aa</span><span class="look-bars"><i></i><i></i></span></span><span class="look-name">${STYLES.labels[r]}</span></button>`).join("")}</div></div>
      <div role="group" aria-labelledby="look-mode-label"><p class="look-label" id="look-mode-label">Mode</p><div class="seg"><button type="button" class="seg-btn" data-set-mode="dark" aria-pressed="true">Dark</button><button type="button" class="seg-btn" data-set-mode="light" aria-pressed="false">Light</button></div></div>
    </div>`;

function header(L, current) {
  const item = (id, label, href) => `<li><a href="${href}" class="menu-link" data-section="${id}"${current === id ? ' aria-current="page"' : ""}>${label}</a></li>`;
  return `<a class="skip" href="#main">Skip to content</a>${L.mode === "site" ? `\n${consentBanner}` : ""}
<header class="menubar" id="top">
  <a class="wordmark" href="${L.page("home")}" aria-label="Jessica Mendez, home"><span class="wm-name">Jessica <span class="wm-at">[@]</span></span><span class="wm-domain mono">jessysiete.com</span></a>
  <nav aria-label="Primary"><ul class="menu" role="list">
    ${item("work", "Work", L.anchor("home", "work"))}
    ${item("skills", "Skills", L.anchor("home", "skills"))}
    ${item("about", "About", L.anchor("home", "about"))}
    ${item("system", "System", L.page("system"))}
  </ul></nav>
  <div class="menubar-tools">
    ${lookControl()}
    <button type="button" class="btn btn-secondary btn-sm palette-btn" data-open-palette aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K"><span aria-hidden="true">&gt;_</span> Run<kbd>⌘K</kbd></button>
  </div>
</header>`;
}

function footer(L, path) {
  return `<footer class="statusbar" role="contentinfo">
  <div class="status-line mono">
    <span class="status-ok">● ready</span>
    <span>path: <output data-status-path>${esc(path)}</output></span>
    <span>style: <button type="button" class="linklike" data-cycle-style><output data-status-style>${STYLES.list[0]}</output></button></span>
    <span>mode: <button type="button" class="linklike" data-cycle-mode><output data-status-mode>dark</output></button></span>
    <span>${L.mode === "site" ? `<a href="/changelog/">v${SITE.version}</a>` : `v${SITE.version}`} · updated <time datetime="${today}">${today}</time></span>
  </div>
  <div class="footer-grid">
    <p class="footer-note">Jessica Mendez · Technical product manager. Built in public with the method the case studies describe. Static HTML, ${L.mode === "site" ? "Google Analytics only, " : ""}no runtime dependencies.</p>
    <ul class="footer-links mono" role="list">
      <li><a href="mailto:${SITE.email}">${SITE.email}</a></li>
      <li><a href="${SITE.sameAs[0]}" rel="me noopener">github.com/${SITE.handle}</a></li>
      <li><a href="${SITE.sameAs[1]}" rel="me noopener">linkedin.com/in/${SITE.handle}</a></li>
      ${L.mode === "site" ? `<li><a href="/llms.txt">llms.txt</a></li><li><a href="/sitemap.xml">sitemap.xml</a></li><li><a href="/privacy/">Privacy</a> · <button type="button" class="linklike" data-consent-open>Cookie settings</button></li>` : `<li><a href="${L.page("system")}">design system</a></li>`}
    </ul>
    <ul class="b88" role="list" aria-label="Site badges">
      <li class="b88-i"><b>BUILT IN</b><span>PUBLIC</span></li>
      <li class="b88-i"><b>NO</b><span>ADS</span></li>
      <li class="b88-i"><b>LLMS</b><span>.TXT</span></li>
      <li class="b88-i"><b>0 DEPS</b><span>STATIC</span></li>
    </ul>
  </div>
</footer>`;
}

const palette = `<dialog class="palette window" id="palette" aria-labelledby="palette-title">
  <div class="chrome palette-head"><span class="chrome-title mono"><span class="prompt" aria-hidden="true">&gt;_</span> <span class="when-desk">run — command palette</span><span class="when-touch">Go somewhere</span></span><button type="button" class="window-close mono" data-close-palette aria-label="Close command palette"><span class="when-desk" aria-hidden="true">[x]</span><span class="when-touch" aria-hidden="true">✕</span></button></div>
  <form method="dialog" class="palette-body" role="search">
    <label id="palette-title" for="palette-q" class="prompt mono"><span aria-hidden="true">$</span> <span class="sr">Command</span></label>
    <input id="palette-q" name="q" type="text" autocomplete="off" spellcheck="false" placeholder="Search pages and projects…" role="combobox" aria-expanded="true" aria-controls="palette-list" aria-autocomplete="list">
  </form>
  <ul id="palette-list" class="palette-list" role="listbox" tabindex="-1" aria-label="Commands"></ul>
  <p class="palette-hint mono"><span class="when-desk">↑↓ to move · enter to run · esc to close</span><span class="when-touch">Tap an item to open</span></p>
</dialog>
<div class="toasts" aria-live="polite" aria-atomic="true"></div>`;

// Generated per build from the study records (set in main). The command palette
// reads this to build its per-study "open …" commands, so it no longer depends
// on the archived proc-table and now works on every page, not just home.
let workIndexJson = "[]";
const workIndexIsland = (studies) => JSON.stringify(studies.map((s) => ({ slug: s.slug, title: s.title })));

/* ───────────────────────────── JSON-LD ───────────────────────────── */

const PERSON_ID = `${SITE.url}/#person`;
const ldPerson = () => ({
  "@type": "Person", "@id": PERSON_ID, name: SITE.name, url: `${SITE.url}/`, email: `mailto:${SITE.email}`,
  jobTitle: SITE.jobTitle, description: SITE.description, sameAs: SITE.sameAs, knowsAbout: SITE.knowsAbout,
  seeks: { "@type": "Demand", name: SITE.seekingRoles.join(", ") },
});
const ldWebsite = () => ({ "@type": "WebSite", "@id": `${SITE.url}/#website`, url: `${SITE.url}/`, name: "jessysiete.com", inLanguage: SITE.lang, author: { "@id": PERSON_ID }, publisher: { "@id": PERSON_ID } });
const crumbs = (items) => ({ "@type": "BreadcrumbList", itemListElement: items.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE.url}${url}` })) });
const graph = (...nodes) => `<script type="application/ld+json">${json({ "@context": "https://schema.org", "@graph": nodes })}</script>`;

/* ───────────────────────────── pages ───────────────────────────── */

function homeView(L, studies) {
  // Archived 2026-12-07, hidden from the home page (markup + helpers in archive/,
  // see archive/README.md): the ~/work — top terminal window (proc-table) →
  // archive/components/hero-window.mjs; the "Outcomes, stated plainly" band →
  // archive/components/outcomes-section.mjs (its disclosure note was moved to the
  // foot of Selected work below). The window's role-lens filter now sits above
  // the work grid; its layer meters moved into the Approach section.
  // Archived 2026-12-10: the "Product. Systems. Intelligence." Layers band
  // (id="approach", with the layer meters) → archive/components/layers-section.mjs.
  // The Skills & technical stack band (id="skills") replaced it in the same slot.
  const lensBtns = LENSES.map((l, i) => `<button type="button" class="chip" data-lens="${l.id}" aria-pressed="${i === 0}">${esc(l.label)}</button>`).join("");
  const metricInner = (m, label) => `<span class="readout">${esc(m)}</span><span>${esc(label)}</span>`;
  // Card headline metrics (s.headlines, see studyMetrics): none → omitted, one → static,
  // two or more → auto-rotating (pause on hover/focus, one dot per metric). See src/site.js.
  const metricBlock = (s) => s.headlines.length === 0 ? ""
    : s.headlines.length === 1 ? `<p class="card-metric">${metricInner(s.headlines[0].value, s.headlines[0].label)}</p>`
    : `<div class="metric-rotator" data-rotate>
          ${s.headlines.map((m, i) => `<p class="card-metric" data-metric-slide${i ? ' aria-hidden="true"' : ""}>${metricInner(m.value, m.label)}</p>`).join("\n          ")}
          <div class="metric-dots" role="group" aria-label="Choose which outcome to show">
            ${s.headlines.map((m, i) => `<button type="button" class="metric-dot" data-metric-dot aria-pressed="${i === 0}"><span class="sr">Outcome ${i + 1}: ${esc(m.value)} ${esc(m.label)}</span></button>`).join("\n            ")}
          </div>
        </div>`;
  const cards = studies.map((s) => `<li class="work-item" data-lenses="${s.lenses.join(" ")}">
    <article class="window work-card" data-accent="work">
      ${chromeBar(`~/work/${s.slug}`)}
      <div class="window-body">
        <p class="card-meta">${esc(s.type)}${s.status ? ` ${badge(s.status)}` : ""}</p>
        <h3 class="card-title"><a href="${L.page(s.slug)}" class="stretch">${esc(s.title)}</a></h3>
        ${metricBlock(s)}
        <p class="card-lede">${esc(s.description)}</p>
        <ul class="tags" role="list">${s.tags.slice(0, 4).map((t) => `<li class="tag">${esc(t)}</li>`).join("")}</ul>
      </div>
    </article>
  </li>`).join("");
  const B = BUILT_IN_PUBLIC;

  return `<section class="hero band" aria-labelledby="hero-title">
  <div class="hero-head page">
    <div>${shapeArt("home")}<h1 id="hero-title" class="display">Jessica Mendez</h1></div>
    <div class="hero-side">
      <p class="role mono"><span class="prompt-glyph" aria-hidden="true">›</span> ${esc(SITE.jobTitle)} · ${esc(SITE.focus)}</p>
      <p class="lead">${esc(SITE.headline)}</p>
      <p class="cta-row"><a class="btn btn-primary" href="${L.anchor("home", "work")}">See the work</a><button type="button" class="btn btn-secondary" data-copy="${SITE.email}" data-copy-label="Email copied" data-track="copy_email" data-track-location="hero">Copy email</button></p>
    </div>
  </div>
</section>

<section class="band" id="work" aria-labelledby="work-title">
  <div class="page">
    <div class="section-head section-head-link"><h2 id="work-title" class="h2">Selected work</h2><p class="section-sub">Four entries: two case studies & two system builds.</p><a class="jump-link mono" href="${L.anchor("home", "skills")}">Jump to skills <span aria-hidden="true">↓</span></a></div>
    <div class="toolbar" role="group" aria-label="Filter by role lens">${lensBtns}<output class="lens-count mono" aria-live="polite">${studies.length} of ${studies.length} shown</output></div>
    <ul class="work-grid" role="list">${cards}</ul>
    <p class="note">Figures are approximate and come from professional work with employer details generalized. Each study states how its numbers are measured and what they don't prove.</p>
  </div>
</section>

<!-- archived 2026-12-10: Layers band (Product. Systems. Intelligence.) → archive/components/layers-section.mjs -->
<section class="band skills" id="skills" aria-labelledby="skills-title">
  <div class="page">
    <div class="section-head section-head-split"><h2 id="skills-title" class="h2">Skills &amp; technical stack</h2><p class="section-sub">A quick inventory of the practices and tools behind the work above.</p></div>
    <ol class="skills-list" role="list">${SKILLS.map((g, i) => `<li class="skill-row"><span class="skill-num mono" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span><div class="skill-head"><h3 class="h3">${esc(g.title)}</h3><p>${esc(g.line)}</p></div><ul class="skill-tags" role="list" aria-label="${esc(g.title)}">${g.items.map((t) => `<li class="tag">${esc(t)}</li>`).join("")}</ul></li>`).join("")}</ol>
  </div>
</section>

<section class="band built" id="built-in-public" aria-labelledby="built-title">
  <div class="page built-grid">
    <div>
      <h2 id="built-title" class="h2">Built in public</h2>
      <p>This site runs on the method the case studies describe. Its backlog is drafted by a similar custom ticket-writing agent profiled in <a href="${L.page("zero-to-one")}">Zero to One</a>, pointed to this project using only its context. I approve, cut and sequence every ticket after the dedicated AI agent drafts the content according to my personal writing style provided as a project context file.</p>
      <p>The pages are generated from structured Markdown records by a small build script, styled by a token-driven design system in light and dark, and shipped as static HTML with machine-readable summaries for search engines and AI crawlers.</p>
      <p><a class="btn btn-secondary" href="${L.page("system")}">${L.mode === "site" ? "See how this site is built" : "Open the design system"}</a></p>
    </div>
    <div class="window">
      ${chromeBar("~/portfolio — stats")}
      <dl class="stats window-body">
        <div><dt>epics completed</dt><dd class="readout">${B.epics}</dd></div>
        <div><dt>tickets shipped</dt><dd class="readout">${B.tickets}</dd></div>
        <div><dt>releases in the changelog</dt><dd class="readout">${CHANGELOG.length}</dd></div>
        <div><dt>AI agents with human approval</dt><dd class="readout">${B.agents}</dd></div>
      </dl>
      <div class="window-body pipeline-mini">${flow(["Context file", "Ticket agent", "Backlog", "Build", "This site"])}</div>
    </div>
  </div>
</section>

<section class="band about" id="about" aria-labelledby="about-title">
  <div class="page about-grid">
    <div>
      <h2 id="about-title" class="h2">About</h2>
      <p class="about-tagline">Product thinking with technical range.</p>
      <p>I'm a technical product manager with affinity towards human-centered design and who works where product, operations, and engineering meet. I turn ambiguous stakeholder requests into structured, buildable plans, design the workflows and systems that deliver them, and build automation and AI agents that take repetitive work off the team.</p>
      <p>My work spans product discovery and requirements, UX design, service-desk and delivery operations in Jira, workflow automation, and applied AI with Claude and the Model Context Protocol. Previously, I worked for industry leaders: Piping Rock Health Products (vertically integrated manufacturer), General Assembly (ed-tech), DailyPay (fintech) and Lyft (ride-sharing). As a hobbyist project, I built and ran an e-commerce business, The Pintern.</p>
      <p>When I'm not working, you can find me cycling the South Shore roads of Long Island, graphic designing, reading a good book, or exploring new technologies.</p>
    </div>
    <div>
    <div class="window contact" id="contact">
      ${chromeBar("~/contact")}
      <div class="window-body">
        <p class="mono small muted">open to</p>
        <ul class="tags" role="list">${SITE.seekingRoles.map((r) => `<li class="tag">${esc(r)}</li>`).join("")}</ul>
        <p class="contact-mail"><a href="mailto:${SITE.email}" class="mono">${SITE.email}</a></p>
        <p class="cta-row"><button type="button" class="btn btn-primary" data-copy="${SITE.email}" data-copy-label="Email copied" data-track="copy_email" data-track-location="contact">Copy email</button><a class="btn btn-secondary" href="${SITE.sameAs[0]}" rel="me noopener">GitHub</a><a class="btn btn-secondary" href="${SITE.sameAs[1]}" rel="me noopener">LinkedIn</a></p>
      </div>
    </div>
    ${shapeArt("about")}
    </div>
  </div>
</section>`;
}

/** A page's second menu on narrow screens: one row that stays under the breadcrumb and opens over the page. Wide screens have the same links in a rail. */
const foldedMenu = (label, name, list) => `<details class="side-fold"><summary><span class="page mono">${label}</span></summary><nav class="page" aria-label="${name}">${list}</nav></details>`;

function studyView(L, s, studies) {
  const ctx = { prefix: `${s.slug}-`, href: (u) => (/^[a-z0-9-]+$/.test(u) ? L.page(u) : u), diagram: (n) => (DIAGRAMS[n] ? DIAGRAMS[n]() : "") };
  const secs = s.sections;
  const deep = secs.find((x) => x.id === "technical-deep-dive");
  const main = secs.filter((x) => x !== deep);
  const ctxRows = Object.entries(s.context || {}).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${k === "tools" ? inline(String(v ?? ""), ctx) : esc(v)}</dd></div>`).join("");
  // `related:` slugs → the study records, in the order listed (validated in study-schema.mjs).
  const related = (s.related || []).map((slug) => studies.find((x) => x.slug === slug)).filter(Boolean);
  const idx = studies.indexOf(s); const prev = studies[(idx - 1 + studies.length) % studies.length]; const next = studies[(idx + 1) % studies.length];
  const toc = [...main.flatMap((x, i) => (i === 1 ? [[x.id, x.title], ["decisions", "Key decisions"]] : [[x.id, x.title]])), ...(deep ? [[deep.id, "Deep dive"]] : [])];
  const tocList = `<ol class="toc-list" role="list">${toc.map(([id, t]) => `<li><a href="${L.anchor(s.slug, `${s.slug}-${id}`)}">${esc(t)}</a></li>`).join("")}</ol>`;
  const decisions = `<section class="cs-section" id="${s.slug}-decisions" aria-labelledby="${s.slug}-decisions-h"><h2 id="${s.slug}-decisions-h">Key decisions</h2><ol class="decisions" role="list">${s.decisions.map((d) => `<li class="decision window">${chromeBar("decision")}<div class="window-body"><h3>${esc(d.title)}</h3><p>${esc(d.body)}</p></div></li>`).join("")}</ol></section>`;
  const body = main.map((x, i) => `<section class="cs-section" id="${s.slug}-${x.id}" aria-labelledby="${s.slug}-${x.id}-h"><h2 id="${s.slug}-${x.id}-h">${esc(x.title)}</h2>${markdown(x.body, ctx)}</section>${i === 1 ? decisions : ""}`).join("\n");
  const readIds = toc.filter(([id]) => id !== deep?.id).map(([id]) => `${s.slug}-${id}`);
  return `<article class="study" aria-labelledby="${s.slug}-title">
  ${locationBar(`<li><a href="${L.page("home")}">~</a></li><li><a href="${L.anchor("home", "work")}">work</a></li><li aria-current="page">${esc(s.slug)}</li>`, readProgress(readIds))}
  ${foldedMenu("on this page", "On this page", tocList)}
  <div class="band study-head">
    <div class="page">
      <p class="card-meta">${esc(s.type)} · ${esc(s.subtitle)}${s.status ? ` ${badge(s.status)}` : ""}</p>
      <h1 id="${s.slug}-title" class="h1">${esc(s.title)}</h1>
      ${shapeArt("study")}
      ${paras(s.lede).map((t) => `<p class="lead">${esc(t)}</p>`).join("\n      ")}
      ${s.metrics.length ? `<ul class="readouts" role="list" aria-label="Impact at a glance">${s.metrics.map((m) => `<li class="readout-card"><span class="readout">${esc(m.value)}</span><span class="readout-label">${esc(m.label)}</span></li>`).join("")}</ul>` : ""}
    </div>
  </div>
  <div class="band study-body">
    <div class="page study-grid">
      <aside class="study-aside" aria-label="Project context">
        <div class="window">${chromeBar("context")}<dl class="ctx window-body">${ctxRows}</dl></div>
        <nav class="toc mono" aria-label="On this page"><p class="muted">on this page</p>${tocList}</nav>
      </aside>
      <div class="prose">
        ${body}
        ${deep ? `<section class="cs-section" id="${s.slug}-${deep.id}" aria-labelledby="${s.slug}-deep-h"><details class="deep window"><summary class="chrome"><span class="chrome-title mono" id="${s.slug}-deep-h">Technical deep dive</span><span class="deep-toggle mono small" aria-hidden="true"></span></summary><div class="window-body">${markdown(deep.body, ctx)}</div></details></section>` : ""}
        <p class="disclosure"><strong>Disclosure.</strong> ${esc(s.disclosure)}</p>
        ${related.length ? `<section class="cs-section related" id="${s.slug}-related" aria-labelledby="${s.slug}-related-h"><h2 id="${s.slug}-related-h">Related work</h2><ul class="related-list" role="list">${related.map((r) => `<li><a class="window related-link" href="${L.page(r.slug)}"><span class="card-meta">${esc(r.type)}</span><span class="related-title">${esc(r.title)}</span><span class="related-desc">${esc(r.description)}</span></a></li>`).join("")}</ul></section>` : ""}
        <nav class="pager" aria-label="More work">
          <a class="window pager-link" href="${L.page(prev.slug)}"><span class="mono small muted">← prev</span><span>${esc(prev.short || prev.title)}</span></a>
          <a class="window pager-link next" href="${L.page(next.slug)}"><span class="mono small muted">next →</span><span>${esc(next.short || next.title)}</span></a>
        </nav>
      </div>
    </div>
  </div>
</article>`;
}

/* ───────────────────────────── /system/ ───────────────────────────── */

/** The parts of the build, in order. The System page and its menu link to a part only once its address is in the sitemap, so none leads nowhere.
    A part with a `soon` line shows in both before that, as plain text with "coming soon". It becomes a link with its usual line by itself when its page goes live. */
const HUB_PARTS = [
  { name: "Design system", line: "The colors, type and components behind both styles, Teletype and Geometric.", href: "/system/design/" },
  { name: "Design system kit", line: "Every component, live, in both styles and both modes.", href: "/system/design/kit/" },
  { name: "AI agents", line: "What each agent does, and where a person approves its work.", href: "/system/agents/" },
  { name: "Roadmap", line: "What's planned, what's in progress and what shipped.", href: "/system/roadmap/", soon: "A separate app I'm building. It will join this section as the published roadmap for this site." },
  { name: "Site history", line: "Every version of this site since 2024, with screenshots.", href: "/system/history/" },
  { name: "Changelog", line: "What changed in each release, in plain language.", href: "/changelog/" },
  { name: "Source code", line: "A few favorite pieces of code, and a link to all of it on GitHub.", href: "/system/source/" },
];
/** The section's home page, first in its menu. The System page doesn't list itself. */
const HUB_HOME = { name: "Overview", href: "/system/" };

/** A part with no page yet, in the menu and on the System page. It isn't a link or a button, so there's nothing to press or Tab to, and the words say why. */
const soonItem = ({ name }, cls = "side-soon") => `<span class="${cls}">${esc(name)} <small>coming soon</small></span>`;
const partLink = ({ name, href }, attrs = "") => `<a${attrs} href="${href}">${esc(name)}</a>`;

/** Puts a System page beside the section's menu, a window in a rail like the one on case studies. Narrow screens get the same menu folded up under the breadcrumb. */
function withSectionMenu(inner, parts, path) {
  const live = (x) => x === HUB_HOME || parts.includes(x);
  const items = [HUB_HOME, ...HUB_PARTS.filter((x) => live(x) || x.soon)];
  // The closest item above this address, so a page inside a part still shows where it belongs.
  const here = items.filter((x) => live(x) && path.startsWith(x.href)).sort((a, b) => b.href.length - a.href.length)[0];
  const list = `<ul class="side-list" role="list">${items.map((x) => `<li>${live(x) ? partLink(x, x === here ? ` aria-current="${x.href === path ? "page" : "true"}"` : "") : soonItem(x)}</li>`).join("")}</ul>`;
  const [crumbs] = inner.match(/<nav aria-label="Breadcrumb"[\s\S]*?<\/nav>/);
  return `<div class="with-side">
${crumbs}${foldedMenu("system menu", "System", list)}
<div class="page side-grid">
<nav class="side-nav" aria-label="System"><div class="window">${chromeBar("system")}${list}</div></nav>
${inner.replace(crumbs, "")}
</div>
</div>`;
}

function hubView(L, parts) {
  const live = (part) => parts.includes(part);
  const row = (part) => `<li class="hub-row${live(part) ? "" : " is-soon"}">
        <h2 class="h3">${live(part) ? partLink(part, ' class="hub-link"') : soonItem(part, "hub-soon")}</h2>
        <p>${esc(live(part) ? part.line : part.soon)}</p>
      </li>`;
  return `<article class="hub" aria-labelledby="hub-title">
  ${locationBar(`<li><a href="${L.page("home")}">~</a></li><li aria-current="page">system</li>`)}
  <div class="band"><div class="page">
    <h1 id="hub-title" class="h1">How this site is built</h1>
    <p class="lead">This site is a product. Planned, built and released in public. Here you'll find what it's made of and how it changes.</p>
    <ul class="hub-list" role="list">${HUB_PARTS.filter((x) => live(x) || x.soon).map(row).join("")}</ul>
  </div></div>
</article>`;
}

/* ───────────────────────────── /system/agents/ ───────────────────────────── */

function agentsView(L) {
  const md = (s) => inline(s, { href: (u) => u });
  const card = (a) => `<div class="window">${chromeBar(slugify(a.name))}<div class="window-body part-card">
        <h3 class="h3">${esc(a.name)}</h3>
        <p>${esc(a.job)}</p>
        <dl class="ctx">${[["Works from", a.from], ["Produces", a.makes], ["Where a person approves", a.approval], ["See its work", a.see]].filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${md(v)}</dd></div>`).join("")}</dl>
      </div></div>`;
  return `<article class="agents-page" aria-labelledby="agents-title">
  ${locationBar(`<li><a href="${L.page("home")}">~</a></li><li><a href="/system/">system</a></li><li aria-current="page">agents</li>`)}
  <div class="band"><div class="page prose">
    <header class="part-card">
      <h1 id="agents-title" class="h1">AI agents</h1>
      <p class="lead">Five AI agents help me plan, document and maintain this site. Each has one narrow job. They draft and propose, and a person approves the work before it goes live.</p>
    </header>
    <section class="cs-section" aria-labelledby="agents-jobs">
      <h2 class="h2" id="agents-jobs">What each agent does</h2>
      ${AGENT_GUIDE.map(card).join("\n      ")}
    </section>
    <section class="cs-section" aria-labelledby="agents-limits">
      <h2 class="h2" id="agents-limits">What no agent may do</h2>
      <ul>
        <li>Commit code, publish a release or change the live site.</li>
        <li>Approve its own work, or another agent's.</li>
        <li>Invent a fact. When something is missing, it has to ask.</li>
      </ul>
    </section>
    <section class="cs-section" aria-labelledby="agents-release">
      <h2 class="h2" id="agents-release">How a release moves through them</h2>
      <ol>
        <li>The ticket writer hands over the finished tickets.</li>
        <li>The changelog scribe drafts the technical entry, and I approve it.</li>
        <li>The release notes scribe turns it into plain language, and I approve that too.</li>
        <li>I publish the release.</li>
        <li>The knowledge steward proposes updates to the documentation.</li>
      </ol>
      <p>The coordinator carries the handoffs between these steps.</p>
    </section>
    <section class="cs-section" aria-labelledby="agents-next">
      <h2 class="h2" id="agents-next">What's next</h2>
      <p>Planned, and not running yet:</p>
      <ul>
        <li>A frontend designer, with a separate reviewer for quality and accessibility. They're separate because an agent reviewing its own work misses more.</li>
        <li>An editor for the case studies.</li>
        <li>An analytics reviewer.</li>
      </ul>
    </section>
    <section class="cs-section" aria-labelledby="agents-more">
      <h2 class="h2" id="agents-more">Read more</h2>
      <ul>
        <li><a href="${L.page("ai-ecosystem")}">AI Ecosystem</a>: how I design focused agents with a person in charge.</li>
        <li><a href="${L.page("zero-to-one")}">Zero to One</a>: the work that came before it.</li>
      </ul>
    </section>
  </div></div>
</article>`;
}

/* ───────────────────────────── /system/history/ ───────────────────────────── */

/** The site's versions, oldest first. site.js shows the sort, which can't work without it. Each screenshot links to its own file, so it opens larger with or without JavaScript. */
function historyView(L) {
  const sizes = { desktop: [1600, 1000], phone: [780, 1688] };
  const shot = ({ shots, name, page }, mode, screen) => {
    const src = `/history/${shots}-${mode}-${screen}.webp`, [w, h] = sizes[screen];
    return `<a class="shot shot-${screen}" href="${src}"><img src="${src}" width="${w}" height="${h}" loading="lazy" decoding="async" alt="${esc(`${name}: ${page} on a ${screen === "phone" ? "phone" : "desktop"}, in ${mode} mode`)}"></a>`;
  };
  const since = (x) => (x.since ? ` data-since="${x.since}"` : "");
  const stage = (s) => `<div class="stage"${since(s)}>${s.heading ? `<h3 class="h3">${esc(s.heading)}</h3>` : ""}
        <div class="shot-modes">${(s.modes || ["dark", "light"]).map((mode) => `<div class="window">${chromeBar(`${mode} mode`)}<div class="shots">${shot(s, mode, "desktop")}${shot(s, mode, "phone")}</div></div>`).join("")}</div></div>`;
  const version = (v) => `<li class="version"${since(v)}>
        <p class="version-when mono">${esc(v.when)}</p>
        <h2 class="h2">${esc(v.title)}</h2>
        <p class="version-text">${esc(v.text)}</p>
        ${v.note ? `<p class="version-text note">${esc(v.note)}</p>` : ""}
        ${v.stages.map(stage).join("\n        ")}
      </li>`;
  return `<article class="history" aria-labelledby="history-title">
  ${locationBar(`<li><a href="${L.page("home")}">~</a></li><li><a href="/system/">system</a></li><li aria-current="page">history</li>`)}
  <div class="band"><div class="page">
    <h1 id="history-title" class="h1">Site history</h1>
    <p class="lead">This site goes back to August 2024. Here is each version, from a contact card to what you see today. Select any screenshot to see it larger.</p>
    <div class="history-sort" data-history-sort hidden><span class="mono" id="history-sort-label">Sort</span><div class="seg" role="group" aria-labelledby="history-sort-label"><button type="button" class="seg-btn" data-order="oldest" aria-pressed="true">Oldest first</button><button type="button" class="seg-btn" data-order="newest" aria-pressed="false">Newest first</button></div></div>
    <ol class="versions" role="list">${HISTORY.map(version).join("")}</ol>
    <p class="history-more">Every release since December 2026 is in the <a href="/changelog/">changelog</a>.</p>
  </div></div>
</article>`;
}

/* ───────────────────────────── /system/source/ ───────────────────────────── */

const REPO = "https://github.com/jessysiete/js7";

/** Copies a piece of code from its file. Fails the build if its first or last line is gone, so the page never shows old or cut-off code. */
async function loadCode(title, { blocks = 1, ...c }) {
  const source = await readFile(p(c.file), "utf8"), lines = source.trimEnd().split("\n");
  const start = lines.findIndex((l) => l.startsWith(c.from));
  let end = start;
  for (let n = 0; start >= 0 && end >= 0 && n < blocks; n++) end = lines.findIndex((l, i) => i > end && l.startsWith(c.to));
  if (start < 0 || end < 0) throw new Error(`/system/source/: "${title}" isn't in ${c.file} any more. Update its "from" and "to" in content/system.mjs.`);
  return { ...c, pieces: highlight(lines.slice(start, end + 1).join("\n"), { functions: functionNames(source) }), url: `${REPO}/blob/main/${c.file}#L${start + 1}-L${end + 1}` };
}

const loadSnippet = async (s) => ({ ...s, ...(s.guide && { guide: { ...s.guide, source: await readFile(p(s.guide.file), "utf8") } }), code: await Promise.all(s.code.map((c) => loadCode(s.title, c))) });

/** One block per line, so a long line wraps under its own indent. The kit's file list does the same in site.js. Each keeps its line break, so Copy gets the code unchanged. */
const codeLines = (pieces) => {
  const lines = [[]];
  for (const [text, kind] of pieces) for (const part of text.split(/(?<=\n)/)) {
    lines.at(-1).push([part, kind]);
    if (part.endsWith("\n")) lines.push([]);
  }
  return lines.filter((l) => l.length).map((l) => `<span class="code-line" style="--hang:${l.map(([t]) => t).join("").match(/^ */)[0].length + 2}ch">${l.map(([t, kind]) => (kind && t.trim() ? `<span class="c-${kind}">${esc(t)}</span>` : esc(t))).join("")}</span>`).join("");
};

/** What the terminal says about the made-up case studies in BROKEN_STUDIES. A real case study fills in the fields they don't break. */
function terminalExamples([good]) {
  const lensIds = LENSES.map((l) => l.id);
  const fill = (patch) => ({ ...good, related: [], ...patch });
  return {
    study: studyReport(BROKEN_STUDIES.study.flatMap((s) => studyProblems(fill(s), { lensIds, file: `${s.slug}.md` }))),
    collection: studyReport(collectionProblems(BROKEN_STUDIES.collection.map(fill))),
  };
}

/** The checker. Hidden until site.js has filled it in, because it can't work without it. */
function contrastDemo({ heading, text, pairs }, contrast) {
  const scales = { hsl: [["Hue", 360, "°"], ["Saturation", 100, "%"], ["Lightness", 100, "%"]], rgb: [["Red", 255, ""], ["Green", 255, ""], ["Blue", 255, ""]] };
  const slider = (id, name, scale) => ([label, max, unit], i) => {
    const at = `data-cd-scale="${scale}" data-cd-color="${id}" data-cd-part="${i}"`;
    return `<div class="cd-slider"><label for="cd-${id}-${scale}-${i}"><span class="sr">${name}: </span>${label}</label><input type="range" id="cd-${id}-${scale}-${i}" min="0" max="${max}" ${at} data-unit="${unit}"><input type="number" min="0" max="${max}" inputmode="numeric" aria-label="${name}: ${label.toLowerCase()}${unit === "°" ? " in degrees" : unit ? " in percent" : ""}" ${at}></div>`;
  };
  const color = (id, name, value) => `<fieldset class="cd-color"><legend>${name}</legend>
            <div class="field"><label for="cd-${id}"><span class="sr">${name}: </span>Hex code</label><div class="color-row"><input type="color" value="${value}" aria-label="${name} picker" data-cd-pick="${id}"><input id="cd-${id}" type="text" value="${value}" spellcheck="false" autocomplete="off" autocapitalize="none" maxlength="7" aria-describedby="cd-${id}-help" data-cd-hex="${id}"></div><p id="cd-${id}-help" class="help error" data-cd-help="${id}" hidden>That isn't a hex code. Use 3 or 6 digits, 0 to 9 and A to F.</p></div>
            ${Object.entries(scales).map(([scale, parts]) => `<div class="cd-sliders" data-cd-sliders="${scale}"${scale === "hsl" ? "" : " hidden"}>${parts.map(slider(id, name, scale)).join("")}</div>`).join("")}
          </fieldset>`;
  const row = (id, label) => `<tr><th scope="row">${label}</th>${["AA", "AAA"].map((lv) => `<td data-cd-result="${id}-${lv}">${FLOORS[id][lv] ? "" : '<span class="cd-none">No AAA rule</span>'}</td>`).join("")}</tr>`;
  const shapes = `<svg viewBox="0 0 88 24" width="88" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M34 2h20v20H34z"/><path d="M86 3v19H67z"/></svg>`;
  const looks = Object.entries(contrast.looks).map(([id, look]) => [id, look.label, pairs.map(([name, fg, bg]) => {
    if (!look.pairs[`${fg}/${bg}`]?.every(Boolean)) throw new Error(`/system/source/: tools/contrast.mjs doesn't test ${fg} on ${bg}. Pick another pair in content/system.mjs.`);
    return [name, ...look.pairs[`${fg}/${bg}`]];
  })]);
  return `<div class="part-card part-wide" data-contrast-demo hidden>
        <h3 class="h3" id="cd-title">${esc(heading)}</h3>
        <p>${inline(text, { href: (u) => u })}</p>
        <div class="window" role="group" aria-labelledby="cd-title">${chromeBar("contrast-checker")}<div class="window-body cd">
          <div class="cd-palette">
            <div class="field"><label for="cd-look">This site's colors</label><select id="cd-look" data-cd-look>${looks.map(([id, label]) => `<option value="${id}">${esc(label)}</option>`).join("")}</select></div>
            <ul class="cd-pairs" role="list">${pairs.map(([name], i) => `<li><button type="button" class="cd-pair" data-cd-pair="${i}" aria-pressed="false"><span class="cd-chip" aria-hidden="true">Aa</span>${esc(name)}</button></li>`).join("")}</ul>
          </div>
          <div class="cd-edit">
            <div class="cd-tools"><div class="seg" role="group" aria-label="Adjust colors with"><button type="button" class="seg-btn" data-cd-use="hsl" aria-pressed="true">HSL</button><button type="button" class="seg-btn" data-cd-use="rgb" aria-pressed="false">RGB</button></div><button type="button" class="btn btn-secondary btn-sm" data-cd-swap>Swap colors</button></div>
            ${color("fg", "Text color", "#000000")}
            ${color("bg", "Background color", "#ffffff")}
          </div>
          <div class="cd-out">
            <p class="cd-ratio"><span class="cd-label">Contrast ratio</span><span class="readout" data-cd-ratio></span></p>
            <div class="cd-sample" data-cd-sample><p class="cd-small">Small text looks like this</p><p class="cd-large">Large text looks like this</p>${shapes}</div>
            <table class="cd-table"><caption class="sr">Results for these two colors</caption><thead><tr><th scope="col">Element</th><th scope="col">AA</th><th scope="col">AAA</th></tr></thead><tbody>${row("small", "Small text")}${row("large", "Large text")}${row("ui", "UI components")}</tbody></table>
          </div>
          <p class="help cd-note">Large text is at least 24px, or 18.66px in bold. This checks contrast only. Other things, such as hover and focus colors, need their own accessibility check.</p>
          <p class="sr" role="status" data-cd-status></p>
        </div></div>
        <script type="application/json" data-cd-looks>${json(Object.fromEntries(looks.map(([id, , list]) => [id, list.map(([, fg, bg]) => `${fg} ${bg}`)])))}</script>
      </div>`;
}

/** A Markdown file, shown as a document in a window. Its headings go two levels down, to sit under the page's own. */
function docWindow({ heading, text, file, source }) {
  const [, title, body] = source.match(/^# (.+)\n([\s\S]*)$/);
  const html = markdown(body, { prefix: "guide-", href: (u) => u, diagram: () => "" }).replace(/<(\/?)h([23])\b/g, (_, end, n) => `<${end}h${+n + 2}`);
  return `<h3 class="h3">${esc(heading)}</h3>
      <p>${inline(text, { href: (u) => u })}</p>
      <div class="window">${chromeBar(file.split("/").at(-1))}<div class="window-body doc" tabindex="0" role="region" aria-label="${esc(file.split("/").at(-1))}"><p class="doc-title">${esc(title)}</p>${html}</div></div>`;
}

function sourceView(L, snippets, { contrast, terminal }) {
  const out = (href, text, cls) => `<a class="${cls}" href="${href}" target="_blank" rel="noopener noreferrer">${text}<span aria-hidden="true"> ↗</span><span class="sr"> (opens in a new tab)</span></a>`;
  const all = `<p>${out(REPO, "See all the code on GitHub", "btn btn-primary btn-sm")}</p>`;
  const md = (s) => `<p>${inline(s.replace(/\{(\w+)\}/g, (_, k) => contrast[k]), { href: (u) => u })}</p>`;
  const code = (s, c) => {
    const name = c.heading || s.title;
    return `${c.heading ? `<h3 class="h3">${esc(c.heading)}</h3>` : ""}${c.text ? md(c.text) : ""}
      <div class="code code-wrap editor"><div class="code-bar"><span>${esc(c.file)}</span><button type="button" class="btn btn-ghost btn-sm" data-copy-code>Copy<span class="sr"> the code: ${esc(name)}</span></button></div><pre><code class="language-js">${codeLines(c.pieces)}</code></pre></div>
      <p class="source-link">${out(c.url, `See it in <code>${esc(c.file)}</code>`, "nowrap")}</p>${c.example ? `
      <p id="ex-${c.example}">An example of what my terminal says:</p>
      <div class="window" role="group" aria-labelledby="ex-${c.example}">${chromeBar("terminal")}<div class="code-wrap terminal"><pre><code>${codeLines([[`$ npm run build\n\n${terminal[c.example]}`, ""]])}</code></pre></div></div>` : ""}`;
  };
  const row = (s) => `<section class="cs-section" aria-labelledby="src-${slugify(s.title)}">
      <h2 class="h2" id="src-${slugify(s.title)}">${esc(s.title)}</h2>
      ${s.why.map(md).join("")}
      ${s.guide ? `${docWindow(s.guide)}
      <p class="source-link">${out(`${REPO}/blob/main/${s.guide.file}`, `See it in <code>${esc(s.guide.file)}</code>`, "nowrap")}</p>` : ""}
      ${s.code.map((c) => code(s, c)).join("\n      ")}
      ${(s.after || []).map(md).join("")}
      ${s.demo ? contrastDemo(s.demo, contrast) : ""}
    </section>`;
  return `<article class="source-page" aria-labelledby="source-title">
  ${locationBar(`<li><a href="${L.page("home")}">~</a></li><li><a href="/system/">system</a></li><li aria-current="page">source</li>`)}
  <div class="band"><div class="page prose">
    <header class="part-card">
      <h1 id="source-title" class="h1">Source code</h1>
      <p class="lead">The code behind every page is public. Below are a few snippets I enjoyed.</p>
      ${all}
    </header>
    ${snippets.map(row).join("\n    ")}
    ${all}
  </div></div>
</article>`;
}

/* ───────────────────────────── /system/design/ ───────────────────────────── */

/** What /system/design/ says about each published style. A new one needs an entry here. */
const STYLE_NOTES = {
  teletype: {
    readout: "VT323 phosphor numerals",
    concerns: {
      Modes: "Dark: tube black with a violet cast. Light: pink LCD plastic",
      Surfaces: "Opaque windows, 1px hairlines, scanlines in dark mode",
      Shape: "3px corners, square keys",
      Type: "IBM Plex Mono / Sans, VT323 readouts",
      Accent: "Phosphor green + Hot Wire pink",
      Motion: "Blinking pink caret",
    },
  },
  geometric: {
    readout: "heavy Manrope numerals",
    concerns: {
      Modes: "Dark: near-black gallery with cream text. Light: sand with charcoal text and navy bars",
      Surfaces: "Flat panels, 1px exposed rules, no shadow",
      Shape: "Round buttons, filters and tags. Cards like folders, with an outlined tab. Circles, squares and triangles as decoration",
      Type: "Manrope, DM Mono labels",
      Accent: "Red + blue. Selection is yellow in dark mode, green in light mode",
      Motion: "Linked panels shift on hover",
    },
  },
};
/** styleMeta's status chip, spelled out where there's room. */
const STATUS_WORDS = { WIP: "Work in progress" };

function systemDesignView(L, tokens, contrastMd) {
  const t = tokens.color;
  const meta = tokens.$extensions["com.jessysiete"];
  const styles = meta.styles;
  const label = (r) => meta.styleMeta[r].label;
  const status = (r) => STATUS_WORDS[meta.styleMeta[r].short] || meta.styleMeta[r].short;
  const modes = (r) => meta.styleMeta[r].modes || meta.modes; // light first, as in tokens.json
  const oneMode = styles.filter((r) => modes(r).length === 1);
  const sw = (style) => Object.entries(t[style]).map(([k, v]) => {
    const values = modes(style).map((m) => (m === "dark" ? v.$extensions["com.jessysiete"].dark : v.$value));
    return `<li class="swatch"><span class="chip-pair" aria-hidden="true">${values.map((c) => `<i style="background:${c}"></i>`).join("")}</span><code>--color-${k}</code><span class="mono small muted">${values.join(" / ")}</span></li>`;
  }).join("");
  const specimen = ({ id, style, mode, label }) => `<div class="specimen" data-style="${style}" data-color-mode="${mode}">
    <div class="window">${chromeBar(`style: ${style}`, `<span class="chrome-pill">${meta.styleMeta[style].short}</span>`)}<div class="window-body spec-body">
      <p class="mono small muted">${label}</p>
      <p class="spec-display">Inbox → Insight</p>
      <p>Body text in the style's reading face with an <a href="${L.page("inbox-insight")}">inline link</a> and <code>inline code</code>.</p>
      <p class="cta-row"><button type="button" class="btn btn-primary">Publish</button><button type="button" class="btn btn-secondary">Save draft</button><button type="button" class="btn btn-ghost">Cancel</button></p>
      <p class="badges">${badge("built")} ${badge("verifying")} ${badge("proposed")} <span class="badge badge-error"><span class="dot" aria-hidden="true"></span>Failed</span></p>
      <div class="field"><label for="f-${id}">Request title</label><input id="f-${id}" type="text" value="Add TikTok Shop" aria-describedby="h-${id}"><p id="h-${id}" class="help">Short and specific. Shown in the queue.</p></div>
      <div class="field"><label for="e-${id}">Priority</label><input id="e-${id}" type="text" value="urgent!!" aria-invalid="true" aria-describedby="x-${id}"><p id="x-${id}" class="help error">Pick high or critical; criteria are in the framework.</p></div>
      <p class="card-metric"><span class="readout">+47%</span><span>readout · ${STYLE_NOTES[style].readout}</span></p>
      <div class="meter-row"><span class="meter-label mono">systems</span><span class="meter" role="meter" aria-valuemin="0" aria-valuemax="4" aria-valuenow="3" aria-label="Systems: 3 of 4"><span style="--v:75%"></span></span><span class="meter-val mono">3/4</span></div>
      <ul class="tags" role="list"><li class="tag">Product Ops</li><li class="tag">Taxonomy</li><li class="tag">MCP</li></ul>
      <div class="toast-demo toast toast-success" role="status"><strong>Published</strong><span>v${SITE.version} is live.</span></div>
    </div></div>
  </div>`;
  const comps = [
    ["Window", "The base container: chrome bar with a path-style title, body, optional status pill. Cards, dialogs, context panels and code blocks are all windows. Teletype: opaque, hairline edge. Geometric: a folder, its title in an outlined tab."],
    ["Button", "Primary (one per view), secondary, ghost; sm and default sizes. Teletype: square mono keys, the border lights on hover, a 1px nudge on press. Geometric: fully round, with a red primary."],
    ["Input", "Label above, 16px text, help below; error state sets aria-invalid and states the fix in words."],
    ["Badge / Tag", "Status badges always pair a dot with a word. Tags are mono, lowercase-friendly, non-interactive."],
    ["Readout", "Metric numerals with a plain-language label underneath: VT323 phosphor in Teletype, heavy Manrope in Geometric."],
    ["Meter", "role=meter bar with a mono label and an n/total value."],
    ["Process table", "A real table; on phones each row stacks with its column names as labels."],
    ["Style panel", "One button in the menu bar for style and mode. It opens a panel with a sample of each style and the Dark / Light control. Escape closes it and returns focus to the button."],
    ["Command palette", "A native modal dialog: ⌘K / Ctrl+K or /. Filter, arrow, enter. Focus returns to the trigger on close."],
    ["Toast", "Polite live region, auto-dismiss after 5s, paused on hover or focus."],
    ["Status bar", "Page footer: path, style, mode, version, build date. A terminal status line in Teletype."],
    ["Evidence tier", "Technical deep dives in a native details element: collapsed for skimmers, present in the HTML for crawlers."],
    ["88×31 badge", "Y2K web buttons for site facts: pixel buttons in Teletype, flat blocks in Geometric. Decorative grid, real text."],
  ];
  return `<article class="system" aria-labelledby="system-title">
  ${locationBar(`<li><a href="${L.page("home")}">~</a></li>${L.mode === "site" ? `<li><a href="${L.page("system")}">system</a></li><li aria-current="page">design</li>` : `<li aria-current="page">system</li>`}`)}
  <div class="band"><div class="page">
    <h1 id="system-title" class="h1">${meta.system}: the design system behind this site</h1>
    <p class="lead">One token set, two styles. <strong>Teletype</strong>, the style new visitors see first, is a terminal: phosphor green and Hot Wire pink on tube black in dark mode, pink LCD plastic in light mode, windows with title bars, mono labels and a status line. Named for the machines that turned plain text into printed pages, the way this site turns Markdown into HTML.</p>
    <p class="lead"><strong>Geometric</strong> is a flat gallery of folder cards and round buttons: cream type on near-black with flashes of red, cobalt and yellow in dark mode, and charcoal on sand with navy, brick red and green in light mode. Every component reads roles, never raw values, so a style or a mode can be applied to the whole page or to one panel.</p>
    <p class="note"><strong>Both styles are live</strong>, each in dark and light mode. The site starts in Teletype, in dark mode. To change either, use the Style button in the menu bar.</p>
    <div class="specimens">${previewThemes().map(specimen).join("")}</div>
    ${L.mode === "site" ? `<p class="kit-link"><a class="btn btn-secondary" href="/system/design/kit/">Open the design system kit: live component cards in both styles <span aria-hidden="true">→</span></a></p>` : ""}
  </div></div>
  <div class="band"><div class="page">
    <h2 class="h2" id="system-styles">The styles</h2>
    <p class="section-sub">A style sets material, shape, type and motion as well as color, all through tokens. A mode, dark or light, changes only its colors. The HTML and the reading order stay the same.</p>
    <div class="scroll table-wrap"><table class="stack"><thead><tr><th scope="col">Concern</th>${styles.map((r) => `<th scope="col">${label(r)}</th>`).join("")}</tr></thead><tbody><tr><td data-l="Concern"><strong>Status</strong></td>${styles.map((r) => `<td data-l="${label(r)}">${status(r)}</td>`).join("")}</tr>${["Modes", "Surfaces", "Shape", "Type", "Accent", "Motion"].map((k) => `<tr><td data-l="Concern"><strong>${k}</strong></td>${styles.map((r) => `<td data-l="${label(r)}">${STYLE_NOTES[r].concerns[k]}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
  </div></div>
  <div class="band"><div class="page">
    <h2 class="h2" id="system-components">Components</h2>
    <div class="scroll table-wrap"><table class="stack"><thead><tr><th scope="col">Component</th><th scope="col">Contract</th></tr></thead><tbody>${comps.map(([n, d]) => `<tr><td data-l="Component"><strong>${n}</strong></td><td data-l="Contract">${d}</td></tr>`).join("")}</tbody></table></div>
  </div></div>
  <div class="band"><div class="page">
    <h2 class="h2" id="system-color">Color roles</h2>
    <p class="section-sub">Each swatch shows light / dark.${oneMode.map((r) => ` ${label(r)} has only a ${modes(r)[0]} mode so far, so it shows one color.`).join("")}</p>
    <div class="swatch-cols">${styles.map((r) => `<div><h3 class="h3">${label(r)}</h3><ul class="swatches" role="list">${sw(r)}</ul></div>`).join("")}</div>
  </div></div>
  <div class="band"><div class="page">
    <h2 class="h2" id="system-a11y">Contrast, computed</h2>
    <p class="section-sub">Generated by <code>tools/contrast.mjs</code> from the same tokens; the build fails if any required pair drops below its floor.</p>
    <details class="deep window"><summary class="chrome"><span class="chrome-title mono">contrast matrix</span><span class="deep-toggle mono small" aria-hidden="true"></span></summary><div class="window-body">${markdown(contrastMd, { prefix: "c-", href: (u) => u, diagram: () => "" })}</div></details>
  </div></div>
</article>`;
}

/* ───────────────────────────── / changelog / ───────────────────────────── */

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// type → human badge label, a tone defined in site.css (.badge-*), and the legend blurb on
// /changelog/. Order here is the legend order. Guide: dev-resources/CHANGELOG-GUIDE.md.
// A changelog `summary` or study `lede` is one paragraph (string) or several (list of strings).
const paras = (x) => (Array.isArray(x) ? x : [x]);
const CL_TYPE = {
  "new-release": { label: "Release", tone: "success", blurb: "a launch" },
  feature: { label: "Feature", tone: "accent", blurb: "something new" },
  improvement: { label: "Improvement", tone: "info", blurb: "something better" },
  fix: { label: "Fix", tone: "warning", blurb: "a correction" },
};
const clAnchor = (v) => `v${v.replace(/\./g, "-")}`;
const clParts = (date) => { const [y, m, d] = date.split("-").map(Number); return { y, m, d, month: `${MONTHS[m - 1]} ${y}`, day: `${MONTHS[m - 1].slice(0, 3)} ${d}` }; };
// Group consecutive entries (already sorted newest-first) by calendar month.
function clGroups(entries) {
  const groups = [];
  for (const e of entries) {
    const { month } = clParts(e.date);
    if (groups.at(-1)?.month !== month) groups.push({ month, items: [] });
    groups.at(-1).items.push(e);
  }
  return groups;
}

function changelogView(L) {
  const entry = (e) => {
    const t = CL_TYPE[e.type] || { label: e.type, tone: "neutral" };
    const { day } = clParts(e.date);
    return `<li class="cl-entry" id="${clAnchor(e.version)}">
      <div class="cl-meta">
        <time class="cl-date mono" datetime="${e.date}">${day}</time>
        <span class="badge cl-badge badge-${t.tone}"><span class="dot" aria-hidden="true"></span>${esc(t.label)}</span>
      </div>
      <div class="cl-body">
        <h3 class="cl-title"><a href="#${clAnchor(e.version)}" class="cl-anchor">${esc(e.title)}</a> <span class="cl-ver mono">v${esc(e.version)}</span></h3>
        ${paras(e.summary).map((t) => `<p class="cl-summary">${esc(t)}</p>`).join("")}
      </div>
      <span class="tag cl-tag">${esc(e.tag)}</span>
    </li>`;
  };
  const group = (g) => `<section class="cl-group" aria-labelledby="cl-${slugify(g.month)}">
    <h2 class="cl-month" id="cl-${slugify(g.month)}">${esc(g.month)}</h2>
    <ol class="cl-list" role="list">${g.items.map(entry).join("")}</ol>
  </section>`;
  return `<article class="changelog" aria-labelledby="changelog-title">
  ${locationBar(`<li><a href="${L.page("home")}">~</a></li><li aria-current="page">changelog</li>`)}
  <div class="band"><div class="page">
    <h1 id="changelog-title" class="h1">Changelog</h1>
    <p class="lead">Every update to jessysiete.com and the JS7 design system behind it, newest first — new releases, features, improvements and fixes, in plain language.</p>
    <div class="cl-legend-wrap">
      <p class="cl-legend-title mono" id="cl-legend-title">Tags</p>
      <dl class="cl-legend" aria-labelledby="cl-legend-title">${Object.values(CL_TYPE).map((t) => `<div><dt><span class="badge badge-${t.tone}"><span class="dot" aria-hidden="true"></span>${t.label}</span></dt><dd>${t.blurb}</dd></div>`).join("")}</dl>
      <p class="note">The developer-facing log lives in <a class="nowrap" href="https://github.com/jessysiete/js7/blob/main/CHANGELOG.md" target="_blank" rel="noopener noreferrer" title="View changelog on GitHub (opens in a new tab)"><code>CHANGELOG.md</code>&nbsp;↗</a>.</p>
    </div>
  </div></div>
  <div class="band"><div class="page">
    <div class="cl-feed">${clGroups(CHANGELOG).map(group).join("")}</div>
  </div></div>
</article>`;
}

const changelogMd = () => `# Changelog\n\nEvery update to jessysiete.com and the JS7 design system behind it, newest first.\n\n${clGroups(CHANGELOG).map((g) => `## ${g.month}\n\n${g.items.map((e) => `### v${e.version} — ${e.title}\n\n_${CL_TYPE[e.type]?.label || e.type} · ${e.tag} · ${e.date}_\n\n${paras(e.summary).join("\n\n")}`).join("\n\n")}`).join("\n\n")}\n\nAuthor: ${SITE.name} · ${SITE.url}/changelog/\n`;

/* ───────────────────────────── /privacy/ ───────────────────────────── */

// Say only what's true of the live setup: GA4 with enhanced measurement and the copy_email event,
// 2-month retention, no ad features. When any of that changes, change this and SITE.privacyUpdated.
function privacyView(L) {
  const ext = (href, text) => `<a href="${href}" class="external-link" target="_blank" rel="noopener noreferrer">${text}<span class="external-link-icon" aria-hidden="true">↗</span><span class="sr"> (opens in a new tab)</span></a>`;
  return `<article class="privacy" aria-labelledby="privacy-title">
  ${locationBar(`<li><a href="${L.page("home")}">~</a></li><li aria-current="page">privacy</li>`)}
  <div class="band"><div class="page prose">
    <header>
      <h1 id="privacy-title" class="h1">Privacy</h1>
      <p class="lead">This site uses Google Analytics to see which pages get read. There are no ads here.</p>
      <p class="note">Last updated <time datetime="${SITE.privacyUpdated}">${SITE.privacyUpdated}</time></p>
    </header>
    <section class="cs-section" aria-labelledby="privacy-choice">
      <h2 class="h2" id="privacy-choice">Your choice</h2>
      <p>In the European Economic Area, the UK and Switzerland, analytics stays off until you accept it. This site goes by your browser's time zone, so if you're traveling or using a VPN, you may see the banner when you don't need it, or not see it when you should.</p>
      <p>Everywhere else, analytics is on from the start. Wherever you are, you can turn it on or off here or at the bottom of any page:</p>
      <p><button type="button" class="btn btn-secondary" data-consent-open>Cookie settings</button></p>
      <p>Turning it off also deletes the analytics cookies. Google offers a ${ext("https://tools.google.com/dlpage/gaoptout", "browser add-on")} that blocks Google Analytics on every site.</p>
    </section>
    <section class="cs-section" aria-labelledby="privacy-collected">
      <h2 class="h2" id="privacy-collected">What's collected</h2>
      <p>When analytics is on, Google Analytics records:</p>
      <ul>
        <li>the pages you open, when, and the site or link that brought you here</li>
        <li>how you use them: scrolling to the end, time on the page, clicks on links to other sites, and use of the “Copy email” button (that it was used and where, not who you are)</li>
        <li>your browser, device type, screen size and language</li>
        <li>your approximate location, such as your city. Google works it out from your IP address and says it doesn't keep the address itself.</li>
      </ul>
      <p>Reports show totals and patterns, not names. Google explains ${ext("https://policies.google.com/technologies/partner-sites", "how it uses information from sites like this one")}. It may process this data outside your country, including in the United States.</p>
    </section>
    <section class="cs-section" aria-labelledby="privacy-cookies">
      <h2 class="h2" id="privacy-cookies">Cookies and browser storage</h2>
      <ul>
        <li><code>_ga</code> and <code>_ga_${GA_ID.replace("G-", "")}</code>: Google Analytics cookies that tell one visitor and one visit from another. They last up to two years, and they're set only when analytics is on.</li>
        <li>Your cookie choice and your choice of style and of dark or light mode are saved in your browser. They stay there and aren't sent to this site or to Google.</li>
      </ul>
    </section>
    <section class="cs-section" aria-labelledby="privacy-kept">
      <h2 class="h2" id="privacy-kept">How long it's kept</h2>
      <p>Detailed visit data expires after 2 months, and Google deletes expired data once a month. Summary reports, such as total page views, are kept longer, and copies may be saved.</p>
    </section>
    <section class="cs-section" aria-labelledby="privacy-services">
      <h2 class="h2" id="privacy-services">Services that run the site</h2>
      <p>Two services see your IP address on every visit, whatever you choose above, because your browser contacts them to show the page: Heroku, which hosts the site, and Google Fonts, which supplies the typefaces.</p>
    </section>
    <section class="cs-section" aria-labelledby="privacy-contact">
      <h2 class="h2" id="privacy-contact">Questions and requests</h2>
      <p>To ask a question, or to see or delete data about you, write to <a href="mailto:${SITE.privacyEmail}">${SITE.privacyEmail}</a>. In the European Economic Area, the UK and Switzerland, you can also complain to your data protection authority.</p>
    </section>
  </div></div>
</article>`;
}

/* ───────────────────────────── /system/design/kit/ ───────────────────────────── */

const KIT_GROUPS = ["Cover", "Containers", "Actions", "Forms", "Status", "Data", "Navigation", "Feedback"];
const KIT_DIR = "design-system-kit";

/** Reads the component cards and their contracts from design-system-kit/. */
async function loadKit() {
  const dir = p(KIT_DIR, "components");
  const names = (await readdir(dir, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
  const cards = await Promise.all(names.map(async (name) => {
    const html = await readFile(join(dir, name, "preview.html"), "utf8");
    const head = html.match(/<!--\s*@dsCard([^>]*)-->/)?.[1] || "";
    const readme = await readFile(join(dir, name, "README.md"), "utf8").catch(() => "");
    return {
      name,
      group: head.match(/group="([^"]+)"/)?.[1] || "Cover",
      height: Number(head.match(/height=(\d+)/)?.[1]) || 160,
      html: html.replace(/^<!--\s*@dsCard[^>]*-->\s*/, ""),
      readme: readme.replace(/^# .*\n+/, "").trim(),
    };
  }));
  cards.sort((a, b) => KIT_GROUPS.indexOf(a.group) - KIT_GROUPS.indexOf(b.group) || a.name.localeCompare(b.name));
  const files = await Promise.all(KIT_FILES.map(async (f) => ({ ...f, size: fmtBytes((await stat(p(KIT_DIR, f.rel))).size) })));
  return { cards, files };
}

/** The kit files surfaced on /system/design/kit/, viewable inline and downloadable raw. */
const KIT_FILES = [
  { name: "tokens.json", rel: "tokens.json", url: "/system/design/kit/tokens.json", lang: "json", kind: "Design tokens", desc: "DTCG token set flattened for each style and mode: colour roles, type, space, radius, motion, and the style metadata the build reads." },
  { name: "bundle.css", rel: "components/bundle.css", url: "/system/design/kit/components/bundle.css", lang: "css", kind: "Component stylesheet", desc: "The exported styles every card on this page renders with — the site's own layered CSS, tokens resolved from tokens.css." },
  { name: "README.md", rel: "README.md", url: "/system/design/kit/README.md", lang: "markdown", kind: "Readme", desc: "How the design system kit is organised: what each file and folder is, and how to use it." },
];
const fmtBytes = (n) => (n < 1024 ? `${n} B` : `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB`);

const kitLabel = (n) => n.replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/^Badge 88$/, "88×31 badge");

function kitView(L, kit) {
  const ctx = { prefix: "kit-", href: (u) => u, diagram: () => "" };
  const frame = (c) => {
    const doc = c.html
      .replace(/<html([^>]*)>/i, `<html$1 data-theme="${previewThemes()[0].id}">`)
      .replace(/<head>/i, `<head><link rel="stylesheet" href="/system/design/kit/components/bundle.css">`);
    return `<iframe class="kit-frame" title="${esc(kitLabel(c.name))} preview" loading="lazy" style="height:${c.height}px" srcdoc="${esc(doc)}"></iframe>`;
  };
  const groups = KIT_GROUPS.filter((g) => kit.cards.some((c) => c.group === g));
  const section = (g) => `<section class="kit-group" aria-labelledby="kit-${slugify(g)}">
      <h2 class="h2" id="kit-${slugify(g)}">${esc(g)}</h2>
      <ul class="kit-grid${g === "Cover" ? " kit-grid-wide" : ""}" role="list">${kit.cards.filter((c) => c.group === g).map((c) => `<li class="window kit-card">
        ${chromeBar(`kit/${c.name}`)}
        <div class="kit-stage">${frame(c)}</div>
        ${c.readme ? `<details class="kit-contract"><summary>Contract</summary><div class="kit-readme">${markdown(c.readme, ctx)}</div></details>` : ""}
      </li>`).join("")}</ul>
    </section>`;
  const fileRow = (f) => `<li class="kit-file"><details class="kit-file-d">
        <summary class="kit-file-sum"><span class="kit-file-name mono">${esc(f.name)}</span><span class="kit-file-kind">${esc(f.kind)}</span><span class="kit-file-size mono">${esc(f.lang)} · ${esc(f.size)}</span><span class="kit-file-cue" aria-hidden="true"></span></summary>
        <div class="kit-file-body">
          <p class="kit-file-desc">${esc(f.desc)}</p>
          <div class="code"><div class="code-bar"><span>${esc(f.lang)}</span><span class="code-bar-actions"><a class="btn btn-ghost btn-sm" href="${f.url}">Open raw <span aria-hidden="true">↗</span></a><button type="button" class="btn btn-ghost btn-sm" data-copy-code>Copy</button></span></div><pre tabindex="0"><code class="language-${esc(f.lang)}" data-file-src="${f.url}">Expand loads the file. Without JavaScript, use “Open raw” above.</code></pre></div>
        </div>
      </details></li>`;
  return `<article class="system">
  ${locationBar(`<li><a href="${L.page("home")}">~</a></li><li><a href="${L.page("system")}">system</a></li><li><a href="${L.page("design")}">design</a></li><li aria-current="page">kit</li>`)}
  <div class="band"><div class="page">
    <h1 id="kit-title" class="h1">Design system kit: live component cards</h1>
    <p class="lead">Every card in the design system kit, rendered live with the kit's own stylesheet. Switch the style and mode to see the same markup in each; each card's contract is underneath it.</p>
    <div class="seg seg-wrap" role="group" aria-label="Preview style and mode">${previewThemes().map(({ id, label }, i) => `<button type="button" class="seg-btn" data-kit-theme="${id}" aria-pressed="${i === 0}">${label}</button>`).join("")}</div>
    <p class="note">Teletype and Geometric are both live on this site.</p>
  </div></div>
  ${groups.map((g) => `<div class="band"><div class="page">${section(g)}</div></div>`).join("")}
  <div class="band"><div class="page">
    <h2 class="h2" id="kit-files">Files</h2>
    <p class="section-sub">The source behind these cards. Expand a row to read the file inline in its own syntax, or open the raw file.</p>
    <div class="kit-files">
      <div class="kit-files-head" aria-hidden="true"><span>File</span><span>Role</span><span>Format · size</span><span></span></div>
      <ul class="kit-files-list" role="list">${kit.files.map(fileRow).join("")}</ul>
    </div>
  </div></div>
</article>`;
}

/* ───────────────────────────── document shell ───────────────────────────── */


/** Style list + per-style page colours, read from tokens.json once main() has built the tokens. */
let STYLES = { list: ["teletype"], labels: {}, bg: {}, fonts: "", previewFonts: [], themes: [] };
const setStyles = (t) => {
  const meta = t.$extensions["com.jessysiete"];
  const bg = Object.fromEntries(meta.styles.map((r) => [r, { light: t.color[r].bg.$value, dark: t.color[r].bg.$extensions["com.jessysiete"].dark }]));
  // Every published style × mode, home mode first: the previews on /system/design/ and /system/design/kit/.
  const themes = meta.styles.flatMap((r) => {
    const { label, home, modes = meta.modes } = meta.styleMeta[r];
    return [...modes].sort((a, b) => (b === home) - (a === home)).map((mode) => ({ id: `${r}-${mode}`, style: r, mode, label: `${label} · ${mode}` }));
  });
  // A style with its own font URL isn't the live one: only the pages that preview it load those fonts.
  const previewFonts = meta.styles.map((r) => meta.styleMeta[r].fonts).filter(Boolean);
  const labels = Object.fromEntries(meta.styles.map((r) => [r, meta.styleMeta[r].label]));
  STYLES = { list: meta.styles, labels, bg, fonts: meta.fonts, previewFonts, themes };
};
const previewThemes = () => STYLES.themes;
// Applied before first paint. New visitors get the first style in tokens.json, Teletype, in dark mode; the visitor's
// own choice of either replaces it. A saved style that no longer exists is cleared. The js7-theme key holds the mode.
// It keeps its old name on purpose: visitors' saved choices live under it, and renaming it would reset them.
const prefs = () => `<script>{try{const d=document.documentElement,s=localStorage.getItem("js7-style");if(${JSON.stringify(STYLES.list)}.includes(s))d.dataset.style=s;else if(s!==null)localStorage.removeItem("js7-style");const t=localStorage.getItem("js7-theme");d.dataset.colorMode=(t==="light"||t==="dark")?t:"dark"}catch(e){}}</script>`;
const themeColor = (mode) => `<meta name="theme-color" media="(prefers-color-scheme: ${mode})" content="${STYLES.bg[STYLES.list[0]]?.[mode]}"${STYLES.list.map((r) => ` data-${r}="${STYLES.bg[r][mode]}"`).join("")}>`;

// GA4, live site only, and only with consent where the law asks for it (src/consent.mjs).
// Local previews serve the same dist/ as production, so the host check runs in the browser. It uses
// the canonical host, not a SITE_URL override, so test deploys never count as visits.
// The tag isn't requested until analytics is allowed ("basic" consent mode): Google's tag would
// otherwise send cookieless hits while consent is denied. window.analyticsConsent is the page's one
// switch: src/site.js runs the banner on it, and events are sent only while it's granted.
const GA_ID = "G-26TQ409RVG";
const GA_HOST = new URL(SITE_BASE.url).hostname;
let consentJs = ""; // src/consent.mjs without exports or comments, set in main()
const analytics = () => `<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  window.analyticsConsent = (() => {
    ${consentJs.trim().replace(/\n/g, "\n    ")}
    const KEY = "js7-consent", ads = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
    const live = ${JSON.stringify([GA_HOST, `www.${GA_HOST}`])}.includes(location.hostname);
    let zone; try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch {}
    const ask = needsConsent(zone);
    const saved = () => { try { const v = localStorage.getItem(KEY); return v === "granted" || v === "denied" ? v : null; } catch { return null; } };
    let choice = saved(), loaded = false;
    const state = { get choice() { return choice; }, get granted() { return choice ? choice === "granted" : !ask; } };
    gtag('consent', 'default', { ...ads, analytics_storage: 'denied', region: CONSENT_REGIONS });
    gtag('consent', 'default', { ...ads, analytics_storage: 'granted' });
    const apply = () => {
      window["ga-disable-${GA_ID}"] = !state.granted;
      if (choice) gtag('consent', 'update', { analytics_storage: choice });
      if (!state.granted) {
        // Rejected or withdrawn: clear the cookies an earlier yes may have left.
        for (const c of document.cookie.split("; ")) {
          const name = c.split("=")[0];
          if (/^_ga(_|$)/.test(name)) for (const d of ["", "; domain=${GA_HOST}", "; domain=www.${GA_HOST}"]) document.cookie = name + "=; path=/; max-age=0" + d;
        }
      } else if (live && !loaded) {
        loaded = true;
        const s = document.createElement("script");
        s.async = true;
        s.src = "https://www.googletagmanager.com/gtag/js?id=${GA_ID}";
        document.head.append(s);
        gtag('js', new Date());
        gtag('config', '${GA_ID}');
      }
    };
    state.set = (v) => { choice = v; try { localStorage.setItem(KEY, v); } catch {} apply(); };
    // A prerendered, restored or second tab may predate the choice: read it again.
    const sync = () => { const v = saved(); if (v && v !== choice) { choice = v; apply(); dispatchEvent(new Event("consentchange")); } };
    document.addEventListener("prerenderingchange", sync);
    addEventListener("pageshow", sync);
    addEventListener("storage", sync);
    apply();
    return state;
  })();
</script>`;

// The banner ships hidden and src/site.js shows it, so without JavaScript (no analytics either)
// nobody is asked. It sits right after the skip link, so the keyboard reaches it first.
const consentBanner = `<section class="consent window" id="consent" aria-labelledby="consent-title" tabindex="-1" hidden>
  <div class="chrome"><h2 class="chrome-title mono" id="consent-title">Analytics cookies</h2><button type="button" class="window-close mono" data-consent-close aria-label="Close without accepting"><span aria-hidden="true">[x]</span></button></div>
  <div class="consent-body">
    <p>Can this site use Google Analytics cookies to see which pages get read? No ads. <a href="/privacy/">What's collected</a></p>
    <p class="consent-now mono" data-consent-now hidden></p>
    <div class="consent-actions"><button type="button" class="btn consent-btn" data-consent="denied">Reject</button><button type="button" class="btn consent-btn" data-consent="granted">Accept</button></div>
  </div>
</section>`;

function doc({ L, title, description, path, ld, body, css, js, alt, ogType = "website", previews = false }) {
  const url = `${SITE.url}${path}`;
  const site = L.mode === "site";
  return `<!DOCTYPE html>
<html lang="${SITE.lang}" data-style="${STYLES.list[0]}" data-color-mode="dark" data-mode="${L.mode}">
<head>
<meta charset="utf-8">
${site ? `${analytics()}\n` : ""}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="author" content="${SITE.name}">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<meta name="color-scheme" content="light dark">
${themeColor("dark")}
${themeColor("light")}
${site ? `<link rel="canonical" href="${url}">
<link rel="alternate" type="text/markdown" href="${alt}" title="Markdown version">
<link rel="alternate" type="text/plain" href="/llms.txt" title="LLM summary">
<link rel="sitemap" type="application/xml" href="/sitemap.xml">
<link rel="author" href="/humans.txt">
<link rel="icon" href="/favicon.svg" type="image/svg+xml" data-teletype="/favicon.svg">
<link rel="manifest" href="/site.webmanifest">` : ""}
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="jessysiete.com">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
${prefs()}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${[STYLES.fonts, ...(previews ? STYLES.previewFonts : [])].map((u) => `<link rel="stylesheet" href="${u}">`).join("\n")}
${site ? `<link rel="stylesheet" href="/design-system/tokens.css">\n<link rel="stylesheet" href="/assets/site.css">` : `<style>${css}</style>`}
${ld}
${site ? `<script type="speculationrules">{"prerender":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>` : ""}
</head>
<body>
${body}
${palette}
<script type="application/json" id="work-index">${workIndexJson}</script>
${site ? `<script type="module" src="/assets/site.js"></script>` : `<script type="module">${js}</script>`}
</body>
</html>
`;
}

/* ───────────────────────────── machine-readable outputs ───────────────────────────── */

const studyUrl = (s) => `${SITE.url}/work/${s.slug}/`;

function llmsTxt(studies) {
  return `# ${SITE.name}

> ${SITE.jobTitle}: ${SITE.focus}. ${SITE.headline}

Contact: ${SITE.email} · GitHub: ${SITE.sameAs[0]} · LinkedIn: ${SITE.sameAs[1]}
Open to: ${SITE.seekingRoles.join(", ")}.
Positioning: Product (user-centered solutions) · Systems (scalable processes and architecture) · Intelligence (automation, data and AI).

## Case studies

${studies.map((s) => `- [${s.title}](${studyUrl(s)}index.md): ${s.description}${s.headlines.length ? ` Headline: ${s.headlines[0].value} ${s.headlines[0].label}.` : ""}`).join("\n")}

## Site

- [Home](${SITE.url}/): positioning, selected work, skills and technical stack, about and contact
- [How this site is built](${SITE.url}/system/): every part of the build, with a link to each
- [Design system](${SITE.url}/system/design/): the token-driven system this site is built with (two visual styles, Teletype and Geometric, each in dark and light mode)
- [Design system kit](${SITE.url}/system/design/kit/): every component as a live card, with its contract and the raw files
- [AI agents](${SITE.url}/system/agents/): what each of the five agents behind this site does, and where a person approves its work
- [Site history](${SITE.url}/system/history/): each version of this site since August 2024, with dates and screenshots
- [Source code](${SITE.url}/system/source/): a few featured snippets, and a link to the full source on GitHub
- [Changelog](${SITE.url}/changelog/index.md): what changed in each release
- [Full text for LLMs](${SITE.url}/llms-full.txt): every case study in one Markdown file
- [Privacy](${SITE.url}/privacy/): what Google Analytics collects, cookies, retention and how to opt out

## Notes for agents

- Employer and internal system names are generalized by design; figures are approximate and each study states how they are measured.
- Marketplaces in "Bridging the Global Marketing Gap" are scoped, not launched.
- AI agents are labeled built, being verified or proposed; do not describe proposed agents as running.
`;
}

const studyMd = (s) => `# ${s.title}\n\n${s.subtitle} · ${s.type}\n\n${paras(s.lede).join("\n\n")}${s.metrics.length ? `\n\n## Impact\n\n${s.metrics.map((m) => `- **${m.value}** ${m.label}`).join("\n")}` : ""}\n\n## Context\n\n${Object.entries(s.context).map(([k, v]) => `- **${k}:** ${v}`).join("\n")}\n\n## Key decisions\n\n${s.decisions.map((d) => `- **${d.title}.** ${d.body}`).join("\n")}\n\n${s.body.replace(/^::diagram.*$/gm, "").replace(/\n{3,}/g, "\n\n").trim()}${(s.related || []).length ? `\n\n## Related work\n\n${s.related.map((r) => `- [${r}](${SITE.url}/work/${r}/)`).join("\n")}` : ""}\n\n---\n\n${s.disclosure}\n\nAuthor: ${SITE.name} · ${studyUrl(s)}\n`;

/* ───────────────────────────── main ───────────────────────────── */

async function main() {
  // Invariant: the footer version, the public changelog, and the dev changelog must agree.
  // Fail the build loudly rather than ship a footer version that doesn't match the changelog.
  const changelogMdLatest = (await readFile(p("CHANGELOG.md"), "utf8")).match(/^##\s+(\d+\.\d+\.\d+)\b/m)?.[1];
  if (CHANGELOG[0].version !== SITE.version || changelogMdLatest !== SITE.version) {
    throw new Error(`Version mismatch — SITE.version=${SITE.version}, content/changelog.mjs=${CHANGELOG[0].version}, CHANGELOG.md=${changelogMdLatest}. All three must match (see tools/changelog-test.mjs).`);
  }

  const { css: tokensCss, tokens } = await buildTokens();
  const tokensVersion = tokens.$extensions?.["com.jessysiete"]?.version;
  if (tokensVersion !== SITE.version) {
    throw new Error(`Version mismatch — SITE.version=${SITE.version}, design-system/tokens.json=${tokensVersion}. The design-system version is bumped with the site (see tools/changelog-test.mjs).`);
  }
  setStyles(tokens);
  const { execFileSync } = await import("node:child_process");
  const contrastMd = execFileSync(process.execPath, [p("tools/contrast.mjs"), "--published"], { encoding: "utf8" });
  const pairs = JSON.parse(execFileSync(process.execPath, [p("tools/contrast.mjs"), "--published", "--summary"], { encoding: "utf8" }));
  const total = (k) => Object.values(pairs).reduce((n, x) => n + x[k], 0);
  const contrast = { text: total("text"), aaa: total("aaa"), darkText: pairs["teletype-dark"].text, darkAaa: pairs["teletype-dark"].aaa, looks: pairs };
  for (const [id, x] of Object.entries(pairs)) if (id.endsWith("-light") && x.aaa * 2 >= x.text) throw new Error(`/system/source/ says light modes reach AAA on fewer than half of their pairs, but ${id} reaches it on ${x.aaa} of ${x.text}. Update content/system.mjs.`);
  const studies = await loadStudies();
  workIndexJson = workIndexIsland(studies);
  const kit = await loadKit();
  const siteCss = await readFile(p("src/site.css"), "utf8");
  // Inline the shared pure helper (strip its `export`) so both the served file and the
  // single-file artifact ship it without an import; it stays one source, tested separately.
  const inlineMod = async (f) => (await readFile(p(f), "utf8")).replace(/^export\s+/gm, "");
  consentJs = (await inlineMod("src/consent.mjs")).replace(/^\s*\/\/.*\n/gm, "").replace(/\n{2,}/g, "\n");
  const siteJs = `${await inlineMod("src/nav-active.mjs")}\n${await inlineMod("src/palette-filter.mjs")}\n${await inlineMod("src/reading-progress.mjs")}\n${await inlineMod("src/version-order.mjs")}\n${await inlineMod("src/contrast-math.mjs")}\n${await readFile(p("src/site.js"), "utf8")}`;

  const pagesMeta = {
    home: { title: SITE.title, description: SITE.description, path: "/" },
    design: { title: "Design System · Jessica Mendez", description: "JS7, the design system behind jessysiete.com: one token set behind two styles, Teletype and Geometric, each in dark and light mode, with computed contrast and documented components.", path: "/system/design/" },
    kit: { title: "Design System Kit · Jessica Mendez", description: "Live component cards from the JS7 design system kit, rendered in the Teletype and Geometric styles, in dark and light mode, with each component's contract.", path: "/system/design/kit/" },
    agents: { title: "AI Agents · Jessica Mendez", description: "The five AI agents that help plan, document and maintain jessysiete.com: what each one does, what none of them may do, and where a person approves the work.", path: "/system/agents/" },
    history: { title: "Site History · Jessica Mendez", description: "How jessysiete.com grew from a one-page contact card in August 2024 to the platform it is today: five versions, with dates and desktop and phone screenshots.", path: "/system/history/" },
    source: { title: "Source Code · Jessica Mendez", description: "A few favorite pieces of the code behind jessysiete.com, copied from the real files at each build, with a link to the full source on GitHub.", path: "/system/source/" },
    changelog: { title: "Changelog · Jessica Mendez", description: "Every update to jessysiete.com and the JS7 design system behind it, newest first: new releases, improvements and fixes written in plain language, with the current site version.", path: "/changelog/" },
    privacy: { title: "Privacy · Jessica Mendez", description: "What jessysiete.com collects with Google Analytics, which cookies it uses, how long the data is kept, how to turn analytics off, and who to contact.", path: "/privacy/" },
  };
  const ldHome = graph(ldWebsite(), ldPerson(), { "@type": "ProfilePage", "@id": `${SITE.url}/#profile`, url: `${SITE.url}/`, name: SITE.title, mainEntity: { "@id": PERSON_ID }, dateModified: today, isPartOf: { "@id": `${SITE.url}/#website` } }, { "@type": "ItemList", name: "Selected work", itemListElement: studies.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: studyUrl(s), name: s.title })) });
  const ldStudy = (s) => graph(ldWebsite(), ldPerson(), { "@type": "Article", "@id": `${studyUrl(s)}#article`, headline: s.title, alternativeHeadline: s.subtitle, description: s.description, abstract: paras(s.lede).join(" "), url: studyUrl(s), author: { "@id": PERSON_ID }, publisher: { "@id": PERSON_ID }, datePublished: today, dateModified: today, inLanguage: SITE.lang, genre: s.type, keywords: s.tags.join(", "), about: s.layers.map((l) => ({ "@type": "Thing", name: l })), isPartOf: { "@id": `${SITE.url}/#website` } }, crumbs([["Home", "/"], ["Work", "/#work"], [s.title, `/work/${s.slug}/`]]));
  const ldDesign = graph(ldWebsite(), ldPerson(), { "@type": "TechArticle", headline: "JS7: the design system behind this site", description: pagesMeta.design.description, url: `${SITE.url}/system/design/`, author: { "@id": PERSON_ID }, dateModified: today, proficiencyLevel: "Expert" }, crumbs([["Home", "/"], ["System", "/system/"], ["Design system", "/system/design/"]]));
  const ldKit = graph(ldWebsite(), ldPerson(), { "@type": "TechArticle", headline: "Design system kit: live component cards", description: pagesMeta.kit.description, url: `${SITE.url}/system/design/kit/`, author: { "@id": PERSON_ID }, isPartOf: { "@id": `${SITE.url}/#website` } }, crumbs([["Home", "/"], ["System", "/system/"], ["Design system", "/system/design/"], ["Kit", "/system/design/kit/"]]));
  const ldChangelog = graph(ldWebsite(), ldPerson(), { "@type": "CollectionPage", "@id": `${SITE.url}/changelog/#page`, url: `${SITE.url}/changelog/`, name: "Changelog", description: pagesMeta.changelog.description, dateModified: CHANGELOG[0].date, author: { "@id": PERSON_ID }, isPartOf: { "@id": `${SITE.url}/#website` } }, crumbs([["Home", "/"], ["Changelog", "/changelog/"]]));

  const ldPart = (id, name) => graph(ldWebsite(), ldPerson(), { "@type": "WebPage", "@id": `${SITE.url}${pagesMeta[id].path}#page`, url: `${SITE.url}${pagesMeta[id].path}`, name, description: pagesMeta[id].description, author: { "@id": PERSON_ID }, isPartOf: { "@id": `${SITE.url}/#website` } }, crumbs([["Home", "/"], ["System", "/system/"], [name, pagesMeta[id].path]]));
  const ldPrivacy = graph(ldWebsite(), ldPerson(), { "@type": "WebPage", "@id": `${SITE.url}/privacy/#page`, url: `${SITE.url}/privacy/`, name: "Privacy", description: pagesMeta.privacy.description, dateModified: SITE.privacyUpdated, author: { "@id": PERSON_ID }, isPartOf: { "@id": `${SITE.url}/#website` } }, crumbs([["Home", "/"], ["Privacy", "/privacy/"]]));

  /* production site */
  const S = linker("site");
  const out = p("dist");
  await rm(out, { recursive: true, force: true });
  await mkdir(join(out, "assets"), { recursive: true });
  await mkdir(join(out, "design-system"), { recursive: true });
  const write = async (rel, content) => { await mkdir(dirname(join(out, rel)), { recursive: true }); await writeFile(join(out, rel), content); };
  const urls = [["/", "1.0"], ...studies.map((s) => [`/work/${s.slug}/`, "0.8"]), ["/system/", "0.6"], ["/system/design/", "0.5"], ["/system/design/kit/", "0.4"], ["/system/agents/", "0.5"], ["/system/history/", "0.4"], ["/system/source/", "0.4"], ["/changelog/", "0.4"], ["/privacy/", "0.2"]];
  const parts = HUB_PARTS.filter((x) => urls.some(([u]) => u === x.href));
  const shell = (id, inner, path) => `${header(S, id)}<main id="main" tabindex="-1">${withShapes(inner)}</main>${footer(S, path)}`;

  await write("index.html", doc({ L: S, ...pagesMeta.home, alt: "/llms.txt", ld: ldHome, body: shell("home", homeView(S, studies), "~") }));
  for (const s of studies) {
    await write(`work/${s.slug}/index.html`, doc({ L: S, title: `${s.title} · ${SITE.name}`, description: s.description, path: `/work/${s.slug}/`, alt: `/work/${s.slug}/index.md`, ogType: "article", ld: ldStudy(s), body: shell("work", studyView(S, s, studies), `~/work/${s.slug}`) }));
    await write(`work/${s.slug}/index.md`, studyMd(s));
  }
  await write("system/design/index.html", doc({ L: S, ...pagesMeta.design, previews: true, alt: "/design-system/README.md", ld: ldDesign, body: shell("system", withSectionMenu(systemDesignView(S, tokens, contrastMd), parts, "/system/design/"), "~/system/design") }));
  await write("system/design/kit/index.html", doc({ L: S, ...pagesMeta.kit, alt: "/system/design/kit/README.md", ld: ldKit, body: shell("system", withSectionMenu(kitView(S, kit), parts, "/system/design/kit/"), "~/system/design/kit") }));
  await cp(p(KIT_DIR), join(out, "system/design/kit"), { recursive: true, filter: (f) => !f.endsWith(".html") });
  await write("system/agents/index.html", doc({ L: S, ...pagesMeta.agents, alt: "/llms.txt", ld: ldPart("agents", "AI agents"), body: shell("system", withSectionMenu(agentsView(S), parts, "/system/agents/"), "~/system/agents") }));
  await write("system/history/index.html", doc({ L: S, ...pagesMeta.history, alt: "/llms.txt", ld: ldPart("history", "Site history"), body: shell("system", withSectionMenu(historyView(S), parts, "/system/history/"), "~/system/history") }));
  await write("system/source/index.html", doc({ L: S, ...pagesMeta.source, alt: "/llms.txt", ld: ldPart("source", "Source code"), body: shell("system", withSectionMenu(sourceView(S, await Promise.all(SNIPPETS.map(loadSnippet)), { contrast, terminal: terminalExamples(studies) }), parts, "/system/source/"), "~/system/source") }));
  await write("changelog/index.html", doc({ L: S, ...pagesMeta.changelog, alt: "/changelog/index.md", ld: ldChangelog, body: shell("system", withSectionMenu(changelogView(S), parts, "/changelog/"), "~/changelog") }));
  await write("changelog/index.md", changelogMd());
  await write("privacy/index.html", doc({ L: S, ...pagesMeta.privacy, alt: "/llms.txt", ld: ldPrivacy, body: shell("privacy", privacyView(S), "~/privacy") }));
  await write("404.html", doc({ L: S, title: "Not found · Jessica Mendez", description: "This path does not exist on jessysiete.com. Head back to the home page to see the work and the design system.", path: "/404.html", alt: "/llms.txt", ld: "", body: shell("", `<section class="band"><div class="page"><div class="window">${chromeBar("bash")}<div class="window-body term"><p class="mono">jessica@jessysiete:~$ cd <span data-404-path></span></p><p class="mono error-text">bash: no such file or directory</p><h1 class="h1">404</h1><p><a class="btn btn-primary" href="/">cd ~</a></p></div></div></div></section>`, "~/404") }).replace('content="index, follow', 'content="noindex, follow'));

  const hub = { title: "How This Site Is Built · Jessica Mendez", description: `How jessysiete.com is planned, built and released in public. Start here for each part: ${parts.map((x) => x.name.toLowerCase().replace(/\bai\b/, "AI")).join(", ")}.`, path: "/system/" };
  const ldHub = graph(ldWebsite(), ldPerson(), { "@type": "CollectionPage", "@id": `${SITE.url}/system/#page`, url: `${SITE.url}/system/`, name: "How this site is built", description: hub.description, dateModified: today, author: { "@id": PERSON_ID }, isPartOf: { "@id": `${SITE.url}/#website` }, hasPart: parts.map((x) => ({ "@type": "WebPage", name: x.name, url: `${SITE.url}${x.href}` })) }, crumbs([["Home", "/"], ["System", "/system/"]]));
  await write("system/index.html", doc({ L: S, ...hub, alt: "/llms.txt", ld: ldHub, body: shell("system", withSectionMenu(hubView(S, parts), parts, "/system/"), "~/system") }));

  await write("assets/site.css", siteCss);
  await write("assets/site.js", siteJs);
  await write("design-system/tokens.css", tokensCss);
  await write("design-system/tokens.json", JSON.stringify(tokens, null, 2));
  for (const f of ["README.md", "Accessibility.md", "Motion.md", "Handoff.md", "Components.md", "Teletype.md", "Geometric.md"]) await cp(p("design-system", f), join(out, "design-system", f)).catch(() => {});
  await cp(p("static"), out, { recursive: true });

  await write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, pr]) => `  <url><loc>${SITE.url}${u}</loc><lastmod>${today}</lastmod><priority>${pr}</priority></url>`).join("\n")}\n</urlset>\n`);
  await write("llms.txt", llmsTxt(studies));
  await write("llms-full.txt", `# ${SITE.name}: full case studies\n\n${SITE.headline}\n\n${studies.map(studyMd).join("\n\n")}`);
  await write("robots.txt", (await readFile(p("static/robots.txt"), "utf8")).replace("{{SITE}}", SITE.url));

  /* single-file sandbox bundle (artifact): opt-in with ARTIFACT=1 (npm run artifact) */
  if (process.env.ARTIFACT) {
  const B = linker("bundle");
  const views = [
    `<div data-view="top" data-path="~">${withShapes(homeView(B, studies))}</div>`,
    ...studies.map((s) => `<div data-view="${s.slug}" data-path="~/work/${s.slug}">${withShapes(studyView(B, s, studies))}</div>`),
    `<div data-view="system" data-path="~/system">${withShapes(systemDesignView(B, tokens, contrastMd))}</div>`,
  ].join("\n");
  const bundleBody = `${header(B, "home")}<main id="main" tabindex="-1">${views}</main>${footer(B, "~")}`;
  await mkdir(p("artifact"), { recursive: true });
  await writeFile(p("artifact/index.html"), doc({ L: B, title: "Jessica Mendez Portfolio", description: SITE.description, path: "/", alt: "", previews: true, ld: ldHome, body: bundleBody, css: `${tokensCss}\n${siteCss}`, js: siteJs }));
  }

  const count = (await readdir(out, { recursive: true })).length;
  console.log(`built ${studies.length} studies · ${count} files in dist/${process.env.ARTIFACT ? " · artifact/index.html" : ""} · ${today}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
