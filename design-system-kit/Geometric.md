# Geometric

Geometric is the second style, selected with `data-style="geometric"` on `<html>` or any element. It has a dark and a light mode. Visitors choose it with the Style button in the menu bar; until they do, the site runs on [Teletype](Teletype.md).

## Brief

In dark mode, a near-black field creates a focused gallery atmosphere. Warm cream type and small, disciplined signals of red, cobalt, yellow and green make the structure visible. It draws on foundational learning systems and Japanese modernist composition, and revises the look of the original portfolio.

It should feel curious, precise and tactile: part study desk, part design archive, part construction kit.

## Dark mode

| Role | Value |
|---|---|
| Ground | Near-black `#11100e`, with a faint grid of cream dots, 24px apart |
| Panels | `#191816`, edged with a 1px cream rule |
| Text | Warm cream `#f1ead9` |
| Primary | Signal red `#c72b24` |
| Chrome | Cobalt `#264b98` |
| Secondary | Construction yellow `#f1b928`: selection bars, chips that are on, focus |
| Links | Pale blue `#9bb7ff`, underlined |
| Success | Green `#79b995` |

## Light mode

The palette comes from the original portfolio, sampled from its archived pages.

| Role | Value |
|---|---|
| Ground and panels | Sand `#ebdfcc`, with a faint grid of charcoal dots, 24px apart. Panels are outlined, not filled |
| Panel edges | A 1px green rule `#4e6851` |
| Text | Charcoal `#303030` |
| Primary | Brick red `#a1281a`, also the readouts |
| Chrome | Navy `#17357a` |
| Secondary | Green `#4e6851`: selection bars, chips that are on |
| On chrome | Yellow `#fbc359`: focus on a solid bar |
| Links | A deeper green `#405743`, underlined |
| Focus | Indigo `#2d3e90` |

## What it looks like

| Concern | Geometric |
|---|---|
| Surfaces | Flat and opaque. No shadow, blur, glow or scanlines |
| Shape | Buttons, filters, tags, badges and meters are fully round. Cards have 10px corners, inputs and command rows 8px, wells and toasts 6px. 1px exposed rules |
| Cards | A folder: the mono path title sits in an outlined tab standing on the card's frame. No title bar and no glyphs. A closed disclosure is a plain rounded card, and grows its tab when it opens |
| Menu bar | The page's color, over a 4px rule. Each section has a color, shown as a dot beside its name. The current section is a filled tab, and the rule takes its color. On phones the tabs fill the screen's width |
| Sections | Work is blue, Skills purple, About red, System green. Home, and any page outside the menu, has a magenta rule and no tab |
| Solid bars | The command palette, the code viewer and the footer: cobalt in dark mode, navy in light mode |
| Type | Manrope for display, prose and readouts; DM Mono for labels, buttons and code |
| Display type | Weight 800, tightly tracked, short lines. Card titles are looser, so words stay apart at 20px |
| Labels | Table heads and field labels are uppercase and tracked |
| Selection | Dark mode: a yellow bar with near-black text. Light mode: a green bar with sand text |
| Meters | A solid red bar |
| Linked panels | The edge turns red and the panel shifts by `--lift`. Nothing floats |
| 88×31 badges | Flat blocks with a 1px rule |

## Differences from the first draft

- **Primary hover deepens** to `#a4211c`. The draft brightened the red, which dropped the button text below 4.5:1.
- **Links keep a solid underline.** The draft had none, and the link color is too close to body text to be the only cue.
- **The light palette is the original portfolio's.** The draft used a yellower cream, black ink and a brighter cobalt, with green only for status.
- **The light accent isn't the color of the bars.** In the draft both were cobalt, so a pressed button disappeared into the menu bar. Selection is green on the page, and yellow marks what sits on a solid bar.
- **Corners are round.** The draft was square throughout, which left Geometric with Teletype's shapes in other colors.
- **Link text is deeper than the original green**, so it passes 4.5:1 in wells and on hover tints too.

## What must not change

- **Content and structure.** The HTML, reading order and headings are the same in every style.
- **The ground dominates.** Near-black in dark mode, sand in light mode. The primary colors are signals, never a rainbow wash. The menu bar is the one place all the section colors show together.
- **Red as text** goes through `primary-text`; the raw `primary` is for fills and UI. Red and green are never the only difference between two states.
- **Only the menu's tab is filled.** Card tabs are outlined, so a filled tab always means "you are here". The section's color supports that and never replaces it.
- **Shapes never sit over text** or get in the way of the reading order.

## Still to come

- Circles, squares and triangles as decorative accents. They are accents, not a code: a shape never stands for a layer, role or category.
- Assembly motion: shapes settle into place once, with nothing looping, and everything stays still under reduced motion.
- A control for choosing the style on the live site.
