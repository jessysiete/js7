#!/usr/bin/env node
// export-figma.mjs — writes design-system/figma/: one token file per style and mode, in the format
// Figma's own variable import reads. `npm run build` runs it; `npm run figma` also lists what it leaves out.
//
//   design-system/tokens.json ──► design-system/figma/<style>-<mode>.tokens.json
//
// A variable's name is the token's path in tokens.json without the style: color.teletype.bg → color/bg.
// So every file has the same names, and importing a file again updates the same variables.
// The import takes px, seconds, one font name and sRGB color objects. It does not take rem, ms,
// font stacks or hex strings: https://help.figma.com/hc/en-us/articles/15343816063383
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const X = "com.jessysiete";
export const OUT = new URL("../design-system/figma/", import.meta.url);

/** Fluid sizes have no fixed value, so each becomes two variables: `h1` at the desktop width, `h1-phone` at the phone width. */
export const WIDTHS = { "": 1440, "-phone": 390 };

/** Tokens no Figma variable can stand in for, by path without the style. The test fails on one that is neither here nor exported. */
const MULTIPLIER = "a multiplier; Figma has no property that takes one";
const KEYWORD = "a CSS keyword; set it on the layer or text style";
export const LEFT_OUT = {
  "shape/shadow": "several values in one; make it an effect style",
  "shape/shadow-raised": "several values in one; make it an effect style",
  "space/measure": "68ch depends on the font; about 68 characters a line",
  "motion/ease-standard": "a curve; type it into the prototype's custom easing",
  "motion/ease-emphasized": "a curve; type it into the prototype's custom easing",
  "behavior/display-transform": KEYWORD,
  "behavior/display-stretch": "a percentage of the font's width; 100% in both styles",
  "behavior/display-tracking": "em depends on the font size; set it as a percentage on the text style",
  "behavior/display-leading": "depends on the font size; set it as a percentage on the text style",
  "behavior/display-scale": MULTIPLIER,
  "behavior/label-transform": KEYWORD,
  "behavior/label-tracking": "em depends on the font size; set it as a percentage on the text style",
  "behavior/link-underline": KEYWORD,
  "behavior/scanlines": MULTIPLIER,
  "behavior/glass-filter": KEYWORD,
  "behavior/glass-alpha": "how opaque glass is; 100% in both styles",
  "behavior/readout-scale": MULTIPLIER,
};

const round = (n) => +n.toFixed(4);

/** A CSS length in px at a viewport width: px, rem, vw, sums of them, max() and clamp(). */
export function toPx(css, width) {
  const sum = (s) => s.split(/\s\+\s/).reduce((total, part) => {
    const [, n, unit] = part.trim().match(/^(-?[\d.]+)(px|rem|vw)$/) || [];
    if (!unit) throw new Error(`export-figma: can't turn "${css}" into px`);
    return total + n * { px: 1, rem: 16, vw: width / 100 }[unit];
  }, 0);
  const [, fn, args] = css.match(/^(clamp|max)\((.*)\)$/) || [];
  if (!fn) return round(sum(css));
  const v = args.split(",").map(sum);
  return round(fn === "max" ? Math.max(...v) : Math.max(v[0], Math.min(v[1], v[2])));
}

const color = (hex, alpha) => {
  const [r, g, b, a = 255] = hex.match(/[0-9a-f]{2}/gi).map((h) => parseInt(h, 16));
  return { $type: "color", $value: { colorSpace: "srgb", components: [r, g, b].map((c) => c / 255), alpha: round((alpha ?? 1) * a / 255), hex: hex.slice(0, 7) } };
};
const px = (value) => ({ $type: "dimension", $value: { value, unit: "px" } });

/** One token as Figma variables, keyed by a suffix for the name. `colors` holds this style and mode's hex values. */
function convert(token, value, colors) {
  const css = String(value);
  if (token.$type === "color") {
    // color-mix(in srgb, <color> N%, transparent) is that color at N% opacity.
    const [, role, pct] = css.match(/^color-mix\(in srgb, var\(--color-([\w-]+)\) ([\d.]+)%, transparent\)$/) || [];
    return { "": role ? color(colors[role], pct / 100) : color(css) };
  }
  if (token.$type === "fontFamily") return { "": { $type: "fontFamily", $value: value[0] } };
  if (token.$type === "duration") return { "": { $type: "duration", $value: { value: round(parseFloat(css) / 1000), unit: "s" } } };
  if (/vw/.test(css)) return Object.fromEntries(Object.entries(WIDTHS).map(([suffix, width]) => [suffix, px(toPx(css, width))]));
  if (/^-?[\d.]+(px|rem)$/.test(css)) return { "": px(toPx(css)) };
  if (/^[\d.]+$/.test(css)) return { "": { $type: "number", $value: +css } };
  if (/^".*"$/.test(css)) return { "": { $type: "string", $value: css.slice(1, -1) } };
  return null;
}

/** Every file, plus the tokens left out and why. A missing reason means the token needs a rule here. */
export function figmaFiles(tokens) {
  const meta = tokens.$extensions[X], { styles, styleMeta } = meta;
  const files = {}, leftOut = {};
  const chain = (style) => (style ? [...chain(styleMeta[style].inherits), style] : []);
  for (const style of styles) for (const mode of styleMeta[style].modes || meta.modes) {
    const file = {
      $extensions: {
        "com.figma.modeName": `${styleMeta[style].label} ${mode}`,
        [X]: { version: meta.version, source: "design-system/tokens.json", generator: "tools/export-figma.mjs" },
      },
    };
    const valueOf = (t) => (mode === "dark" ? t.$extensions?.[X]?.dark ?? t.$value : t.$value);
    const own = (group) => Object.assign({}, ...chain(style).map((s) => group[s]));
    const colors = Object.fromEntries(Object.entries(own(tokens.color)).map(([k, t]) => [k, valueOf(t)]));
    for (const [name, group] of Object.entries(tokens)) {
      if (name.startsWith("$")) continue;
      file[name] = {};
      for (const [key, token] of Object.entries(group[styles[0]] ? own(group) : group)) {
        if (key.startsWith("$")) continue;
        const path = `${name}/${key}`;
        const vars = path in LEFT_OUT ? null : convert(token, valueOf(token), colors);
        if (!vars) { leftOut[path] = LEFT_OUT[path]; continue; }
        for (const [suffix, v] of Object.entries(vars)) file[name][key + suffix] = { ...v, ...(token.$description ? { $description: token.$description } : {}) };
      }
    }
    files[`${style}-${mode}.tokens.json`] = file;
  }
  return { files, leftOut };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const tokens = JSON.parse(await readFile(new URL("../design-system/tokens.json", import.meta.url), "utf8"));
  const { files, leftOut } = figmaFiles(tokens);
  await mkdir(OUT, { recursive: true });
  for (const [name, file] of Object.entries(files)) await writeFile(new URL(name, OUT), JSON.stringify(file, null, 2) + "\n");
  const count = Object.entries(Object.values(files)[0]).reduce((n, [k, g]) => n + (k.startsWith("$") ? 0 : Object.keys(g).length), 0);
  console.log(`figma: ${Object.keys(files).length} files · ${count} variables each · ${Object.keys(leftOut).length} tokens left out → design-system/figma/`);
  if (process.argv.includes("--list")) for (const [path, why] of Object.entries(leftOut)) console.log(`  ${path}: ${why || "NO RULE YET, add one in tools/export-figma.mjs"}`);
}
