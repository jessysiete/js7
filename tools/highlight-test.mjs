// Unit tests for the code colors on /system/source/ (src/highlight.mjs), and a contrast check of the colors themselves (src/site.css).
import { readFile } from "node:fs/promises";
import { highlight, functionNames } from "../src/highlight.mjs";
import { SNIPPETS } from "../content/system.mjs";
import { ratio, FLOORS } from "../src/contrast-math.mjs";

let fails = 0;
const fail = (msg) => { fails++; console.error(`✗ ${msg}`); };
/** The color of the nth `text` in some code. */
const kind = (code, text, nth = 0, opts) => highlight(code, opts).filter(([t]) => t === text)[nth]?.[1];
const is = (code, text, want, nth, opts) => { const got = kind(code, text, nth, opts); if (got !== want) fail(`${JSON.stringify(text)} in ${JSON.stringify(code)}: got ${got}, want ${want}`); };

const fn = 'export function pick(list, line = 0) { const out = []; for (const s of list) if (s.top <= line) out.push(s?.list); return out; }';
is(fn, "export", "keyword"); is(fn, "function", "keyword"); is(fn, "pick", "function"); is(fn, "push", "function");
is(fn, "list", "param"); is(fn, "list", "param", 1); is(fn, "list", "", 2); // the last one is a property
is(fn, "out", ""); is(fn, "s", ""); is(fn, "0", "number"); is(fn, "<=", "operator"); is(fn, "?.", "");
const arrow = "a.map((x) => x + 1).concat(x)";
is(arrow, "=>", "keyword"); is(arrow, "x", "param", 1); is(arrow, "x", "", 2); // outside the arrow function it's another x
is("({ top, end: e }) => top", "top", "param", 1);
is("a ? 1 : 2", ":", "keyword"); is("({ a: 1 })", ":", "");
is("((([1])))", "[", "bracket-1"); is("((([1])))", "(", "bracket-3", 2); is("(())", "(", "bracket-2", 1); is("(())", ")", "bracket-1", 1);
is("a / b / c", "/", "operator"); is('x.replace(/^a.*$/, "")', "^", "keyword"); is('x.replace(/^a.*$/, "")', "*", "number");
is("(v) => `a ${v} b`", "v", "param", 1); is("(v) => `a ${v} b`", " b`", "string"); is('"a\\"b"', '\\"', "operator");
is("[str, 1]", "str", "function", 0, { functions: ["str"] }); is("/** Hi. */", " Hi. ", "comment"); is("/** Hi. */", "*/", "comment-mark");
is("null", "null", "number");

// No character of the featured files is lost or changed, whatever the colors.
for (const file of new Set(SNIPPETS.flatMap((s) => s.code.map((c) => c.file)))) {
  const source = await readFile(new URL(`../${file}`, import.meta.url), "utf8");
  if (highlight(source, { functions: functionNames(source) }).map(([t]) => t).join("") !== source) fail(`${file}: coloring changed the code`);
}

// Every color is readable on the box's background.
const css = await readFile(new URL("../src/site.css", import.meta.url), "utf8");
const block = css.match(/\.editor \{([^}]*)\}/)?.[1] || "";
const colors = Object.fromEntries([...block.matchAll(/--code-([\w-]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]));
for (const name of ["text", "keyword", "function", "param", "string", "number", "operator", "comment", "comment-mark", "bracket-1", "bracket-2", "bracket-3"]) {
  if (!colors[name] || !colors.background) fail(`site.css: .editor has no --code-${name}`);
  else if (ratio(colors[name], colors.background) < FLOORS.small.AA) fail(`site.css: --code-${name} is too faint on the code box`);
}

console.log(fails ? `code colors: ${fails} failure(s)` : "code colors: every case ok, and every color passes AA");
process.exit(fails ? 1 : 0);
