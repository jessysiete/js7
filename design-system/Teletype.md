# Teletype

Teletype is the default register. It is selected with `data-style="teletype"` on `<html>` or any element. It is a terminal: a phosphor-green workstation lit with **Hot Wire pink**.

## Why the name

Named for the machines that turned plain text into printed pages, the way this site turns Markdown into HTML. Formerly Nightshift, a name that suited the dark theme but not the light one. The themes have no names of their own, only dark and light.

## Why the look

The workstation metaphor argues *this person builds systems*. The pink comes from the `inspo-ui` board:
- the neon WATCHER / PLAYER buttons
- the 1987 file manager whose selected row is a solid pink bar
- the magenta synthwave grid
- the pink Casio 3000 LCD

Pink gives the terminal a second voice for selection and emphasis, so green can mean "go" (the call to action, meters, readouts) and nothing else.

## The two themes

| | Light | Dark |
|---|---|---|
| Ground | Pink LCD plastic `#f3e1ea`, faint pink grid | Tube black with a violet cast `#0b0912`, faint pink grid, a magenta horizon glow at the foot of the page |
| Windows | Pale pink `#fcf3f8`, hairline `#8a5f78` | `#13101d`, hairline `#7a5a96` |
| Text | Plum ink `#21122a` | Phosphor white `#e4f9ea` |
| Primary (green) | Deep phosphor `#0b6b3a` | Phosphor `#74ffad` with bloom |
| Secondary (pink) | Magenta `#b0127a` | Hot Wire `#ff4fb8` |
| Links | `#a3105f` | `#ff7cc8` |
| Scanlines | Off | On |

## What it looks like

| Concern | Teletype |
|---|---|
| Surfaces | Opaque. A 1px hairline, no blur, no soft shadow. The active window drops a hard 3px slab |
| Title bars | Solid chrome, a mono path title, `[_] [▢] [x]` |
| Type | IBM Plex Mono for display, chrome and labels; Plex Sans for prose; VT323 for readouts |
| Hero name | Phosphor text with a pink RGB-split shadow (`0.05em` offset) and green bloom in dark mode |
| Selection | A solid pink bar with dark text: `::selection`, chips that are on, the Dark/Light switch, palette rows |
| Focus ring | Hot Wire pink, 3px |
| Caret | A pink block, `steps(1)` blink |
| `##` prefix · list markers · wordmark `[@]` | Pink (`secondary-text`) |
| Process table hover | A pink tint with a 3px pink edge |
| Meters | Striped green block characters |
| 88×31 badges | Pixel buttons, outset border, VT323 |

## What must not change

- **Content and structure.** The HTML, reading order and headings are the same in every register.
- **Accessibility floors.** Pink and green are used as text only through their `-text` roles, which pass 4.5:1 on every ground they appear on.
- **Motion budget.** There is one purposeful motion: the boot line types once, then the caret blinks. Scanlines are static.
