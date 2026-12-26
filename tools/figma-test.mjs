// Tests the Figma token files (design-system/figma/) against design-system/tokens.json. No deps.
// They must share one set of names, or Figma drops the variables that don't match, and every value must
// be one its import accepts.
import { readFile, readdir } from "node:fs/promises";
import { LEFT_OUT, OUT, figmaFiles, toPx } from "./export-figma.mjs";

const X = "com.jessysiete";
const tokens = JSON.parse(await readFile(new URL("../design-system/tokens.json", import.meta.url), "utf8"));
const meta = tokens.$extensions[X];
let fails = 0;
const fail = (file, msg) => { fails++; console.error(`✗ ${file}: ${msg}`); };
const eq = (name, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(name, `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); };

// CSS lengths → px
eq("rem", toPx("0.8125rem"), 13);
eq("negative px", toPx("-5px"), -5);
eq("clamp, at its largest", toPx("clamp(2rem, 1.5rem + 2.2vw, 3.25rem)", 1440), 52);
eq("clamp, in between", toPx("clamp(2rem, 1.5rem + 2.2vw, 3.25rem)", 390), 32.58);
eq("clamp, at its smallest", toPx("clamp(2rem, 1.5rem + 2.2vw, 3.25rem)", 320), 32);
eq("max", [toPx("max(1rem, 4vw)", 390), toPx("max(1rem, 4vw)", 1440)], [16, 57.6]);

// One file per style and mode, and none left over from a retired one
const expected = meta.styles.flatMap((s) => (meta.styleMeta[s].modes || meta.modes).map((m) => [`${s}-${m}.tokens.json`, s, m]));
eq("files in design-system/figma/", (await readdir(OUT)).filter((f) => f.endsWith(".json")).sort(), expected.map(([f]) => f).sort());

// Every token is exported or left out for a stated reason, and every reason still has a token.
const { files, leftOut } = figmaFiles(tokens);
for (const [path, why] of Object.entries(leftOut)) if (!why) fail(path, "Figma can't hold this value and no reason is given; add a rule in tools/export-figma.mjs");
for (const path of Object.keys(LEFT_OUT)) if (!(path in leftOut)) fail(path, "is listed as left out but isn't in tokens.json");

const ACCEPTS = {
  color: (v) => v.colorSpace === "srgb" && v.components.length === 3 && [...v.components, v.alpha].every((n) => n >= 0 && n <= 1),
  dimension: (v) => v.unit === "px" && Number.isFinite(v.value),
  duration: (v) => v.unit === "s" && v.value > 0,
  fontFamily: (v) => typeof v === "string" && !v.includes(","),
  number: Number.isFinite,
  string: (v) => typeof v === "string",
};
const byte = (n) => Math.round(n * 255).toString(16).padStart(2, "0");
const toHex = ({ components, alpha }) => "#" + components.map(byte).join("") + (alpha === 1 ? "" : byte(alpha));
let names;
for (const [f, style, mode] of expected) {
  const file = JSON.parse(await readFile(new URL(f, OUT), "utf8").catch(() => "{}"));
  if (JSON.stringify(file) !== JSON.stringify(files[f])) fail(f, "doesn't match tokens.json; run npm run build");
  eq(`${f} version`, file.$extensions?.[X].version, meta.version);
  const vars = Object.entries(file).filter(([g]) => !g.startsWith("$")).flatMap(([g, ts]) => Object.entries(ts).map(([k, t]) => [`${g}/${k}`, t]));
  // Same names and types, in every file
  const found = vars.map(([n, t]) => `${n} (${t.$type})`).sort();
  names ??= found;
  for (const n of [...names.filter((x) => !found.includes(x)), ...found.filter((x) => !names.includes(x))]) fail(f, `${n} isn't in every file, so Figma would drop it`);
  for (const [n, t] of vars) if (!ACCEPTS[t.$type]?.(t.$value)) fail(f, `${n}: Figma's import doesn't take ${JSON.stringify(t.$value)}`);
  // Every color matches its source. Read from tokens.json here, not through the exporter.
  for (const [k, t] of Object.entries(tokens.color[style])) {
    const want = mode === "dark" ? t.$extensions[X].dark : t.$value, got = file.color?.[k]?.$value;
    if (!got || toHex(got) !== want.toLowerCase() || got.hex !== want.slice(0, 7)) fail(f, `color/${k} is ${got && toHex(got)}, but tokens.json says ${want}`);
  }
}

if (fails) { console.error(`figma: ${fails} failing`); process.exit(1); }
console.log(`figma: ${expected.length} files ok, ${names.length} variables in each, every color matches tokens.json`);
