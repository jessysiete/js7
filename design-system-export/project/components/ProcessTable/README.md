# Process table

The work index as `top` output. A real `<table>` with a caption and `scope="col"` headers. Under 700px each row stacks and cells show their column name from `data-l`. Rows carry `data-lenses` for the lens filter.

- **Nightshift:** dashed row rules; hover is a pink tint with a 3px Hot Wire edge (`--row-hover`, `--row-hover-edge`).
- **Boardroom:** planner rows. Glass zebra (`--row-zebra`), tracked uppercase heads, lilac hover with a Power Pink edge.

Source: `src/site.css` (generated into `components/bundle.css` by `tools/export-ds.mjs`), `design-system/Components.md`. No script required.
