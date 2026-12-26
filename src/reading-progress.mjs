// How much of each section has been read — shared by site.js (inlined at build) and tools/reading-test.mjs.
// Given each section's top and bottom from the viewport top (px, as from getBoundingClientRect) and a
// threshold line (px below the viewport top), return one share per section: 1 when its end has passed the
// line, 0 when its start hasn't reached it, and the part above the line in between.
// `atEnd` means the page can't scroll further, so everything counts as read.
export function readShares(sections, line, atEnd = false) {
  return sections.map(({ top, bottom }) => (atEnd || bottom <= line ? 1 : top >= line ? 0 : (line - top) / (bottom - top)));
}
