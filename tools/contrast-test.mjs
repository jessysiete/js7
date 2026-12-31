// Unit tests for the contrast math (src/contrast-math.mjs). No DOM, no deps.
import { readFile } from "node:fs/promises";
import { ratio, readHex, showRatio, FLOORS, rgbOf, fromRgb, hslOf, fromHsl } from "../src/contrast-math.mjs";

let fails = 0;
const eq = (name, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { fails++; console.error(`✗ ${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); } };

eq("black on white is the most there is", showRatio(ratio("#000000", "#ffffff")), "21.00:1");
eq("a color on itself is the least", showRatio(ratio("#777777", "#777777")), "1.00:1");
eq("the order doesn't matter", ratio("#075a30", "#fcf3f8"), ratio("#fcf3f8", "#075a30"));
eq("#767676 on white just passes AA", ratio("#767676", "#ffffff") >= FLOORS.small.AA, true);
eq("#777777 on white just fails it", ratio("#777777", "#ffffff") >= FLOORS.small.AA, false);
eq("a near miss isn't rounded up to a pass", showRatio(4.4999), "4.49:1");
eq("an exact floor shows as itself", showRatio(4.5), "4.50:1");
eq("UI components have no AAA level", FLOORS.ui.AAA, undefined);
for (const [text, want] of [["#ABC", "#aabbcc"], ["ff0080", "#ff0080"], [" #FF0080 ", "#ff0080"], ["", null], ["#12", null], ["#1234", null], ["#12345g", null], ["red", null]]) eq(`readHex(${JSON.stringify(text)})`, readHex(text), want);

// HSL and RGB: known colors, then there and back again. A slider that shifts a color by itself would change its result.
for (const [color, rgb, hsl] of [["#ff0000", [255, 0, 0], [0, 100, 50]], ["#00ff00", [0, 255, 0], [120, 100, 50]], ["#0000ff", [0, 0, 255], [240, 100, 50]], ["#ffffff", [255, 255, 255], [0, 0, 100]], ["#000000", [0, 0, 0], [0, 0, 0]], ["#bf4040", [191, 64, 64], [0, 50, 50]]]) {
  eq(`${color} in RGB`, rgbOf(color), rgb);
  eq(`${color} in HSL`, hslOf(color).map(Math.round), hsl);
}
eq("a hue of 360 is the same red as 0", fromHsl([360, 100, 50]), fromHsl([0, 100, 50]));
eq("RGB stays between 0 and 255", fromRgb([-5, 300, 127.6]), "#00ff80");
const tokens = JSON.parse(await readFile(new URL("../design-system/tokens.json", import.meta.url), "utf8"));
const palette = Object.values(tokens.color).flatMap((style) => Object.values(style).flatMap((t) => [t.$value, t.$extensions["com.jessysiete"].dark])).filter((c) => /^#[0-9a-f]{6}$/i.test(c)).map((c) => c.toLowerCase());
if (palette.length < 100) { fails++; console.error("✗ found too few colors in tokens.json"); }
const every17 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((v) => v * 17);
const grid = every17.flatMap((r) => every17.flatMap((g) => every17.map((b) => fromRgb([r, g, b]))));
for (const c of [...palette, ...grid]) {
  if (fromHsl(hslOf(c)) !== c) { fails++; console.error(`✗ ${c} comes back from HSL as ${fromHsl(hslOf(c))}`); }
  if (fromRgb(rgbOf(c)) !== c) { fails++; console.error(`✗ ${c} comes back from RGB as ${fromRgb(rgbOf(c))}`); }
}

// The contrast checker's sliders in dark mode: the track uses text-secondary and the handle uses text (src/site.css).
for (const [style, roles] of Object.entries(tokens.color)) {
  const dark = (role) => roles[role].$extensions["com.jessysiete"].dark;
  for (const role of ["text-secondary", "text"]) eq(`${style}: the slider's ${role} on surface, dark mode, reaches AAA`, ratio(dark(role), dark("surface")) >= FLOORS.small.AAA, true);
}

console.log(fails ? `contrast math: ${fails} failure(s)` : "contrast math: every case ok");
process.exit(fails ? 1 : 0);
