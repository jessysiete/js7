// Pure command-palette logic — shared by site.js (inlined at build, like nav-active.mjs) and
// tools/palette-test.mjs. No DOM.

/** Commands whose label, hint, group or hidden search words contain the query (case-insensitive, trimmed). */
export function filterCommands(commands, query) {
  const q = String(query ?? "").trim().toLowerCase();
  return commands.filter((c) => `${c.label} ${c.hint} ${c.group ?? ""} ${c.search ?? ""}`.toLowerCase().includes(q));
}

/** Arrow-key movement: wraps at both ends; 0 when the list is empty. */
export function stepActive(active, delta, count) {
  if (count <= 0) return 0;
  return (((active + delta) % count) + count) % count;
}

/** Keep the selection inside the list after it shrinks (typing narrows matches). */
export function clampActive(active, count) {
  return Math.min(Math.max(active, 0), Math.max(count - 1, 0));
}
