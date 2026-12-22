// Per-page HTML integrity checks, shared by tools/check.mjs (dist/) and tools/artifact-check.mjs:
//   - every id is unique on the page
//   - aria-labelledby / aria-describedby / aria-controls / for point at an element that exists
//   - no "undefined", "NaN" or "[object Object]" leaked into visible text or attributes
//     (the symptom of a missing or mistyped content field)
//   - every target="_blank" link carries rel="noopener"
//   - every a.external-link keeps its new-tab attributes, icon and screen-reader text
//   - no link uses a javascript:, data: or vbscript: address
export function pageIntegrity(html, fail) {
  const all = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const ids = new Set(all);
  const dupes = [...new Set(all.filter((v, i) => all.indexOf(v) !== i))];
  if (dupes.length) fail(`duplicate id(s): ${dupes.join(", ")}`);

  for (const [, attr, val] of html.matchAll(/<[a-z][^>]*?\s(aria-labelledby|aria-describedby|aria-controls|for)="([^"]*)"/g))
    for (const ref of val.split(/\s+/).filter(Boolean)) if (!ids.has(ref)) fail(`${attr}="${ref}" points at no element`);

  // Code samples may legitimately say "undefined"; scripts and styles aren't visible text.
  const visible = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>/g, "");
  const leaks = { undefined: /(>[^<]*\bundefined\b)|(="undefined")/, NaN: /(>[^<]*\bNaN\b)|(="NaN")/, "[object Object]": /\[object Object\]/ };
  for (const [word, re] of Object.entries(leaks)) if (re.test(visible)) fail(`"${word}" leaked into the page (a missing or mistyped field?)`);

  for (const [a] of html.matchAll(/<a\s[^>]*target="_blank"[^>]*>/g)) if (!/rel="[^"]*noopener/.test(a)) fail(`new-tab link without rel="noopener": ${a.slice(0, 80)}…`);

  for (const [a, tag, inner] of html.matchAll(/(<a\s[^>]*class="[^"]*\bexternal-link(?![\w-])[^>]*>)([\s\S]*?)<\/a>/g)) {
    const rel = (tag.match(/\srel="([^"]*)"/)?.[1] || "").split(/\s+/);
    const lost = [
      [/\starget="_blank"/.test(tag), 'target="_blank"'],
      [rel.includes("noopener") && rel.includes("noreferrer"), 'rel="noopener noreferrer"'],
      [/<span class="external-link-icon" aria-hidden="true">[^<]+<\/span>/.test(inner), "its aria-hidden icon"],
      [/<span class="sr">\s*\(opens in a new tab\)<\/span>/.test(inner), 'the screen-reader text "(opens in a new tab)"'],
    ].filter(([has]) => !has).map(([, what]) => what);
    if (lost.length) fail(`external link is missing ${lost.join(", ")}: ${a.slice(0, 80)}…`);
  }
  for (const [a] of html.matchAll(/<a\s[^>]*href="\s*(?:javascript|data|vbscript):[^>]*>/gi)) fail(`link with an unsafe address: ${a.slice(0, 80)}…`);
}
