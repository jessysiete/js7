// Color contrast math (WCAG 2.x). Shared by tools/contrast.mjs, which fails the tests when a pair is too faint,
// and by site.js (inlined at build), which runs the checker on /system/source/. No DOM.
export const hex = (h) => { h = h.replace("#", ""); return [0, 2, 4, 6].map((i) => (i < h.length ? parseInt(h.slice(i, i + 2), 16) : 255)); };
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = (h) => { const [r, g, b] = hex(h); return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

/** The lowest passing contrast for each kind of element. WCAG has no AAA level for UI components. */
export const FLOORS = { small: { AA: 4.5, AAA: 7 }, large: { AA: 3, AAA: 4.5 }, ui: { AA: 3 } };

/** "#abc" or "aabbcc" as "#aabbcc", or null when it isn't a color. */
export function readHex(text) {
  const h = String(text).trim().replace(/^#/, "").toLowerCase();
  if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(h)) return null;
  return `#${h.length === 3 ? [...h].map((c) => c + c).join("") : h}`;
}

/** The other two ways to write a color. RGB is [0-255 × 3]; HSL is [hue 0-360, saturation 0-100, lightness 0-100], not rounded. */
export const rgbOf = (color) => hex(color).slice(0, 3);
export const fromRgb = (rgb) => `#${rgb.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("")}`;
export function hslOf(color) {
  const [r, g, b] = rgbOf(color).map((v) => v / 255), max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  if (!d) return [0, 0, l * 100]; // a gray has no hue
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, (d / (1 - Math.abs(2 * l - 1))) * 100, l * 100];
}
export function fromHsl([h, s, l]) {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const part = (n) => { const k = (n + h / 30) % 12; return (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255; };
  return fromRgb([part(0), part(8), part(4)]);
}

/** Two decimals, cut off instead of rounded, so 4.499 never reads as a passing 4.50. */
export const showRatio = (r) => `${(Math.floor(r * 100 + 1e-9) / 100).toFixed(2)}:1`;
