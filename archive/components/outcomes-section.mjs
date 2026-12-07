/**
 * ARCHIVED 2026-12-07 — not imported anywhere, does not ship.
 *
 * The "Outcomes, stated plainly" home band: a grid of readout cards, one per
 * headline metric, each linking back to its source study. Removed from the
 * home page. Its disclosure note ("Figures are approximate…") was moved to the
 * bottom of the Selected work section rather than archived with it.
 *
 * The metrics below are a snapshot as of archiving. The live figures live in
 * each study's `metrics:` frontmatter (content/case-studies/*.md); if you
 * restore this, prefer sourcing from there over this frozen copy.
 *
 * To restore: paste `outcomesSection()` back into homeView() (build.mjs) where
 * the archive comment marks it, between Selected work and Approach. CSS
 * (.readouts, .readout-card, .readout-label) is still in src/site.css — it is
 * shared with the per-study "Impact at a glance" grid. See ../README.md.
 *
 * Dependencies from build.mjs scope: L (link helper, L.page).
 */

export function outcomesSection({ L }) {
  const outcomes = [
    ["+47%", "monthly throughput with the same team", "inbox-insight"],
    ["56%", "of engineering tickets auto-created from intake", "source-of-truth"],
    ["60→95%", "first-attempt delivery success, passing UAT without rework", "source-of-truth"],
    ["~13", "TikTok Shop marketplaces scoped and sequenced by revenue", "global-marketing"],
  ];
  return `<section class="band outcomes" aria-labelledby="outcomes-title">
  <div class="page">
    <h2 id="outcomes-title" class="h2">Outcomes, stated plainly</h2>
    <ul class="readouts" role="list">${outcomes.map(([v, l, s]) => `<li class="readout-card"><span class="readout">${v}</span><span class="readout-label">${l}</span><a class="mono small" href="${L.page(s)}">source: ${s}</a></li>`).join("")}</ul>
    <p class="note">Figures are approximate and come from professional work with employer details generalized. Each study states how its numbers are measured and what they don't prove.</p>
  </div>
</section>`;
}
