// Unit tests for the reading progress on case studies (src/reading-progress.mjs). No DOM, no deps.
import { readShares } from "../src/reading-progress.mjs";

let fails = 0;
const eq = (name, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { fails++; console.error(`✗ ${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); } };
const LINE = 300;
// Three sections, 400px tall, 100px apart, the first starting at `top`.
const S = (top) => [0, 500, 1000].map((y) => ({ top: top + y, bottom: top + y + 400 }));

eq("above the first section: nothing read", readShares(S(900), LINE), [0, 0, 0]);
eq("a section's start on the line: not read yet", readShares(S(300), LINE), [0, 0, 0]);
eq("halfway through the first", readShares(S(100), LINE), [0.5, 0, 0]);
eq("in the gap: the first is read, the second isn't started", readShares(S(-150), LINE), [1, 0, 0]);
eq("a quarter into the second", readShares(S(-300), LINE), [1, 0.25, 0]);
eq("past the last section: all read", readShares(S(-1200), LINE), [1, 1, 1]);
eq("the end of the page: all read, even if the last section is short of the line", readShares(S(-600), LINE, true), [1, 1, 1]);
eq("no sections", readShares([], LINE), []);

console.log(fails ? `reading: ${fails} failure(s)` : "reading: all section progress cases ok");
process.exit(fails ? 1 : 0);
