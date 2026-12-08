// Pure scrollspy selection — shared by site.js (inlined at build) and tools/nav-test.mjs.
// Given each section's top offset from the viewport top (px, as from getBoundingClientRect)
// and a threshold line (px below the viewport top — the same place anchor jumps land, i.e.
// scroll-padding-top), return the id of the active section: the LAST whose top has reached
// or crossed the line. null when none has (e.g. the hero above the first section).
//
// Why "last at or above the line" and not an intersection band: a band leaves a dead zone on
// short viewports with tall sections, and an anchor jump lands the target's top exactly on the
// line — so the line must be the match point, or the previous section wins (off-by-one).
export function pickActive(sections, line) {
  let active = null;
  for (const s of sections) if (s.top <= line) active = s.id;
  return active;
}
