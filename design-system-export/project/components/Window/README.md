# Window

The base container. Every card, panel, dialog, code block and the deep-dive disclosure is a window: a `.chrome` title bar over a `.window-body`.

- **Nightshift:** an opaque pane (`color-surface`) with a 1px hairline and a solid mono title bar showing a path (`~/work/inbox-insight`) and `[_] [▢] [x]`.
- **Boardroom:** frosted glass (`--window-fill`: surface at `--glass-alpha` 62% + a top gloss, `--glass-filter` blur 18px), a white rim (`--window-border`), soft pink-tinted elevation (`shadow`). The title sits in a **chrome-gradient pill tab** (`--chrome-title-fill` from `chrome-hi` / `chrome` / `chrome-lo`). The glyphs become three gems (pink, lilac, aqua).
- **States:** default · linked hover/focus (Nightshift: border → `color-primary`; Boardroom: lifts `--lift` −3px into `shadow-raised`).
- **A11y:** chrome glyphs are `aria-hidden`. A linked window has one link, stretched over the card. Glass goes opaque under reduced transparency, increased contrast, or without `backdrop-filter`.

Source: `src/site.css` (generated into `components/bundle.css` by `tools/export-ds.mjs`), `design-system/Components.md`. No script required.
