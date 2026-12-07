# Components

Twelve families. Each reads role tokens only, so it renders in Nightshift or Boardroom, light or dark, wherever it's placed. Live specimens are on `/system/`.

## Window
The base container. A `.chrome` title bar (path-style title, optional pill, decorative glyphs) over a `.window-body`. Nightshift: an opaque pane with a solid mono title bar. Boardroom: frosted glass (`--window-fill`, `--glass-filter`), a chrome-gradient title tab and three gem dots. Cards, context panels, decisions, code blocks, dialogs and the deep-dive disclosure are all windows.
- **Use** for a separate object: a work entry, a panel of facts, a dialog.
- **Don't** wrap running prose in windows; sections carry prose.
- **States:** default · linked hover/focus (Nightshift: border → primary; Boardroom: lifts by `--lift` into `--shadow-raised`).
- **A11y:** chrome glyphs are `aria-hidden`; a linked window has one link (`.stretch` covers the card), no nested controls.

## Button
`btn-primary` (one per view), `btn-secondary`, `btn-ghost`; `btn-sm` for chrome. Minimum 44px tall (36px for `sm` inside chrome bars, which sit in a 44px-tall row).
- **Shape:** `--radius-pill`. Nightshift: square mono keys. Boardroom: glossy pills (`--btn-fill`, `--btn-gloss` over the primary fill) with an inner highlight.
- **States:** hover (border → primary; in Boardroom the `--sheen` highlight sweeps across once) · active (`--btn-press`: 1px nudge or 0.98 scale) · focus-visible (3px `--color-focus-ring` outline).
- Text is an action verb; confirmation goes to a toast ("Copy email" → "Email copied").

## Segmented control
The Dark / Light theme switch in the menu bar. Two `button`s with `aria-pressed`, inside `role="group"` with an `aria-label`. The pressed button takes `--chip-on-bg` (a pink bar in Nightshift, a Power Pink pill in Boardroom). The same component previously switched registers (Nightshift/Boardroom); since Boardroom was archived from the frontend it now toggles the Nightshift light and dark themes.

## Input
Label above, 16px input (no iOS zoom), help text below via `aria-describedby`. Error: `aria-invalid="true"`, error-colored border, and a help line that states the fix in words.

## Badge / Tag
- **Badge:** status. A `.dot` (square in Nightshift, round in Boardroom) **and** a word; Boardroom tints the pill with 10% of the status colour. Tones: `success` (built, live), `warning` (being finalized, being verified), `info` (proposed), `error`.
- **Tag:** non-interactive label: mono on a sunken fill (Nightshift) or a lilac-tinted pill (Boardroom). Max four per card.

## Readout
Metric numerals with a plain-language label: VT323 phosphor in Nightshift; chrome-gradient Unbounded in Boardroom (`--readout-fill` clipped to the text, sized by `--readout-scale`). Metrics only; never running text. Forced colors drop the gradient for `CanvasText`. Numbers don't wrap (`white-space: nowrap`).

## Meter
`role="meter"` with `aria-valuemin/max/now` and an `aria-label` that states the value in words. Nightshift: a striped fill that reads as block characters. Boardroom: a pink → lilac pill. Used for layer coverage.

## Process table
The work index as `top` output. A real `<table>` with a caption and `scope="col"` headers. Under 700px each row stacks; cells show their column name from `data-l`. Rows carry `data-lenses` for filtering. Hover: a `--row-hover` tint with a 3px `--row-hover-edge`; Boardroom adds glass zebra rows.

## Lens filter (chips)
`button.chip[aria-pressed]` in a labelled `role="group"`. Filters the process table and the work grid together; an `<output aria-live="polite">` announces "2 of 4 shown". With JavaScript off, everything shows.

## Command palette
A native modal `<dialog>`: ⌘K / Ctrl+K or `/` opens it, Esc closes it, focus returns to the trigger. The input is a `combobox` controlling a `listbox`; ↑/↓ move `aria-activedescendant`, Enter runs. Commands: open any page, switch style, switch theme, copy email. Values are written with `textContent`.

## Toast
Polite live region, bottom-right. Auto-dismiss at 5s, paused on hover. Never the only place an outcome is stated for a destructive action (there are none on this site).

## Status bar
The page footer: `● ready · path · style · theme · version · build date` (a terminal status line in Nightshift, a glass agenda ribbon of chips in Boardroom), then contact, machine-readable links, and the 88×31 badges. The theme value is a button that cycles auto → dark → light.

## Location bar
The breadcrumb trail (`nav.crumbs.locationbar`) rendered as the first child of a page's `<article>`, so it sticks under the menu bar for the whole scroll, not just the hero. Sits at `top: var(--menubar-h)` (measured by `site.js` into `--menubar-h` / `--chrome-offset`, with static fallbacks that grow under 760px where the menu bar wraps). The menu bar itself stays sticky at every breakpoint; the context rail (`.study-aside`) and anchor `scroll-padding-top` both offset by `--chrome-offset`. Translucent fill that goes opaque under reduced transparency / increased contrast / no `backdrop-filter`. Home has none (it is the root).

## Evidence tier
Layer-3 technical evidence in a native `<details class="deep window">`. Collapsed by default for skimmers, present in the HTML for crawlers, printed expanded. Summary shows `--disclose-open` / `--disclose-close` via CSS: `[+] expand` / `[−] collapse` in Nightshift, `+ Expand` / `− Collapse` in Boardroom.

## File viewer
On `/system/kit/`, the exported sources (`tokens.json`, `bundle.css`, `README.md`) as a table-headed list (`.kit-files`) whose rows are native `<details class="kit-file-d">` accordions. The summary row aligns to the header (File · Role · Format · size) with a `+` / `−` cue; expanding reveals the file in a `.code` window with its language label, a `data-copy-code` button and an "Open raw" link. The source is **lazy-loaded on first expand** (`site.js` `fetch`es the raw file into the `<pre>`, which is capped at `60vh`), so the page stays light. Without JavaScript the row still expands to its description and the "Open raw" link. No syntax highlighting — the same plain, language-labelled `.code` block used everywhere else.

## 88×31 badge
Y2K web buttons for site facts ("built in public", "no trackers", "llms.txt", "0 deps static"). Real text. Nightshift: VT323 pixel buttons with an outset border. Boardroom: holographic stickers (mesh gradient, white rim, rounded). Every badge must be true.

## Diagrams
Original HTML diagrams (not images) so they theme, reflow and stay readable by crawlers: `.flow` station rows (wrap on desktop, stack with ↓ under 600px), branch lanes, the agent catalog grid with status badges, and the rollout board (flex bars with hatched buffers). Every diagram has a `<figcaption>` stating that it is original and what it does not claim.
