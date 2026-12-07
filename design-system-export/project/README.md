# JS7

The design system behind **jessysiete.com**, Jessica Mendez's portfolio. This is the meta design system the portfolio's backend view reads. It is generated from the `mission-control-portfolio` codebase by `tools/export-ds.mjs` and carries hand-authored component cards.

Its two registers were drawn from the `inspo-ui` board (purples, pinks, lilacs, chrome, glass, Y2K-futurism) and from terminal UIs. The site behaves like a **workstation**:
- every block is a window with a title bar
- navigation is a command palette
- the footer is a status line
- the index of work is `top` output

The registers decide who sits at the desk and when.

One token set drives **two registers**, each in light and dark, so this system has **four themes**:

| Theme | Register | In one line |
|---|---|---|
| `nightshift-dark` | Nightshift (live) | 2 a.m.: phosphor green `#74ffad` and Hot Wire pink `#ff4fb8` on violet-black `#0b0912`, pink links, VT323 readouts, scanlines, a magenta horizon glow. |
| `nightshift-light` | Nightshift | Pink LCD plastic `#f3e1ea` (after the Casio 3000): plum ink, deep phosphor `#0b6b3a`, magenta `#b0127a`. |
| `boardroom-light` | Boardroom | 9 a.m. in the glass corner office: pearl `#fbf3fb` under a pink / lilac / aqua holographic mesh, frosted glass, chrome title tabs, Power Pink `#b30d6d`, lilac, violet links. |
| `boardroom-dark` | Boardroom | After hours in the penthouse: plum `#160b1f`, smoked glass over magenta and violet blooms, hot pink `#ff7cc8`, pale lilac links. |

**Boardroom** is the UI Corporate Barbie built, maintains and uses every day.

The two registers differ in material, shape, type and motion, not just colour:

| | Nightshift | Boardroom |
|---|---|---|
| Surfaces | Opaque windows, 1px hairline, no blur | Frosted glass: surface at 62% + `blur(18px) saturate(1.5)`, white rim, top gloss, soft pink-tinted elevation |
| Shape | 3px corners, square keys | 22px windows, 12px wells, **pills** for buttons, chips, inputs, badges, the Dark/Light switch |
| Title bars | Solid chrome, mono path, `[_] [▢] [x]` | Transparent bar, a **chrome-gradient title tab**, three glossy gems `● ● ●` |
| Type | IBM Plex Mono display and UI, Plex Sans prose, VT323 readouts | **Unbounded** display, **Plus Jakarta Sans** prose and UI, tracked uppercase labels, **chrome-gradient** numerals |
| Selection | Hot Wire pink bar | Power Pink pill; lilac text selection |
| Motion | Pink block caret | Sheen sweep across glossy buttons; cards float up into a brighter bloom |
| Badges | 88×31 pixel buttons | Holographic stickers |

## See it live

Every card in `components/` is rendered at **https://jessysiete.com/system/kit/**, in all four themes. Link a theme directly with `?theme=nightshift-dark`, `nightshift-light`, `boardroom-light` or `boardroom-dark`. GitHub shows the cards' HTML as source; the kit page shows them working.

## How to use this project

- **Themes:** set `data-theme` to one of the four ids on any element. `components/bundle.css` defines every token per theme, plus all component CSS. With no `data-theme`, you get `nightshift-dark`.
- **Tokens:** `tokens.json` flattens the source DTCG tokens into the four themes: 38 colours, 6 font families, type groups, spacing, radius, shadow and border. Each colour's `usage` says what it is for, per register.
- **Components:** `components/<Name>/preview.html` is a live card; `README.md` is its contract. Cards reuse the site's class names, so markup here is markup there.
- **Assets:** `assets/Logos/` holds the two favicons. `assets/Icons/` holds 8 chrome and glass glyphs for Boardroom artwork.
- **Regenerate:** `npm run build` (or `npm run ds`) in the repo rewrites `tokens.json`, `components/bundle.css` and the copied docs. It never touches cards, assets, this README or `design-system.json`.

## Principles

1. **Dense but readable.** Never below 13px (`label`); prose under 68 characters a line (`--space-measure`).
2. **The machine is the metaphor, not the costume.** Window chrome, prompts and status lines carry real information.
3. **Functional color.** Color means place, type or status. Status always pairs a color with a word.
4. **Each register has one texture.** Nightshift's is monospace. Boardroom's is material: glass, chrome and gloss.
5. **Honest surfaces, per register.** Nightshift doesn't float. Boardroom does, and its contrast is computed on the glass composite over the ground and every bloom.
6. **Content first, then effects.** Scanlines, caret, sheen, blur and gradient lettering are additive. They turn off under reduced motion, reduced transparency, increased contrast or forced colors.

## Voice

Plain, technical, first-person, short sentences. Say what a control does and confirm it ("Copy email" → "Email copied"). Terminal idioms (`~/work/inbox-insight`, `$ top --work`) belong in chrome and labels, never in the sentences a recruiter has to read. Boardroom keeps the same words; only the material changes.

## Color

Roles, not swatches. Each has a value in all four themes.

- **Grounds:** `bg`, `surface` (the opaque reference for glass), `surface-sunken`, `chrome`, `chrome-hi`, `chrome-lo`, `mesh-1`–`mesh-3` (backdrop blooms).
- **Text:** `text`, `text-secondary`, `text-muted`, `chrome-text`, `text-on-accent`, `text-on-secondary`.
- **Accents:**
  - `primary`, `primary-hover`, `primary-text`, `primary-on-chrome`: green in Nightshift, Power Pink in Boardroom.
  - `secondary`, `secondary-text`: Hot Wire pink in Nightshift, lilac in Boardroom.
- **Interaction:** `link`, `link-hover`, `focus-ring`, `border`.
- **Effects:** `glow`, `scanline`, `readout-hi`, `readout-lo` (the two stops of gradient lettering).
- **Status and place:** `success`, `warning`, `error`, `info`, `section-*`.

Every pair is computed (see `Accessibility.md`). Glass composites, both gradient stops and the glossy primary at text height pass AA in all four themes.

## Type

| Family | Nightshift | Boardroom |
|---|---|---|
| display | IBM Plex Mono 600 | Unbounded 600, × 0.84 |
| body | IBM Plex Sans | Plus Jakarta Sans |
| ui | IBM Plex Mono | Plus Jakarta Sans 500–600 |
| mono | IBM Plex Mono | IBM Plex Mono (code only) |
| readout | VT323 | Unbounded 700, × 0.66, chrome gradient |

## Components

Fourteen cards:
- **Containers:** Window, Evidence tier.
- **Actions:** Button, Segmented control, Lens filter.
- **Forms:** Input.
- **Status:** Badge/Tag, 88×31 badge.
- **Data:** Readout, Meter, Process table.
- **Navigation:** Command palette, Status bar.
- **Feedback:** Toast.

Plus a **Cover**: three windows (a terminal pane, a layer meter, the Dark/Light chips) beside the JS7 name, drawn by whichever theme is active.

## More

- `Nightshift.md`, `Boardroom.md`: what each register is, changes and must not change.
- `Components.md`, `Motion.md`, `Accessibility.md`, `Handoff.md`: copied from `design-system/`.
