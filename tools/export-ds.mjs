#!/usr/bin/env node
// export-ds.mjs — writes the JS7 meta design system (the portfolio's "backend view")
// into design-system-export/project/ from the same sources the site is built from:
//
//   design-system/tokens.json ─┬─► design-system-export/project/tokens.json       (4 flattened themes)
//   src/site.css ──────────────┴─► design-system-export/project/components/bundle.css
//   design-system/*.md ──────────► design-system-export/project/*.md               (copied)
//
// Component cards (components/*/preview.html + README.md), the cover, README.md,
// design-system.json and assets/ are hand-authored and never overwritten here.
import { readFile, writeFile, mkdir, cp } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "design-system-export", "project");
const p = (...s) => join(ROOT, ...s);
const t = JSON.parse(await readFile(p("design-system/tokens.json"), "utf8"));
const pkg = JSON.parse(await readFile(p("package.json"), "utf8"));
const X = "com.jessysiete";
const META = t.$extensions[X];
const reg = (r) => META.registerMeta[r];
// Registers marked `published: false` stay out of the kit.
const REGISTERS = META.registers.filter((r) => reg(r).published !== false);
// Pin to the author's timezone so CI (which runs in UTC) doesn't report a day ahead.
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

/* ── themes: each register's home mode first (nightshift-dark, nightshift-light, boardroom-light, boardroom-dark) ── */
const THEMES = REGISTERS.flatMap((r) => {
  const home = reg(r).home || META.modes[0];
  return [home, ...META.modes.filter((m) => m !== home)].map((mode) => ({ id: `${r}-${mode}`, register: r, mode, name: `${reg(r).label} · ${mode}` }));
});
const chain = (r) => { const c = []; for (let x = r; x; x = reg(x).inherits) c.unshift(x); return c; };
const pick = (group, r) => Object.assign({}, ...chain(r).map((x) => t[group][x] || {}));
const colorOf = (tok, mode) => (mode === "dark" ? tok.$extensions[X].dark : tok.$value);
const colors = (th) => Object.fromEntries(Object.entries(pick("color", th.register)).map(([k, v]) => [k, colorOf(v, th.mode)]));
const resolveVars = (v, th) => { const c = colors(th); return String(v).replace(/var\(--color-([a-z0-9-]+)\)/g, (m, k) => c[k] || m); };
const fontCss = (v) => v.map((f) => (/\s/.test(f) && !f.startsWith("-") ? `"${f}"` : f)).join(", ");

/* ── tokens.json in the viewer's format ── */
const roles = [...new Set(REGISTERS.flatMap((r) => Object.keys(pick("color", r))))];
const usage = (k) => {
  const d = REGISTERS.map((r) => [reg(r).label, t.color[r]?.[k]?.$description]).filter(([, s]) => s);
  return [...new Set(d.map(([, s]) => s))].length === 1 ? d[0][1] : d.map(([n, s]) => `${n}: ${s}`).join(" ");
};
const perTheme = (fn) => Object.fromEntries(THEMES.map((th) => [th.id, fn(th)]));
const flat = (v) => { const vals = Object.values(v); return vals.every((x) => x === vals[0]) ? vals[0] : v; };
const shapeTok = (k, use) => ({ name: k, value: flat(perTheme((th) => resolveVars(pick("shape", th.register)[k].$value, th))), usage: use || REGISTERS.map((r) => `${reg(r).label}: ${t.shape[r][k]?.$description || t.shape[r][k]?.$value}`).join(" ") });

const families = {};
const famKey = (r, k) => (r === REGISTERS[0] ? k : `${r}-${k}`);
for (const r of REGISTERS) for (const [k, v] of Object.entries(t.font[r])) families[famKey(r, k)] = fontCss(v.$value);
const typeStyle = (name, size, lh, weight, tracking, sample, use) => ({ name, fontSize: size, lineHeight: lh, fontWeight: weight, ...(tracking ? { letterSpacing: tracking } : {}), sample, usage: use });
const max = (v) => v.match(/([\d.]+rem)\)?$/)?.[1] || v;
const b = (r, k) => t.behavior[r][k].$value;
const [V1, V2] = REGISTERS;
const groups = [
  { name: `Display · ${reg(V1).label}`, family: "display", styles: [
    typeStyle("display", max(t.type.display.$value), +b(V1, "display-leading"), +b(V1, "display-weight"), b(V1, "display-tracking"), "Jessica Mendez", `Hero name only. Fluid: ${t.type.display.$value}; the max is shown. Phosphor with a pink RGB-split shadow and green bloom at night.`),
    typeStyle("h1", max(t.type.h1.$value), +b(V1, "display-leading"), +b(V1, "display-weight"), b(V1, "display-tracking"), "~/work/inbox-insight", `Page title. Fluid: ${t.type.h1.$value}.`),
    typeStyle("h2", max(t.type.h2.$value), +b(V1, "display-leading"), +b(V1, "display-weight"), b(V1, "display-tracking"), "## Selected work", "Section heading, prefixed '## ' in Hot Wire pink."),
    typeStyle("h3", t.type.h3.$value, 1.25, +b(V1, "display-weight"), b(V1, "display-tracking"), "Inbox Insight", "Card and window titles."),
  ] },
  { name: `Display · ${reg(V2).label}`, family: famKey(V2, "display"), styles: [
    typeStyle(`${V2}-display`, `${(4.5 * b(V2, "display-scale")).toFixed(2)}rem`, +b(V2, "display-leading"), +b(V2, "display-weight"), b(V2, "display-tracking"), "Jessica Mendez", "Unbounded at 84% of the display size. Chrome lettering: readout-hi/readout-lo gradient clipped to the text, soft pink drop shadow."),
    typeStyle(`${V2}-h1`, `${(3.25 * b(V2, "display-scale")).toFixed(2)}rem`, +b(V2, "display-leading"), +b(V2, "display-weight"), b(V2, "display-tracking"), "Inbox → Insight", "Page title, sentence case."),
    typeStyle(`${V2}-h2`, `${(2.125 * b(V2, "display-scale")).toFixed(2)}rem`, +b(V2, "display-leading"), +b(V2, "display-weight"), b(V2, "display-tracking"), "✦ Selected work", "Section heading, prefixed '✦ ' in Power Pink."),
  ] },
  { name: `Text · ${reg(V1).label}`, family: "body", styles: [
    typeStyle("body-lg", t.type["body-lg"].$value, 1.55, 400, null, "I design products and the systems behind them.", "Lead paragraphs, max 62ch."),
    typeStyle("body", t.type.body.$value, 1.6, 400, null, "Plain, technical, first-person, short sentences.", "Running prose, 17px, max 68ch."),
    typeStyle("body-sm", t.type["body-sm"].$value, 1.45, 400, null, "Captions, table cells, notes.", "Table cells, card ledes, readout labels, footer."),
  ] },
  { name: `Text · ${reg(V2).label}`, family: famKey(V2, "body"), styles: [
    typeStyle(`${V2}-body-lg`, t.type["body-lg"].$value, 1.55, 400, null, "I design products and the systems behind them.", "Lead paragraphs in Plus Jakarta Sans."),
    typeStyle(`${V2}-body`, t.type.body.$value, 1.6, 400, null, "Plain, technical, first-person, short sentences.", "Running prose, 17px, max 68ch."),
    typeStyle(`${V2}-label`, t.type.label.$value, 1.3, 600, b(V2, "label-tracking"), "REQUEST TITLE", "Table heads, field labels, context labels: tracked uppercase."),
  ] },
  { name: "UI & code", family: "mono", styles: [
    typeStyle("label", t.type.label.$value, 1.3, 500, null, "~/work · 4 procs", "Nightshift UI: chrome, chips, buttons, status line. The 13px floor."),
    typeStyle("code", "0.875rem", 1.55, 400, null, "npm run build", "Code and ids in both registers."),
  ] },
  { name: "Readouts", family: "readout", styles: [
    typeStyle("readout", max(t.type.readout.$value), 0.95, 400, null, "+47%", "Nightshift: VT323 phosphor numerals. Metrics only."),
    typeStyle(`${V2}-readout`, `${(3.75 * b(V2, "readout-scale")).toFixed(2)}rem`, 0.95, +b(V2, "readout-weight"), "-0.03em", "+47%", "Boardroom: chrome-gradient Unbounded numerals (family boardroom-readout)."),
  ] },
];

const dsTokens = {
  name: META.system,
  version: 2,
  meta: {
    source: "local",
    repo: `mission-control-portfolio (${pkg.name} ${pkg.version})`,
    ref: "working tree",
    paths: { tokens: ["design-system/tokens.json", "design-system/tokens.css", "src/site.css"], fonts: ["design-system/tokens.json ($extensions.fonts, Google Fonts)"], assets: ["static/favicon.svg", "static/favicon-boardroom.svg"], docs: ["design-system/*.md"] },
    generator: "tools/export-ds.mjs",
    synced: today,
  },
  color: {
    themes: THEMES.map(({ id, name }) => ({ id, name })),
    tokens: roles.map((k) => ({ name: `color-${k}`, value: perTheme((th) => colors(th)[k]), usage: usage(k) })),
  },
  type: { fonts: [META.fonts], families, groups },
  spacing: { tokens: Object.entries(t.space).filter(([k]) => !k.startsWith("$")).map(([k, v]) => ({ name: `space-${k}`, value: v.$value, usage: v.$description || `${parseFloat(v.$value) * 16}px on the 4px base.` })) },
  radius: { tokens: ["radius", "radius-sm", "radius-pill"].map((k) => shapeTok(k)) },
  shadow: { tokens: ["shadow", "shadow-raised"].map((k) => shapeTok(k)) },
  border: { tokens: ["border-width", "border-strong"].map((k) => shapeTok(k)) },
};

/* ── bundle.css: per-theme tokens + site.css retargeted from data-style to data-theme ── */
const block = (th) => {
  const c = colors(th);
  const lines = [
    `  color-scheme: ${th.mode};`,
    ...Object.entries(c).map(([k, v]) => `  --color-${k}: ${v};`),
    ...Object.entries(pick("font", th.register)).map(([k, v]) => `  --font-${k}: ${fontCss(v.$value)};`),
    ...Object.entries(pick("shape", th.register)).map(([k, v]) => `  --${k}: ${v.$value};`),
    ...Object.entries(pick("behavior", th.register)).filter(([k]) => !k.startsWith("$")).map(([k, v]) => `  --${k}: ${v.$value};`),
  ];
  return `${th.id === THEMES[0].id ? ":root, " : ""}[data-theme="${th.id}"] {\n${lines.join("\n")}\n}`;
};
const bez = (v) => `cubic-bezier(${v.join(", ")})`;
const shared = [
  ...Object.entries(t.space).filter(([k]) => !k.startsWith("$")).map(([k, v]) => `  --space-${k}: ${v.$value};`),
  ...Object.entries(t.type).map(([k, v]) => `  --text-${k}: ${v.$value};`),
  ...Object.entries(t.motion).map(([k, v]) => `  --${k}: ${Array.isArray(v.$value) ? bez(v.$value) : v.$value};`),
].join("\n");
let siteCss = await readFile(p("src/site.css"), "utf8");
for (const r of REGISTERS) siteCss = siteCss.replaceAll(`[data-style="${r}"]`, `[data-theme^="${r}"]`);
siteCss = siteCss.replaceAll("[data-style]", "[data-theme]");
const bundle = `@import url("${META.fonts}");
/* ${META.system} — component stylesheet for the meta design system. GENERATED by tools/export-ds.mjs; do not edit.
   Themes (data-theme on any element): ${THEMES.map((th) => th.id).join(", ")}.
   Layer "tokens" carries every theme's flattened tokens; the rest is src/site.css with its
   [data-style="…"] register selectors retargeted to [data-theme^="…"]. */
@layer tokens, reset, base, layout, components, diagrams, utilities;
@layer tokens {
:root, [data-theme] {
${shared}
}
${THEMES.map(block).join("\n")}
@media (prefers-reduced-motion: reduce) {
  :root, [data-theme] { --duration-micro: 0ms; --duration-fast: 0ms; --duration-standard: 0ms; --duration-complex: 0ms; --duration-type: 0ms; --duration-sheen: 0ms; }
}
}

${siteCss}`;

await mkdir(join(OUT, "components"), { recursive: true });
await writeFile(join(OUT, "tokens.json"), JSON.stringify(dsTokens, null, 1) + "\n");
await writeFile(join(OUT, "components", "bundle.css"), bundle);
const docs = ["Accessibility.md", "Components.md", "Handoff.md", "Motion.md", "Nightshift.md", "Boardroom.md"];
for (const f of docs) await cp(p("design-system", f), join(OUT, f));
console.log(`ds: ${THEMES.length} themes · ${roles.length} colors · ${docs.length} docs → design-system-export/project/`);
