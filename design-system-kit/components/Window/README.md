# Window

The base container. Every card, panel, dialog, code block and the deep-dive disclosure is a window: a `.chrome` title bar over a `.window-body`.

- **Teletype:** an opaque pane (`color-surface`) with a 1px hairline and a solid mono title bar showing a path (`~/work/inbox-insight`) and `[_] [▢] [x]`.
- **Geometric:** a flat panel with a 1px rule (cream in dark mode, green in light mode), square corners and a solid blue title bar ending in `■ ● ▲`.
- **States:** default · linked hover/focus (border → `color-primary`).
- **Title bar:** the glyphs are decoration, not controls. Where they and the whole title don't both fit, the glyphs are hidden.
- **A11y:** chrome glyphs are `aria-hidden`. A linked window has one link, stretched over the card.

Source: `src/site.css` (generated into `components/bundle.css` by `tools/export-ds.mjs`), `design-system/Components.md`. No script required.
