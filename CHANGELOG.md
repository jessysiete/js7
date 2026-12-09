# Changelog

Semver; types follow the site framework (`new-release` = MAJOR/MINOR `.0`, `improvement` = MINOR, `fix` = PATCH).


## 3.4.0 · 2026-12-08 · improvement

**User-facing changelog at `/changelog/`, mirrored from the dev log.**

- **New `/changelog/` page.** A plain-language release feed for visitors — entries grouped by month, each with a type badge (Release / Improvement / Fix), a category tag and a deep-linkable `#v<major>-<minor>-<patch>` anchor. Rendered from `content/changelog.mjs`, with a Markdown twin at `/changelog/index.md`, a `CollectionPage` JSON-LD graph, and a sitemap entry.
- **Footer version links to it.** The `v<x.y.z>` in the status bar is now a link to `/changelog/` on the live site (plain text in the single-file artifact). A `open changelog` command was added to the ⌘K palette.
- **Version-sync is now an invariant, not a convention.** `SITE.version`, the newest entry in `content/changelog.mjs`, and the newest `##` heading in `CHANGELOG.md` must all match; `build.mjs` throws at build time if they drift, and `tools/changelog-test.mjs` checks it in `npm test`.
- **Two mirrored changelogs.** `content/changelog.mjs` is the friendly, non-technical frontend log; this file stays the technical dev log with syntax tags. The test asserts every version appears in both with the same date and type.

## 3.3.1 · 2026-12-08 · fix

**Footer date was a day ahead.**

- **The footer "updated" date no longer shows tomorrow.** The date was built from `new Date()`'s local calendar parts, but the site is built in CI (`ubuntu-latest`) which runs in UTC — so a build started in the US evening already rolled over to the next UTC day. The timestamp is now formatted in `America/New_York` regardless of the build server's timezone, in both `build.mjs` (the footer) and `tools/export-ds.mjs` (the design-system export's `synced` field).

## 3.3.0 · 2026-12-08 · improvement

**Analytics, LinkedIn, and a clearer footer timestamp.**

- **Google Analytics** tag added to measure site events and performance.
- **LinkedIn profile** added to the contact section.
- **Footer timestamp relabelled** from "built" to "updated" — it reflects when the content was last changed rather than an opaque build moment.

## 3.2.1 · 2026-12-07 · fix

**Mobile navigation: flicker on anchor jumps, and the active nav dot.**

- **No more flicker when jumping to a home section.** Tapping Work · Approach · About on a phone flashed as the page jumped. The fixed grid-and-mesh backdrop was painted with `background-attachment: fixed`, which repaints the whole grid on every scroll frame; it now rides its own composited layer and stays put. System never flickered because it is a full page load with no scroll.
- **The active nav dot lights up for every section, not just System.** The green "you are here" dot is driven by `aria-current`. On the live site only System set it (baked in at build time); Work · Approach · About relied on logic that ran only in the single-file bundle. The site now tracks scroll position and lights the matching dot as each home section comes into view, including on tap. The dot follows the last section whose top has reached the line where anchor jumps land (scroll-padding-top, just under the sticky menu bar), so a tap lights the section you jumped to rather than the one before it, and the dot holds steady through long sections and small-viewport phones instead of dropping out mid-section.
- **One highlighted nav item at a time on touch.** The hover pill stuck on the last-tapped link on phones, so two items looked selected at once — the tapped one and the active one. The hover highlight is now limited to real pointer devices; touch shows only the active item's pill.
- **Tests guard the nav against these regressions.** The scroll-tracking that picks the active section is now a pure function covered by `tools/nav-test.mjs` (a tap lands on the right section, no mid-section dead zone on small phones, no dot on the hero). The post-build check also verifies every same-page nav link targets a real section, that the hover pill stays gated behind `@media (hover: hover)`, and that the active-section line is measured from scroll-padding-top rather than a fixed offset. Both run in `npm test`.

## 3.2.0 · 2026-12-07 · improvement

**Single-register frontend; home reworked.**

- **Boardroom archived from the frontend.** The live site now renders the **Nightshift** register only, **dark by default** (even without JavaScript). Boardroom stays in the token set and is still documented and previewed at `/system` and `/system/kit`, flagged as an active build in progress; the frontend wiring that was removed is recorded in `archive/components/boardroom-style.md`.
- **Register naming retired.** Dropped the `V1`/`V2` labels (they collided with the project's semver) in favour of the register names. Renamed `design-system/V1-Nightshift.md` → `Nightshift.md` and `V2-Boardroom.md` → `Boardroom.md`.
- **Menu-bar control is now a Dark/Light theme toggle** (it previously switched registers); the command palette and status-bar footer match. Stale stored style preferences are cleared on load.
- **Home layout:** archived the `~/work — top` hero terminal and the "Outcomes, stated plainly" band (both in `archive/`); the Selected work grid moved into the hero slot with the role-lens filter above it; the command palette's per-study entries now come from a generated `#work-index` data island. Nav reordered to Work · Approach · About · System. The layer meters moved into the Approach section.
- **Content:** source-of-truth card alternates two headline metrics (auto-rotate, pause on hover/focus, dot controls); global-marketing metric shown as `~13`.
- **Sticky navigation everywhere.** The menu bar now stays pinned at every breakpoint (it previously went static on phones), and the breadcrumb trail is a sticky location bar that stays under it for the whole page, not just the hero. The command-palette trigger rides along in the pinned bar. Anchor jumps and the case-study context rail account for the pinned stack.
- **`/system/kit/` files as an inline viewer.** The old `Files: tokens.json · bundle.css · README.md` line is now a **Files** table whose rows are accordions: expand one to read the file inline — in a code window with its language label, a copy button and an "open raw" link — or open the raw file as before. The source loads on demand when a row is expanded, so the page stays light.

## 3.1.0 · 2026-12-07 · new-release

**JS7: launch.** A portfolio for jessysiete.com and the design system behind it, JS7. The look comes from the `inspo-ui` board (purples, pinks, lilacs, chrome, glass, Y2K-futurism) and from terminal UIs.

- **Two registers, each with a light and a dark theme**, from one token set:
  - **Nightshift** (default) is the after-hours terminal. Phosphor green carries "go"; Hot Wire pink carries selection, the caret, focus, prefixes and links. Violet-black at night, pink LCD plastic by day.
  - **Boardroom** is the glossy chrome-and-glass executive suite: frosted-glass windows over a holographic mesh, chrome title tabs with gem dots, pill controls with a sheen sweep, Unbounded display type, Plus Jakarta Sans for prose and UI, chrome-gradient numerals and holographic 88×31 stickers.
- **Design system JS7.**
  - DTCG `tokens.json` generates `tokens.css`: `light-dark()` colour roles, behavior tokens, and registers listed in `registerMeta`, so `build.mjs`, `site.js` and `tools/contrast.mjs` never name them.
  - Components read tokens only. Registers and modes can be applied to any subtree.
  - The `/system/` page shows both registers side by side, with a comparison table, every component and the computed contrast.
- **Accessible by computation.** `tools/contrast.mjs` checks every pair in all four register × mode themes, including glass composites over the ground and every bloom, both stops of gradient lettering and the glossy primary at text height. Glass goes opaque under reduced transparency, increased contrast or no `backdrop-filter`; gradient text falls back under forced colors; the sheen and lift are off under reduced motion.
- **Zero-dependency static site generator.** Markdown + YAML case studies become one HTML page per URL, Markdown twins, JSON-LD, sitemap, `llms.txt` and `llms-full.txt`, plus a single-file `artifact/index.html`.
- **Four entries:** Inbox → Insight, Single Source of Truth, AI Ops Ecosystem and the TikTok Shop expansion, with evidence tiers and original diagrams.
- **Workstation UI:** window chrome, a `top`-style work index with a role-lens filter, layer meters, readouts, a ⌘K command palette, a status-bar footer and 88×31 badges. `theme-color` and the favicon follow the register.
- **Meta design system** in `design-system-export/project/` for the backend view, written by `tools/export-ds.mjs`: four themes, a component bundle, 14 component cards, a cover, logos and a chrome-and-glass icon set.
- **`/system/kit/`** renders every card from the export live, in all four themes (switchable, or deep-linked with `?theme=`), with each component's contract and the icon set.
- `npm test`: contrast floors and page audit.
