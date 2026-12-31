// Computes the WCAG 2.x contrast matrix for every style × mode from
// design-system/tokens.json. `node tools/contrast.mjs` prints Markdown;
// `--check` exits 1 if any required pair misses its floor (used by `npm test`).
// `--summary` prints how many text pairs reach AAA, and every pair's colors, as JSON, for /system/source/.
// `--published` prints only what /system/design/ shows: no style marked `published: false`, and no
// pair marked check-only. `--check` always covers everything.
//
// Styles, their labels, inheritance, fills and glass settings are read from
// $extensions["com.jessysiete"] — nothing here names a style.
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { hex, ratio } from "../src/contrast-math.mjs";
export { ratio };

const tokens = JSON.parse(await readFile(new URL("../design-system/tokens.json", import.meta.url), "utf8"));
const META = tokens.$extensions["com.jessysiete"];
const PUBLISHED = process.argv.includes("--published");
const meta = (style) => META.styleMeta?.[style] || {};
const STYLES = META.styles.filter((r) => !PUBLISHED || meta(r).published !== false);
/** The modes a style has values for: all of them, unless styleMeta narrows it (`modes: ["dark"]`). */
export const modesOf = (style) => meta(style).modes || META.modes;

const toHex = (rgb) => "#" + rgb.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
/** `top` at `alpha` (0–1) composited over the opaque `under`. */
export const over = (top, alpha, under) => { const t = hex(top), u = hex(under); return toHex(t.map((v, i) => v * alpha + u[i] * (1 - alpha))); };

export function resolve(style, mode) {
  const chain = [];
  for (let r = style; r; r = meta(r).inherits) chain.unshift(r);
  const out = {};
  for (const id of chain) for (const [k, t] of Object.entries(tokens.color[id])) out[k] = mode === "dark" ? t.$extensions["com.jessysiete"].dark : t.$value;
  return out;
}

// [foreground, background, floor, note, check-only?]
const PAIRS = [
  ["text", "bg", 4.5, "body"],
  ["text", "surface", 4.5, "body on windows"],
  ["text-secondary", "bg", 4.5, "secondary"],
  ["text-secondary", "surface", 4.5, "secondary on windows"],
  ["text-secondary", "surface-sunken", 4.5, "secondary in wells, table heads"],
  ["text-muted", "surface", 3, "labels ≥ large / non-essential"],
  ["text-muted", "surface", 4.5, "a part that's coming soon, in the System menu", true],
  ["text-muted", "bg", 4.5, "the same, in the narrow System menu and on the System page", true],
  ["chrome-text", "chrome", 4.5, "title bars"],
  ["chrome-text", "chrome-hi", 4.5, "title bar, highlight stop"],
  ["chrome-text", "chrome-lo", 4.5, "title bar, shadow stop"],
  ["link", "bg", 4.5, "links"],
  ["link", "surface", 4.5, "links on windows"],
  ["text-on-accent", "primary", 4.5, "primary button"],
  ["text-on-accent", "primary-hover", 4.5, "primary button, hover", true],
  ["text-on-secondary", "secondary", 4.5, "selection bar, chips on"],
  ["primary", "surface", 3, "caret, meters, UI"],
  ["primary-text", "bg", 4.5, "accent text: prompts, markers"],
  ["primary-text", "surface", 4.5, "accent text on windows"],
  ["primary-on-chrome", "chrome", 4.5, "accent on chrome: wordmark, status"],
  ["secondary-text", "bg", 4.5, "pink/lilac text"],
  ["secondary-text", "surface", 4.5, "pink/lilac text on windows"],
  ["secondary-text", "surface-sunken", 4.5, "pink/lilac text in wells, 88×31"],
  ["secondary-on-chrome", "chrome", 4.5, "secondary accent on chrome: wordmark [@]"],
  ["readout-hi", "bg", 3, "readout / display gradient, highlight stop (large)"],
  ["readout-lo", "bg", 3, "readout / display gradient, shadow stop (large)"],
  ["readout-hi", "surface", 3, "readout gradient on windows, highlight stop"],
  ["readout-lo", "surface", 3, "readout gradient on windows, shadow stop"],
  ["border", "bg", 3, "UI boundary"],
  ["border", "surface", 3, "UI boundary on windows"],
  ["focus-ring", "bg", 3, "focus"],
  ["focus-ring", "surface", 3, "focus on windows"],
  ["warning", "surface", 4.5, "status text"],
  ["info", "surface", 4.5, "status text"],
  ["success", "surface", 4.5, "status text"],
  ["error", "surface", 4.5, "status text"],
];
// Text that can sit on glass: checked on the glass composite over every backdrop stop.
const ON_GLASS = [["text", 4.5], ["text-secondary", 4.5], ["link", 4.5], ["primary-text", 4.5], ["primary-on-chrome", 4.5], ["chrome-text", 4.5], ["border", 3]];
// Text that can sit on the bare page over a backdrop bloom.
const ON_MESH = [["text", 4.5], ["text-secondary", 4.5], ["link", 4.5], ["readout-hi", 3], ["readout-lo", 3]];
const SECTIONS = ["section-home", "section-work", "section-system", "section-about", "section-skills"];

const verdict = (r, floor) => (r >= 7 ? "AAA" : r >= 4.5 ? "AA" : r >= 3 ? "AA-large / UI" : "FAIL") + (r < floor ? " ✗" : "");
const short = (h) => h.slice(0, 7);

let failures = 0;
const problems = [];
const lines = [];
const summary = {}; // per style and mode: how many text pairs there are, and how many reach AAA
let counts;
const row = (label, fg, bg, floor) => {
  const r = ratio(fg, bg);
  if (floor === 4.5) { counts.text++; if (r >= 7) counts.aaa++; }
  if (r < floor) failures++;
  lines.push(`| ${label} | ${short(fg)} / ${short(bg)} | ${r.toFixed(1)}:1 | ${verdict(r, floor)} |`);
};
for (const style of STYLES) {
  const m = meta(style);
  // A one-mode style repeats its value in both slots. A different value in the unused slot is a
  // mode nobody has declared, so nothing would check it.
  if (modesOf(style).length === 1) for (const [k, t] of Object.entries(tokens.color[style])) {
    if (t.$value !== t.$extensions["com.jessysiete"].dark) problems.push(`${style}: ${k} has separate light and dark values, but styleMeta.modes is [${modesOf(style)}]`);
  }
  for (const mode of modesOf(style)) {
    const c = resolve(style, mode);
    counts = summary[`${style}-${mode}`] = { label: `${m.label || style} · ${mode[0].toUpperCase()}${mode.slice(1)}`, text: 0, aaa: 0, pairs: Object.fromEntries(PAIRS.map(([fg, bg]) => [`${fg}/${bg}`, [short(c[fg] || ""), short(c[bg] || "")]])) };
    lines.push(`\n### ${m.label || style} · ${mode}\n`, "| Pair | Values | Ratio | Verdict |", "|---|---|---|---|");
    for (const k of new Set([...PAIRS.flatMap(([fg, bg]) => [fg, bg]), ...SECTIONS])) if (!c[k]) problems.push(`${style} · ${mode}: no value for ${k}, so its pairs can't be checked`);
    for (const [fg, bg, floor, note, checkOnly] of PAIRS) if (c[fg] && c[bg] && !(PUBLISHED && checkOnly)) row(`\`${fg}\` on \`${bg}\` (${note})`, c[fg], c[bg], floor);
    for (const s of SECTIONS) if (c[s]) row(`\`${s}\` on \`bg\` (indicator)`, c[s], c.bg, 3);
    // `sectionTabs`: the style fills the menu's current tab with the section's color, so text sits on it.
    if (m.sectionTabs) for (const s of SECTIONS) if (c[s]) row(`\`chrome-text\` on \`${s}\` (current menu tab)`, c["chrome-text"], c[s], 4.5);
    const stops = ["bg", "mesh-1", "mesh-2", "mesh-3"].filter((k, i, a) => c[k] && a.findIndex((j) => c[j] === c[k]) === i);
    for (const s of stops.filter((k) => k !== "bg")) for (const [fg, floor] of ON_MESH) row(`\`${fg}\` on \`${s}\` bloom (bare page)`, c[fg], c[s], floor);
    const alpha = m.glass?.[mode];
    if (alpha) {
      for (const s of stops) {
        const glass = over(c.surface, alpha, c[s]);
        for (const [fg, floor] of ON_GLASS) row(`\`${fg}\` on glass over \`${s}\` (surface @ ${Math.round(alpha * 100)}%)`, c[fg], glass, floor);
      }
    }
    const gloss = m.gloss?.[mode];
    if (gloss) {
      // The gloss band peaks at the top edge; text sits at mid-height where it is at most half strength.
      const mid = over("#ffffff", gloss / 2, c.primary);
      row(`\`text-on-accent\` on glossy \`primary\` (gloss ${Math.round((gloss / 2) * 100)}% at text height)`, c["text-on-accent"], mid, 4.5);
    }
  }
}

// tools/check.mjs imports the helpers above; only a direct run prints or exits.
if (process.argv[1] !== fileURLToPath(import.meta.url)) {
  // imported
} else if (process.argv.includes("--check")) {
  console.log(failures ? `contrast: ${failures} pair(s) below floor` : problems.length ? "contrast: tokens can't be fully checked" : `contrast: all pairs pass (${STYLES.map((r) => `${r}: ${modesOf(r).join(" + ")}`).join(", ")})`);
  if (failures) console.log(lines.filter((l) => l.includes("✗")).join("\n"));
  if (problems.length) console.log(problems.join("\n"));
  process.exit(failures || problems.length ? 1 : 0);
} else if (process.argv.includes("--summary")) {
  console.log(JSON.stringify(summary));
} else {
  console.log(lines.join("\n"));
  console.log(`\n_${failures ? failures + " pair(s) below floor" : "All required pairs meet their floor."}_`);
}
