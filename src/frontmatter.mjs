// Frontmatter + YAML-subset parser for content/*.md — shared by build.mjs and tools/content-test.mjs,
// so tests read case studies exactly the way the build does.

/** YAML subset: maps, lists, lists of maps, quoted/plain scalars, JSON-style inline arrays. */
export function parseYaml(src) {
  const lines = src.split("\n").filter((l) => l.trim() && !l.trim().startsWith("#"));
  let i = 0;
  const ind = (l) => l.match(/^ */)[0].length;
  const scalar = (v) => {
    v = v.trim();
    if (/^[[{]/.test(v) || /^".*"$/.test(v)) return JSON.parse(v);
    if (/^'.*'$/.test(v)) return v.slice(1, -1);
    if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
    return v === "true" ? true : v === "false" ? false : v;
  };
  function block(level) {
    const isList = lines[i].trimStart().startsWith("- ");
    const out = isList ? [] : {};
    while (i < lines.length && ind(lines[i]) === level) {
      const line = lines[i].slice(level);
      if (isList) {
        if (!line.startsWith("- ")) break;
        const rest = line.slice(2);
        if (/^[\w-]+:(\s|$)/.test(rest)) { lines[i] = " ".repeat(level + 2) + rest; out.push(block(level + 2)); }
        else { out.push(scalar(rest)); i++; }
      } else {
        const m = line.match(/^([\w-]+):(?:\s+(.*))?$/);
        if (!m) throw new Error(`YAML: cannot parse "${lines[i]}"`);
        i++;
        out[m[1]] = m[2] !== undefined ? scalar(m[2]) : i < lines.length && ind(lines[i]) > level ? block(ind(lines[i])) : null;
      }
    }
    return out;
  }
  return lines.length ? block(0) : {};
}

export function frontmatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  return m ? { data: parseYaml(m[1]), body: m[2] } : { data: {}, body: src };
}
