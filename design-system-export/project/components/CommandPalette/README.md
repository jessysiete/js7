# Command palette

A native modal `<dialog>`: ⌘K / Ctrl+K or `/` opens it, Esc closes it, focus returns to the trigger. The input is a `combobox` controlling a `listbox`; ↑/↓ move `aria-activedescendant`, Enter runs.

- Commands: open any page, dark theme, light theme, copy email.
- Selected row: `--chip-on-bg`. Nightshift: a pink bar.

Source: `src/site.css` (generated into `components/bundle.css` by `tools/export-ds.mjs`), `design-system/Components.md`. No script required.
