# Geometric

Geometric is a register in progress, selected with `data-style="geometric"` on any element. It has a dark theme only. You can preview it on `/system/` and in the kit; the rest of the site runs on [Teletype](Teletype.md).

## Brief

A near-black field creates a focused gallery atmosphere. Warm cream type and small, disciplined signals of red, cobalt, yellow and green make the structure visible. It draws on foundational learning systems and Japanese modernist composition, and revises the look of the original portfolio.

It should feel curious, precise and tactile: part study desk, part design archive, part construction kit.

## The dark theme

| Role | Value |
|---|---|
| Ground | Near-black `#11100e`, with a faint cream grid |
| Panels | `#191816`, edged with a 1px cream rule |
| Text | Warm cream `#f1ead9` |
| Primary | Signal red `#c72b24` |
| Chrome | Cobalt `#264b98` |
| Secondary | Construction yellow `#f1b928`: selection bars, chips that are on, focus |
| Links | Pale blue `#9bb7ff`, underlined |
| Success | Green `#79b995` |

There is no light theme yet. Until there is, each color repeats its dark value in both slots of `tokens.json`, and a Geometric panel stays dark whatever `data-theme` says.

## What it looks like

| Concern | Geometric |
|---|---|
| Surfaces | Flat and opaque. No shadow, blur, glow or scanlines |
| Shape | Square corners, 1px exposed rules |
| Title bars | Solid cobalt, a mono path title, `■ ● ▲` |
| Type | Manrope for display, prose and readouts; DM Mono for labels, buttons and code |
| Display type | Weight 800, tightly tracked, short lines. Card titles are looser, so words stay apart at 20px |
| Labels | Table heads and field labels are uppercase and tracked |
| Selection | A yellow bar with near-black text |
| Meters | A solid red bar |
| Linked panels | The edge turns red and the panel shifts by `--lift`. Nothing floats |
| 88×31 badges | Flat blocks with a cream rule |

## Differences from the first draft

- **Primary hover deepens** to `#a4211c`. The draft brightened the red, which dropped the button text below 4.5:1.
- **Links keep a solid underline.** The draft had none, and the link color is too close to body text to be the only cue.

## What must not change

- **Content and structure.** The HTML, reading order and headings are the same in every register.
- **Near-black dominates.** The primary colors are signals, never a rainbow wash.
- **Red as text** goes through `primary-text`; the raw `primary` is for fills and UI. Red and green are never the only difference between two states.
- **Shapes never sit over text** or get in the way of the reading order.

## Still to come

- A light theme.
- Circles, squares and triangles as decorative accents. They are accents, not a code: a shape never stands for a layer, role or category.
- Assembly motion: shapes settle into place once, with nothing looping, and everything stays still under reduced motion.
- A control for choosing the style on the live site.
