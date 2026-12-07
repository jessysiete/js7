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
| `components/boardroom-style.md` | 2026-12-07 | The **Boardroom** register as a frontend style option (the register switch, default, and palette entries). | Removed from the live site, which now runs Nightshift-only (dark default). Boardroom tokens stay in the design system and are previewed at `/system`; this notes how to re-enable it on the frontend. |

> **Note — partially re-homed.** Two pieces of the hero-window were later restored
> elsewhere rather than left archived, so don't re-add them when restoring:
> the **role-lens filter chips** now sit above the Selected work grid, and the
> **layer meters** moved into the Approach section. Only the terminal shell,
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
