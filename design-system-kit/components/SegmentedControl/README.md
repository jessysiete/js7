# Segmented control

The Dark / Light mode switch in the menu bar's style panel: **Dark**, **Light**. Two `button`s with `aria-pressed` in a labelled `role="group"`; the visible label is the mode name.

- Pressed: `--chip-on-bg` / `--chip-on-fg`. Teletype: a Hot Wire pink bar with dark text (the '87 file-menu highlight). Geometric: a yellow bar with near-black text in dark mode, a green bar with sand text in light mode.
- **Shape:** `radius-pill` around both buttons: square in Teletype, round ends in Geometric.
- In the menu bar, the pressed button takes `--menu-chip-on-bg` / `--menu-chip-on-fg`, so a style can pick a color that shows on its bar.
- The choice is stored as `js7-theme` (an old name, kept so saved choices survive) and applied before first paint; unknown values are ignored.

Source: `src/site.css` (generated into `components/bundle.css` by `tools/export-ds.mjs`), `design-system/Components.md`. No script required.
