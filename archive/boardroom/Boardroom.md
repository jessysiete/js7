# Boardroom

> **Retired 2026-12-15.** Boardroom left the live site in 3.2.0 (2026-12-07). Jessica decided on 2026-12-15 to replace it instead of bringing it back, and JS7-1162 then took it out of the design system. This page is the register's last spec, kept as written, so "now" in it means then. The files beside it hold what the spec describes: `tokens.json`, `component-tokens.css`, `favicon-boardroom.svg` and `icons/`.

Boardroom is the second register. It is selected with `data-style="boardroom"` on `<html>` or any element. It only overrides tokens and adds no markup.

## The brief

*The UI that Corporate Barbie created, maintains and uses every day.* It is a glossy, hyper-organized executive suite:
- frosted-glass panels over holographic light
- chrome title tabs and pill-shaped everything
- a planner-perfect work index
- numbers that look like polished chrome lettering

It is still a working tool: the same workstation, run from the corner office.

The board pieces it draws on:
- the iridescent glass cursor and folders, and the chrome 3D icons (palette, pushpin, flower, star, trophy, balloon dog)
- pink Winamp skins and the pink "Now Playing" player
- the pink Y2K dialogs, the translucent purple Gameboy and the purple flip phone
- the holographic mesh gradients and the DSGN.HOUSE palette (Void Black, Synth Magenta, Holographic Pearl)
- the weekly planner

## Why a register this different

Nightshift says *this person builds systems*. Boardroom says *and runs them with polish*. It is also the system's stress test. The two registers differ in material (opaque vs glass), shape (3px vs pill), type (mono vs geometric sans), elevation (hairline vs soft bloom) and motion (caret vs sheen). If all of that is a token swap, the system is real.

## The two themes

| | Light · "9 a.m., corner office" | Dark · "after hours, penthouse" |
|---|---|---|
| Ground | Pearl blush `#fbf3fb` under three holographic blooms: pink `#ffd0ea`, lilac `#e2d4ff`, aqua `#cdf2ef` | Plum `#160b1f` under dim blooms: magenta `#5e1752`, violet `#35207a`, teal `#12414b` |
| Glass | White at 62% + `blur(18px) saturate(1.5)`, white rim, top gloss | `#2a1838` at 62% + blur, faint white rim, faint gloss |
| Text | Aubergine `#2b1030` | Pearl `#fbeefe` |
| Primary | Power Pink `#b30d6d`, white text, glossy | Hot pink `#ff7cc8`, aubergine text, glossy |
| Secondary | Lilac `#c9b3ff` | Lilac `#b9a3ff` |
| Links | Deep violet `#6a2bd9` | Pale lilac `#cdb6ff` |
| Chrome | `#ffffff → #ebe5f2 → #d8d1e5` polished metal | `#574569 → #3a2a4b → #2e1f3d` gunmetal |
| Readouts | Chrome gradient `#85638f` ↔ `#2b1030` | Chrome gradient `#ffffff` ↔ `#a58cbf` |

## What changes from Nightshift

| Concern | Nightshift | Boardroom |
|---|---|---|
| Surfaces | Opaque, hairline | Frosted glass, white rim, soft pink-tinted elevation (`--shadow`), a brighter bloom when raised |
| Corners | 3px | 22px windows, 12px wells, pill controls (`--radius-pill: 999px`) |
| Title bars | Solid chrome bar, mono path | Transparent bar; the title sits in a **chrome-gradient pill tab**; three gems `● ● ●` in pink, lilac and aqua |
| Display type | Plex Mono 600 | **Unbounded** 600, tracking −0.03em, set 16% smaller (`--display-scale: 0.84`) |
| Hero name | Phosphor with a pink RGB split | **Chrome lettering**: a four-stop gradient clipped to the text, with a soft pink drop shadow |
| UI labels | Mono | **Plus Jakarta Sans** 500–600; table heads and field labels in tracked uppercase |
| Buttons | Square, outlined, 1px nudge | Glossy pills: a white gloss band over the fill and an inner highlight. A **sheen** sweeps across on hover; press scales to 0.98 |
| Chips, inputs, badges, tags | Square | Pills. Badges get a 10% tint of their status colour; tags are lilac-tinted |
| Selection | Pink bar | Power Pink pill (chips, the Dark/Light switch, palette); lilac `::selection` |
| Process table | Pink hover edge | Glass zebra rows, lilac hover with a pink edge |
| Meters | Striped green | Pink → lilac gradient pills |
| Status bar | Terminal line | Glass **agenda ribbon**: each field is a chip |
| 88×31 badges | Pixel buttons | **Holographic stickers**: pink/lilac/aqua gradient, white rim, rounded |
| Prefixes | `## `, `○`/`●`, `/`, `[+] expand` | `✦ `, `✦` on the current page, `›`, `+ Expand` |
| Scanlines / grid | On at night / faint grid | None |

## What must not change

- **Content and structure.** The HTML, reading order and headings are the same.
- **Accessibility floors.** Contrast is computed on the **glass composite**: surface at 62% over the bare ground and over each bloom. The computation covers the glossy primary at text height and both stops of every gradient used for text (each ≥3:1, since it is only used at large sizes).
- **Fallbacks.**
  - `prefers-reduced-transparency: reduce`, `prefers-contrast: more` and browsers without `backdrop-filter` get opaque surfaces.
  - `forced-colors` drops gradient lettering for `CanvasText`.
  - Reduced motion removes the sheen and the lift.
- **Reading comfort.** Prose is 17px, under 70 characters a line, in Plus Jakarta Sans. Unbounded is for headings and numerals only.

## Implementation

```css
/* tokens.css (generated from tokens.json) */
[data-style="boardroom"] {
  --color-bg: light-dark(#fbf3fb, #160b1f);
  --radius: 22px;
  --radius-pill: 999px;
  --glass-filter: blur(18px) saturate(1.5);
  --glass-alpha: 62%;
  --display-scale: 0.84;
  /* … */
}

/* site.css: component tokens */
[data-style="boardroom"] {
  --window-fill: linear-gradient(180deg, light-dark(rgb(255 255 255 / .5), rgb(255 255 255 / .07)), transparent 42%),
                 color-mix(in srgb, var(--color-surface) var(--glass-alpha), transparent);
  --chrome-title-fill: linear-gradient(180deg, var(--color-chrome-hi), var(--color-chrome) 46%, var(--color-chrome-lo) 54%, var(--color-chrome-hi));
  --sheen: linear-gradient(105deg, transparent 30%, rgb(255 255 255 / .55) 50%, transparent 70%);
  --readout-fill: linear-gradient(180deg, var(--color-readout-hi), var(--color-readout-lo) 47%, var(--color-readout-hi) 53%, var(--color-readout-lo));
}
```

Components never test `[data-style]`. If a new component needs a register difference, add a behavior token to `tokens.json` (or a component token in `site.css`'s token layer) and read it.
