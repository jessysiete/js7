# JS7

The design system behind **jessysiete.com**, Jessica Mendez's portfolio. This is the meta design system the portfolio's backend view reads. It is generated from the `mission-control-portfolio` codebase by `tools/export-ds.mjs` and carries hand-authored component cards.

Its look was drawn from the `inspo-ui` board (purples, pinks, lilacs, Y2K-futurism) and from terminal UIs. The site behaves like a **workstation**:
- every block is a window with a title bar
- navigation is a command palette
- the footer is a status line
- the index of work is `top` output

The live register, Nightshift, comes in dark and light, so this system has **two themes**. A second register is planned.

| Theme | Register | In one line |
|---|---|---|
| `nightshift-dark` | Nightshift (live) | 2 a.m.: phosphor green `#74ffad` and Hot Wire pink `#ff4fb8` on violet-black `#0b0912`, pink links, VT323 readouts, scanlines, a magenta horizon glow. |
| `nightshift-light` | Nightshift | Pink LCD plastic `#f3e1ea` (after the Casio 3000): plum ink, deep phosphor `#0b6b3a`, magenta `#b0127a`. |

A register sets material, shape, type and motion as well as colour:

| | Nightshift |
|---|---|
| Surfaces | Opaque windows, 1px hairline, no blur |
| Shape | 3px corners, square keys |
| Title bars | Solid chrome, mono path, `[_] [▢] [x]` |
| Type | IBM Plex Mono display and UI, Plex Sans prose, VT323 readouts |
| Selection | Hot Wire pink bar |
| Motion | Pink block caret |
| Badges | 88×31 pixel buttons |

## See it live

Every card in `components/` is rendered at **https://jessysiete.com/system/kit/**, in both themes. Link a theme directly with `?theme=nightshift-dark` or `nightshift-light`. GitHub shows the cards' HTML as source; the kit page shows them working.

## How to use this project

- **Themes:** set `data-theme` to one of the two ids on any element. `components/bundle.css` defines every token per theme, plus all component CSS. With no `data-theme`, you get `nightshift-dark`.
- **Tokens:** `tokens.json` flattens the source DTCG tokens per theme: 38 colours, 5 font families, type groups, spacing, radius, shadow and border. Each colour's `usage` says what it is for.
- **Components:** `components/<Name>/preview.html` is a live card; `README.md` is its contract. Cards reuse the site's class names, so markup here is markup there.
- **Assets:** `assets/Logos/` holds the favicon.
- **Regenerate:** `npm run build` (or `npm run ds`) in the repo rewrites `tokens.json`, `components/bundle.css` and the copied docs. It never touches cards, assets, this README or `design-system.json`.

## Principles

1. **Dense but readable.** Never below 13px (`label`); prose under 68 characters a line (`--space-measure`).
2. **The machine is the metaphor, not the costume.** Window chrome, prompts and status lines carry real information.
3. **Functional color.** Color means place, type or status. Status always pairs a color with a word.
4. **Each register has one texture.** Nightshift's is monospace.
5. **Honest surfaces, per register.** Nightshift doesn't float.
6. **Content first, then effects.** Scanlines and the caret's blink are additive. They turn off under increased contrast and reduced motion.

## Voice

Plain, technical, first-person, short sentences. Say what a control does and confirm it ("Copy email" → "Email copied"). Terminal idioms (`~/work/inbox-insight`, `$ top --work`) belong in chrome and labels, never in the sentences a recruiter has to read.

## Color

Roles, not swatches. Each has a value in both themes.

- **Grounds:** `bg`, `surface`, `surface-sunken`, `chrome`, `chrome-hi`, `chrome-lo`, `mesh-1`–`mesh-3` (backdrop blooms).
- **Text:** `text`, `text-secondary`, `text-muted`, `chrome-text`, `text-on-accent`, `text-on-secondary`.
- **Accents:**
  - `primary`, `primary-hover`, `primary-text`, `primary-on-chrome`: green in Nightshift.
  - `secondary`, `secondary-text`: Hot Wire pink in Nightshift.
- **Interaction:** `link`, `link-hover`, `focus-ring`, `border`.
- **Effects:** `glow`, `scanline`, `readout-hi`, `readout-lo` (two stops for gradient lettering; Nightshift uses neither).
- **Status and place:** `success`, `warning`, `error`, `info`, `section-*`.

Every pair is computed (see `Accessibility.md`). They all meet their floor in both themes.

## Type

| Family | Nightshift |
|---|---|
| display | IBM Plex Mono 600 |
| body | IBM Plex Sans |
| ui | IBM Plex Mono |
| mono | IBM Plex Mono |
| readout | VT323 |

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

- `Nightshift.md`: what the register is and must not change.
- `Components.md`, `Motion.md`, `Accessibility.md`, `Handoff.md`: copied from `design-system/`.
