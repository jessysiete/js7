// Colors JavaScript the way the code editor it was written in does. For the featured code on /system/source/, at build. No deps, no DOM.
// It reads the code word by word, so it only needs to be right for JavaScript written like this site's.

const KEYWORDS = new Set("export import from const let function return for of in if else new typeof while break continue throw async await default".split(" "));
const VALUES = new Set(["null", "undefined", "true", "false"]);
const TOKEN = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\d[\d_.]*)|([A-Za-z_$][\w$]*)|(\s+)|(=>|\?\.|\.\.\.|[=!]==?|&&|\|\||\?\?|\*\*|[<>]=|[-+*/%]=|[-+*/%<>=!?:])|([\s\S])/y;
const REGEX = /\/(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\[\n])+\/[a-z]*/y;

/** Code as [text, kind] pieces. Joined, the texts are the code again. */
function read(code) {
  const out = [];
  const last = () => out.findLast(([, kind]) => kind !== "space");
  let at = 0;
  const run = (inTemplate) => {
    let depth = 0;
    while (at < code.length) {
      if (code[at] === "`") {
        let text = "`";
        for (at++; code[at] !== "`"; ) {
          if (at >= code.length) throw new Error("highlight: a template string never ends");
          if (code.startsWith("${", at)) {
            out.push([text, "string"], ["${", "hole"]);
            text = "";
            at += 2;
            run(true);
            out.push(["}", "hole"]);
            at++;
          } else { const n = code[at] === "\\" ? 2 : 1; text += code.slice(at, at + n); at += n; }
        }
        at++;
        out.push([`${text}\``, "string"]);
        continue;
      }
      if (inTemplate && code[at] === "}" && !depth) return;
      const before = last();
      const valueBefore = before && (["string", "number", "word"].includes(before[1]) ? !KEYWORDS.has(before[0]) : /[)\]}]/.test(before[0]));
      REGEX.lastIndex = at;
      const regex = code[at] === "/" && !/[/*]/.test(code[at + 1]) && !valueBefore && REGEX.exec(code);
      if (regex) { out.push([regex[0], "regex"]); at += regex[0].length; continue; }
      TOKEN.lastIndex = at;
      const m = TOKEN.exec(code);
      if (m[0] === "{") depth++;
      if (m[0] === "}") depth--;
      out.push([m[0], ["comment", "string", "number", "word", "space", "operator", "mark"][m.slice(1).findIndex((g) => g !== undefined)]]);
      at += m[0].length;
    }
  };
  run(false);
  return out;
}

const OPEN = "([{", CLOSE = ")]}";

/** Which words are parameters: named in a function's list, and used anywhere inside that function. */
function findParams(tokens) {
  const t = tokens.map(([text, kind], i) => ({ text, kind, i })).filter((x) => x.kind !== "space" && x.kind !== "comment");
  const found = new Set();
  const matching = (from, step) => {
    let depth = 0;
    for (let i = from; t[i]; i += step) {
      if (t[i].kind === "mark" && OPEN.includes(t[i].text)) depth += step;
      if (t[i].kind === "mark" && CLOSE.includes(t[i].text)) depth -= step;
      if (!depth) return i;
    }
    return -1;
  };
  const scope = (open, close, end) => {
    const names = new Set();
    for (let i = open; i <= close; i++) if (t[i].kind === "word" && (open === close || /^([({[,]|\.\.\.)$/.test(t[i - 1].text))) names.add(t[i].text);
    for (let i = open; i <= end; i++) if (t[i].kind === "word" && names.has(t[i].text) && !/^\??\.$/.test(t[i - 1]?.text)) found.add(t[i].i);
  };
  t.forEach((x, i) => {
    if (x.text === "function") {
      const open = t.findIndex((y, j) => j > i && y.text === "("), close = matching(open, 1);
      scope(open, close, matching(close + 1, 1));
    }
    if (x.text === "=>") {
      const close = i - 1, open = t[close].text === ")" ? matching(close, -1) : close;
      let end = i + 1;
      if (t[end].text === "{") end = matching(end, 1);
      else for (let depth = 0; t[end + 1]; end++) {
        if (t[end].kind === "mark" && OPEN.includes(t[end].text)) depth++;
        if (t[end].kind === "mark" && CLOSE.includes(t[end].text)) depth--;
        if (!depth && /^[,;)\]}]$/.test(t[end + 1].text)) break;
        if (!depth && t[end + 1].kind === "hole" && t[end + 1].text === "}") break;
      }
      scope(open, close, end);
    }
  });
  return found;
}

/** The parts of a regular expression: classes and repeats, line ends, and what it matches letter by letter. */
const regexParts = (text) => {
  const [, body, flags] = text.match(/^\/([\s\S]*)\/([a-z]*)$/);
  const parts = body.match(/\\.|\[(?:\\.|[^\]\\])*\]|[\^$]|[.+*?|]|[^\\[\^$.+*?|]+/g).map((p) => [p, /^[\^$]$/.test(p) ? "keyword" : /^(\[|[.+*?|]$)/.test(p) ? "number" : "operator"]);
  return [["/", "string"], ...parts, [`/${flags}`, "string"]];
};

/** Functions a file defines, so their names are colored where they're passed around as well as where they're called. */
export const functionNames = (source) => [...source.matchAll(/(?:function|const) ([\w$]+)(?: = (?:\([^)]*\)|[\w$]+) =>|\()/g)].map((m) => m[1]);

/** Code as [text, kind] pieces, each with its color's name: keyword, function, param, string, number, operator, comment, comment-mark, bracket-1 to -3, or "" for plain text. */
export function highlight(code, { functions = [] } = {}) {
  const tokens = read(code), params = findParams(tokens), known = new Set([...functions, ...functionNames(code)]);
  const nested = [0, 0, 0]; // each kind of bracket counts its own nesting, as in the editor
  let depth = 0;
  const next = (i) => tokens.slice(i + 1).find(([, kind]) => kind !== "space")?.[0];
  const prev = (i) => tokens.slice(0, i).findLast(([, kind]) => kind !== "space")?.[0];
  const ternaries = [];
  return tokens.flatMap(([text, kind], i) => {
    if (kind === "comment") {
      const [, open, body, close] = text.match(/^(\/\/|\/\*+)([\s\S]*?)(\*\/)?$/);
      return [[open, "comment-mark"], [body, "comment"], ...(close ? [[close, "comment-mark"]] : [])];
    }
    if (kind === "string") return text.split(/(\\.)/).filter(Boolean).map((s) => [s, s[0] === "\\" ? "operator" : "string"]);
    if (kind === "regex") return regexParts(text);
    if (kind === "hole") return [[text, "bracket-1"]];
    if (kind === "number") return [[text, "number"]];
    if (kind === "operator") {
      if (text === "=>") return [[text, "keyword"]];
      if (text === "?") ternaries.push(depth);
      const chooses = text === "?" || (text === ":" && ternaries.at(-1) === depth);
      if (text === ":" && chooses) ternaries.pop();
      return [[text, chooses ? "keyword" : /^(\?\.|\.\.\.|:)$/.test(text) ? "" : "operator"]];
    }
    if (kind === "mark" && OPEN.includes(text)) { depth++; return [[text, `bracket-${(nested[OPEN.indexOf(text)]++ % 3) + 1}`]]; }
    if (kind === "mark" && CLOSE.includes(text)) { depth--; return [[text, `bracket-${(--nested[CLOSE.indexOf(text)] % 3) + 1}`]]; }
    if (kind !== "word") return [[text, ""]];
    const property = /^\??\.$/.test(prev(i));
    if (params.has(i)) return [[text, "param"]];
    if (!property && KEYWORDS.has(text)) return [[text, "keyword"]];
    if (!property && VALUES.has(text)) return [[text, "number"]];
    if (next(i) === "(" || (!property && next(i) !== ":" && known.has(text))) return [[text, "function"]];
    return [[text, ""]];
  });
}
