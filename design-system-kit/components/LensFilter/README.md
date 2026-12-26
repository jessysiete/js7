# Lens filter (chips)

`button.chip[aria-pressed]` in a labelled `role="group"`. Filters the process table and the work grid together; an `<output aria-live="polite">` announces "2 of 4 shown". With JavaScript off, everything shows.

- 44px tall, `radius-pill`, `font-ui`.
- On: `--chip-on-bg` (pink bar in Teletype, yellow in Geometric in dark mode, green in light mode). Hover: border → `color-primary`.

Source: `src/site.css` (generated into `components/bundle.css` by `tools/export-ds.mjs`), `design-system/Components.md`. No script required.
