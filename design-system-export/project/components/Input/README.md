# Input

Label above, 16px input (no iOS zoom), help text below via `aria-describedby`.

- Nightshift: a sunken well, 2px corners, mono label.
- Boardroom: a pill on `surface-sunken`, label in tracked uppercase (`--label-transform`, `--label-tracking`).
- **Error:** `aria-invalid="true"`, `color-error` border, and a help line that states the fix in words.
- Edges use `color-border` (≥3:1 in all four themes, including on glass).

Source: `src/site.css` (generated into `components/bundle.css` by `tools/export-ds.mjs`), `design-system/Components.md`. No script required.
