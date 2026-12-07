# Segmented control

The Dark / Light theme switch in the menu bar: **Dark**, **Light**. Two `button`s with `aria-pressed` in a labelled `role="group"`; the visible label is the mode name. (The same component previously switched registers — Nightshift / Boardroom — before Boardroom was archived from the frontend; it now toggles the Nightshift light and dark themes.)

- Pressed: `--chip-on-bg` / `--chip-on-fg`. Nightshift: a Hot Wire pink bar with dark text (the '87 file-menu highlight). Boardroom: a Power Pink pill with white text.
- The choice is stored as `js7-theme` and applied before first paint; unknown values are ignored.

Source: `src/site.css` (generated into `components/bundle.css` by `tools/export-ds.mjs`), `design-system/Components.md`. No script required.
