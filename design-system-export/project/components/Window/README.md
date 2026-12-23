# Window

The base container. Every card, panel, dialog, code block and the deep-dive disclosure is a window: a `.chrome` title bar over a `.window-body`.

- **Nightshift:** an opaque pane (`color-surface`) with a 1px hairline and a solid mono title bar showing a path (`~/work/inbox-insight`) and `[_] [▢] [x]`.
- **States:** default · linked hover/focus (border → `color-primary`).
- **A11y:** chrome glyphs are `aria-hidden`. A linked window has one link, stretched over the card.

Source: `src/site.css` (generated into `components/bundle.css` by `tools/export-ds.mjs`), `design-system/Components.md`. No script required.
