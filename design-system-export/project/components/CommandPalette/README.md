# Command palette

A native modal `<dialog>`: ⌘K / Ctrl+K or `/` opens it, Esc closes it, focus returns to the trigger. The input is a `combobox` controlling a `listbox`; ↑/↓ move `aria-activedescendant`, Enter runs.

- Commands: open any page, `style: v1 nightshift` / `style: v2 boardroom` (generated from the register list), theme dark / light / follow system, copy email.
- Selected row: `--chip-on-bg`. Nightshift: a pink bar. Boardroom: a Power Pink pill inside a glass dialog.

Source: `src/site.css` (generated into `components/bundle.css` by `tools/export-ds.mjs`), `design-system/Components.md`. No script required.
