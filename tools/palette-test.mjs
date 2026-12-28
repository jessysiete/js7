// Unit tests for the command palette's pure logic (src/palette-filter.mjs). No DOM, no deps.
// site.js inlines the same module at build, so these guard the real filtering and arrow keys.
import { filterCommands, stepActive, clampActive } from "../src/palette-filter.mjs";

let fails = 0;
const eq = (name, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { fails++; console.error(`✗ ${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); } };

const C = [
  { group: "Navigate", label: "Home", hint: "~" },
  { group: "Work", label: "From Inbox Chaos to Structured Insight", hint: "~/work/inbox-insight" },
  { group: "Work", label: "0 → 1: Building a Product", hint: "~/work/zero-to-one" },
  { group: "Style", label: "Geometric style", hint: "style", search: "theme" },
  { group: "Mode", label: "Dark mode", hint: "mode", search: "theme" },
  { group: "Contact", label: "Copy email address", hint: "jessica@jessysiete.com" },
];
const labels = (q) => filterCommands(C, q).map((c) => c.label);

// filtering
eq("empty query → everything, in order", labels(""), C.map((c) => c.label));
eq("whitespace-only query → everything", labels("   ").length, C.length);
eq("null/undefined query → everything", [labels(null).length, labels(undefined).length], [C.length, C.length]);
eq("case-insensitive label match", labels("INBOX"), ["From Inbox Chaos to Structured Insight"]);
eq("matches the hint (path)", labels("zero-to-one"), ["0 → 1: Building a Product"]);
eq("matches the group", labels("work"), ["From Inbox Chaos to Structured Insight", "0 → 1: Building a Product"]);
eq("query is trimmed", labels("  dark  "), ["Dark mode"]);
eq("matches the search words, which aren't shown", labels("theme"), ["Geometric style", "Dark mode"]);
eq("a command without search words doesn't match \"undefined\"", labels("undefined"), []);
eq("non-ASCII characters match", labels("→"), ["0 → 1: Building a Product"]);
eq("no match → empty list", labels("xyzzy"), []);
eq("command without a group still filters", filterCommands([{ label: "A", hint: "b" }], "a").length, 1);

// arrow keys
eq("down moves one", stepActive(0, 1, 5), 1);
eq("down wraps last → first", stepActive(4, 1, 5), 0);
eq("up wraps first → last", stepActive(0, -1, 5), 4);
eq("empty list stays at 0 (no NaN)", [stepActive(0, 1, 0), stepActive(0, -1, 0)], [0, 0]);
eq("single item stays put", [stepActive(0, 1, 1), stepActive(0, -1, 1)], [0, 0]);

// narrowing the list
eq("selection kept when still in range", clampActive(2, 5), 2);
eq("selection pulled back when list shrinks", clampActive(4, 2), 1);
eq("empty list → 0", clampActive(3, 0), 0);
eq("negative never escapes", clampActive(-1, 3), 0);

if (fails) { console.error(`palette: ${fails} failing`); process.exit(1); }
console.log("palette: all filter and arrow-key cases ok");
