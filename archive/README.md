# archive/

Dead storage for components, data and code that have been **removed from the
live site but intentionally kept** — so they can be referenced or restored
later without digging through git history.

Nothing in here is imported by `build.mjs`, the design system, or the content
pipeline. It never ships to `dist/`. Treat it as a cold shelf, not a module.

## Contents

| Path | Archived | What it is | Why |
| --- | --- | --- | --- |
| `components/hero-window.mjs` | 2026-12-07 | The `~/work — top` terminal window from the home hero (layer meters, role-lens filter chips, and the `proc-table` of case studies). | Hidden from the frontend. The **Selected work** grid now sits where it used to be. |
| `components/outcomes-section.mjs` | 2026-12-07 | The "Outcomes, stated plainly" home band (readout cards per headline metric). | Hidden from the frontend. Its disclosure note was moved to the foot of **Selected work**. |
| `boardroom/` | 2026-12-22 | The **Boardroom** register itself: its spec, tokens, component tokens, favicon and icon set. | Retired 2026-12-15 and replaced by Geometric. JS7-1162 removed it from the design system, `/system/` and `/system/kit/`. |
| `components/boardroom-style.md` | 2026-12-07 | How **Boardroom** was unwired as a frontend style option in 3.2.0 (the register switch, default, and palette entries). | From 3.2.0 the live site ran on one style, Nightshift (now called Teletype). The note also says how it could be re-enabled. |
| `components/layers-section.mjs` | 2026-12-10 | The "Product. Systems. Intelligence." home band (`#approach`): section head, layer meters, and one window card per layer listing its studies. | Replaced in the same slot by **Skills & technical stack** (`#skills`, data in `SKILLS` in `content/site.mjs`). Nav item "Approach" became "Skills". |

> **Note — partially re-homed.** Two pieces of the hero-window were later restored
> elsewhere rather than left archived, so don't re-add them when restoring:
> the **role-lens filter chips** now sit above the Selected work grid, and the
> **layer meters** moved into the Approach section (itself archived 2026-12-10 as
> `layers-section.mjs`, so they are archived again there). Only the terminal shell,
> the boot-typing line, and the `proc-table` are unique to the archive. The
> command palette's per-study "open …" entries are now fed by a generated
> `#work-index` JSON island (emitted in `build.mjs`), not the `proc-table`.

## Restoring the hero-window

1. Copy the `heroWindow()` helper and its `meters` / `rows` / `lensBtns`
   builders from `components/hero-window.mjs` back into `homeView()` in
   `build.mjs`, and drop the `${heroWindow(...)}` call into the hero `<section>`
   where the comment marks it.
2. It depends on things that still live in the project, so nothing else needs
   restoring:
   - CSS: `.hero-window`, `.term`, `.meters`, `.proc-table`, `.toolbar`,
     `.lens-count` in `src/site.css`.
   - JS: the role-lens filter (`[data-lens]` → `.proc-table tbody tr` +
     `.work-item`) and the boot typing (`[data-type]`) in `src/site.js`.
   - The command palette no longer depends on this window: its per-study
     `open …` entries are built from the `#work-index` JSON island (see the
     note above), so restoring the terminal is not needed for those commands.

## Restoring the Outcomes band

1. Paste `outcomesSection()` from `components/outcomes-section.mjs` into
   `build.mjs` and call `${outcomesSection({ L })}` in `homeView()` between the
   Selected work band (`#work`) and the Skills band (`#skills`). It used to sit
   between Selected work and Approach, and Skills replaced Approach in that slot.
2. Rebuild its `outcomes` list from each study's `metrics:` frontmatter in
   `content/case-studies/*.md` instead of using the frozen copy. The copy
   predates later content changes, and some of its `source:` links point at a
   study slug that no longer exists.
3. Keep one disclosure note. The band carries its own copy of "Figures are
   approximate…", and the same note now sits at the foot of Selected work.
4. Nothing else is needed: the CSS (`.readouts`, `.readout-card`,
   `.readout-label`) is still in `src/site.css`, shared with each study's
   "Impact at a glance" grid. The band has no `id` or nav item, so `src/site.js`
   doesn't change.

## Restoring Boardroom

The steps are in `components/boardroom-style.md` › How to re-enable Boardroom
on the frontend. Boardroom is retired, and Geometric took its place, so the
steps are kept for reference only.

## Restoring the Layers section

1. Paste `layersSection()` from `components/layers-section.mjs` into
   `build.mjs`, re-add `LAYERS` to the import from `./content/site.mjs`, and call
   `${layersSection({ studies, chromeBar, esc, L, LAYERS })}` in `homeView()`
   where the `archived 2026-12-10` HTML comment marks it.
2. Put the nav item back (`item("approach", "Approach", L.anchor("home", "approach"))`
   in the menubar) and add `"approach"` back to the two section-id lists in
   `src/site.js` (bundle `show()` and the scrollspy `spied` array).
3. Update the Home line in the `llms.txt` template in `build.mjs`.
4. Nothing else is needed: `LAYERS` still lives in `content/site.mjs`, and the
   CSS (`.layers`, `.layer`, `.layer-work`, `.meters`, `.approach .meters`) is
   still in `src/site.css`.

See `dev-resources/ARCHIVING.md` (local only) for the general archiving process.
