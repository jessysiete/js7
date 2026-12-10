/**
 * ARCHIVED 2026-12-10 — not imported anywhere, does not ship.
 *
 * The "Product. Systems. Intelligence." home band (id="approach"): a section
 * head, the layer meters (how many studies touch each layer), and one window
 * card per layer listing the studies tagged with it. Removed from the home
 * page; the **Skills & technical stack** band (id="skills") now sits in its
 * slot, between Selected work and Built in public. The nav item "Approach"
 * became "Skills".
 *
 * This is a faithful copy of the original markup + helpers. To restore, paste
 * `layersSection()` back into homeView() (build.mjs) where the archive comment
 * marks it and call `${layersSection({ studies, chromeBar, esc, L, LAYERS })}`.
 * See ../README.md for the full checklist (nav item, scrollspy ids, llms.txt).
 *
 * Still live, so nothing else needs restoring:
 *   - LAYERS in content/site.mjs (still feeds each study's `layers:` and the
 *     Article JSON-LD `about`). Re-add it to build.mjs's import from site.mjs.
 *   - CSS in src/site.css: .layers, .layer, .layer-work, .meters, .meter*,
 *     .approach .meters.
 *
 * Dependencies it expects from build.mjs scope:
 *   studies   — the loaded case-study records (each has .layers, .slug, .short)
 *   chromeBar — window chrome helper
 *   esc       — HTML escape helper
 *   L         — link helper (L.page)
 *   LAYERS    — imported from ../../content/site.mjs
 */

export function layersSection({ studies, chromeBar, esc, L, LAYERS }) {
  const layerCount = (id) => studies.filter((s) => s.layers.includes(id)).length;
  const meters = LAYERS.map((l) => { const n = layerCount(l.id); return `<div class="meter-row"><span class="meter-label mono">${l.id.toLowerCase()}</span><span class="meter" role="meter" aria-valuemin="0" aria-valuemax="${studies.length}" aria-valuenow="${n}" aria-label="${l.id}: ${n} of ${studies.length} studies"><span style="--v:${(n / studies.length) * 100}%"></span></span><span class="meter-val mono">${n}/${studies.length}</span></div>`; }).join("");
  return `<section class="band approach" id="approach" aria-labelledby="approach-title">
  <div class="page">
    <div class="section-head"><h2 id="approach-title" class="h2">Product. Systems. Intelligence.</h2><p class="section-sub">Three layers that connect my work: find the user and business need, design the operating model that delivers it, then add automation and AI where it improves execution.</p></div>
    <div class="meters" aria-label="How the work distributes across the three layers">${meters}</div>
    <ol class="layers" role="list">${LAYERS.map((l) => `<li class="layer window">${chromeBar(`layer: ${l.id.toLowerCase()}`)}<div class="window-body"><h3 class="h3">${l.id}</h3><p>${esc(l.line)}</p><ul class="layer-work" role="list">${studies.filter((s) => s.layers.includes(l.id)).map((s) => `<li><a href="${L.page(s.slug)}">${esc(s.short)}</a></li>`).join("")}</ul></div></li>`).join("")}</ol>
  </div>
</section>`;
}
