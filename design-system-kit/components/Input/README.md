# Input

Label above, 16px input (no iOS zoom), help text below via `aria-describedby`.

- Teletype: a sunken well, 2px corners, mono label. Geometric: the same well with 8px corners (`radius-control`) and an uppercase label.
- **Error:** `aria-invalid="true"`, `color-error` border, and a help line that states the fix in words.
- Edges use `color-border` (≥3:1 in every style and mode).

Source: `src/site.css` (generated into `components/bundle.css` by `tools/export-ds.mjs`), `design-system/Components.md`. No script required.
