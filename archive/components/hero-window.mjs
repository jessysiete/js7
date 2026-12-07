/**
 * ARCHIVED 2026-12-07 — not imported anywhere, does not ship.
 *
 * The `~/work — top` terminal window that used to open the home hero: layer
 * meters, the role-lens filter chips, and a `proc-table` listing every case
 * study with its layers and headline metric. Removed from the frontend; the
 * Selected work grid now occupies its slot in `homeView()` (build.mjs).
 *
 * This is a faithful copy of the original markup + helpers. To restore, paste
 * `heroWindow()` and the three builders below back into `homeView()` and call
 * `${heroWindow({ studies, chromeBar, esc, L })}` inside the hero <section>.
 * See ../README.md.
 *
 * Dependencies it expects from build.mjs scope:
 *   studies    — the loaded case-study records
 *   chromeBar  — window chrome helper
 *   esc        — HTML escape helper
 *   L          — link helper (L.page)
 *   LAYERS, LENSES — imported from ../../content/site.mjs
 */

export function heroWindow({ studies, chromeBar, esc, L, LAYERS, LENSES }) {
  const layerCount = (id) => studies.filter((s) => s.layers.includes(id)).length;
  const meters = LAYERS.map((l) => { const n = layerCount(l.id); return `<div class="meter-row"><span class="meter-label mono">${l.id.toLowerCase()}</span><span class="meter" role="meter" aria-valuemin="0" aria-valuemax="${studies.length}" aria-valuenow="${n}" aria-label="${l.id}: ${n} of ${studies.length} studies"><span style="--v:${(n / studies.length) * 100}%"></span></span><span class="meter-val mono">${n}/${studies.length}</span></div>`; }).join("");
  const rows = studies.map((s) => `<tr data-lenses="${s.lenses.join(" ")}">
      <td data-l="proc" class="mono proc">${esc(s.slug)}</td>
      <td data-l="work"><a href="${L.page(s.slug)}">${esc(s.title)}</a></td>
      <td data-l="type">${esc(s.type)}</td>
      <td data-l="layers" class="mono">${s.layers.map((x) => x.toLowerCase()).join(" + ")}</td>
      <td data-l="result" class="num"><span class="readout-sm">${esc(s.headline_metric)}</span> <span class="muted">${esc(s.headline_label)}</span></td>
    </tr>`).join("");
  const lensBtns = LENSES.map((l, i) => `<button type="button" class="chip" data-lens="${l.id}" aria-pressed="${i === 0}">${esc(l.label)}</button>`).join("");

  return `<div class="page">
    <div class="window hero-window">
      ${chromeBar("jessica@jessysiete: ~/work — top", `<span class="chrome-pill mono">${studies.length} procs</span>`)}
      <div class="window-body term">
        <p class="term-line mono"><span class="ps1">jessica@jessysiete:~$</span> <span data-type>top --work --by-layer</span><span class="caret" aria-hidden="true"></span></p>
        <div class="meters">${meters}</div>
        <div class="toolbar" role="group" aria-label="Filter by role lens">${lensBtns}<output class="lens-count mono" aria-live="polite">${studies.length} of ${studies.length} shown</output></div>
        <div class="scroll table-wrap"><table class="proc-table stack">
          <caption class="sr">Case studies with their layers and headline results</caption>
          <thead><tr><th scope="col">proc</th><th scope="col">work</th><th scope="col">type</th><th scope="col">layers</th><th scope="col" class="num">result</th></tr></thead>
          <tbody>${rows}</tbody>
        </table></div>
      </div>
    </div>
  </div>`;
}
