// Unit tests for the nav scrollspy selection (src/nav-active.mjs). No DOM, no deps: feed
// synthetic section geometry (top = px from viewport top, line = scroll-padding-top) and
// assert which nav section lights. Locks out the regressions we kept hitting on mobile:
// off-by-one on tap, dead zone mid-section on short viewports, and no dot on the hero.
import { pickActive } from "../src/nav-active.mjs";

const LINE = 96; // ~ scroll-padding-top under the sticky bar
let fails = 0;
const eq = (name, got, want) => { if (got !== want) { fails++; console.error(`✗ ${name}: got ${got}, want ${want}`); } };

// Section order on the home page.
const S = (work, approach, about) => [
  { id: "work", top: work }, { id: "approach", top: approach }, { id: "about", top: about },
];

// Hero at the top: every section is below the line → no dot (matches System being the only
// server-set one; home starts with none).
eq("hero → none", pickActive(S(400, 1200, 2000), LINE), null);

// Tap Work: it jumps so #work's top lands on the line → Work lights (was going dark before).
eq("tap work", pickActive(S(LINE, 900, 1800), LINE), "work");

// Tap Approach: #approach lands on the line, Work is above it, About still below → Approach,
// NOT Work. This is the off-by-one that showed the previous section as active.
eq("tap approach (not work)", pickActive(S(-500, LINE, 1300), LINE), "approach");

// Tap About: #about lands on the line → About, not Approach.
eq("tap about (not approach)", pickActive(S(-1200, -600, LINE), LINE), "about");

// Mid-Approach on a short viewport: Approach's top is above the line and About hasn't reached
// it yet → Approach stays lit (no dead zone where the dot dropped out mid-section).
eq("mid-approach holds", pickActive(S(-800, -200, 1100), LINE), "approach");

// Bottom of the page: all tops at or above the line → last section (About) stays active.
eq("bottom → about", pickActive(S(-2000, -1400, -300), LINE), "about");

// Boundary: a top exactly on the line counts (inclusive), so a pixel-perfect jump still matches.
eq("exact line is inclusive", pickActive(S(-100, LINE, LINE + 1), LINE), "approach");

console.log(fails ? `nav: ${fails} failure(s)` : "nav: all scrollspy cases ok");
process.exit(fails ? 1 : 0);
