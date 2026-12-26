# JS7

The design system behind **jessysiete.com**, a product management portfolio. This is the design system kit: the component cards, tokens and stylesheet behind the live kit page. The cards are made by hand. The tokens, the stylesheet and the design docs are copies that the build writes from `design-system/` and `src/site.css`.

Its look was drawn from the `inspo-ui` board (purples, pinks, lilacs, Y2K-futurism) and from terminal UIs. The site behaves like a **workstation**:
- every block is a window with a title bar
- navigation is a command palette
- the footer is a status line
- the index of work is `top` output

A **style** is a whole look, and a **mode** is dark or light. In this kit, a **theme** is one style in one mode. The live style, Teletype, comes in both modes. A second style, Geometric, is in progress and also comes in both, so there are **four themes**.

| Theme | Style | In one line |
|---|---|---|
| `teletype-dark` | Teletype (live) | Phosphor green `#74ffad` and Hot Wire pink `#ff4fb8` on violet-black `#0b0912`, pink links, VT323 readouts, scanlines, a magenta horizon glow. |
| `teletype-light` | Teletype | Pink LCD plastic `#f3e1ea` (after the Casio 3000): plum ink, deep phosphor `#0b6b3a`, magenta `#b0127a`. |
| `geometric-dark` | Geometric (in progress) | Cream `#f1ead9` on near-black `#11100e`, signal red `#c72b24`, cobalt title bars `#264b98`, construction yellow `#f1b928`. |
| `geometric-light` | Geometric (in progress) | Charcoal `#303030` on sand `#ebdfcc`, brick red `#a1281a`, navy title bars `#17357a`, green rules, links and selection `#4e6851`. |

A style sets material, shape, type and motion as well as colour:

| | Teletype | Geometric |
|---|---|---|
| Surfaces | Opaque windows, 1px hairline, no blur | Flat panels, 1px exposed rule, no shadow |
| Shape | 3px corners, square keys | Square corners throughout |
| Title bars | Solid chrome, mono path, `[_] [▢] [x]` | Solid blue, mono path, `■ ● ▲` |
| Type | IBM Plex Mono display and UI, Plex Sans prose, VT323 readouts | Manrope display, prose and readouts, DM Mono UI |
| Selection | Hot Wire pink bar | Yellow bar in dark mode, green in light mode |
| Motion | Pink block caret | Linked panels shift on hover |
| Badges | 88×31 pixel buttons | 88×31 flat blocks |

## See it live

Every card in `components/` is rendered at **https://jessysiete.com/system/kit/**, in all four themes. Link a theme directly with `?theme=teletype-dark`, `teletype-light`, `geometric-dark` or `geometric-light`. GitHub shows the cards' HTML as source; the kit page shows them working.

## Which files to edit

| Files | Written by | Edit here? |
|---|---|---|
| `tokens.json`, `components/bundle.css` | `tools/export-ds.mjs`, from `design-system/tokens.json` and `src/site.css` | No. The next build overwrites them. |
| `Accessibility.md`, `Components.md`, `Handoff.md`, `Motion.md`, `Teletype.md`, `Geometric.md` | Copied from `design-system/` | No. Edit the originals. |
| `README.md`, `design-system.json`, `components/*/`, `assets/` | By hand | Yes. They exist only here. |

## How to use this project

- **Themes:** set `data-theme` to one of the four ids on any element. `components/bundle.css` defines every token per theme, plus all component CSS. With no `data-theme`, you get `teletype-dark`.
- **Tokens:** `tokens.json` flattens the source DTCG tokens per theme: 39 colours, 5 font families per style, type groups, spacing, radius, shadow and border. Each colour's `usage` says what it is for.
- **Components:** `components/<Name>/preview.html` is a live card; `README.md` is its contract. Cards reuse the site's class names, so markup here is markup there.
- **Assets:** `assets/Logos/` holds the favicon.
- **Regenerate:** `npm run build` (or `npm run ds`) in the repo rewrites `tokens.json`, `components/bundle.css` and the copied docs. It never touches cards, assets, this README or `design-system.json`.

## Principles

1. **Dense but readable.** Never below 13px (`label`); prose under 68 characters a line (`--space-measure`).
2. **The machine is the metaphor, not the costume.** Window chrome, prompts and status lines carry real information.
3. **Functional color.** Color means place, type or status. Status always pairs a color with a word.
4. **Each style has one texture.** Teletype's is monospace; Geometric's is flat color.
5. **Honest surfaces, per style.** Neither style floats.
6. **Content first, then effects.** Scanlines and the caret's blink are additive. They turn off under increased contrast and reduced motion.

## Voice

Plain, technical, first-person, short sentences. Say what a control does and confirm it ("Copy email" → "Email copied"). Terminal idioms (`~/work/inbox-insight`, `$ top --work`) belong in chrome and labels, never in the sentences a recruiter has to read.

## Color

Roles, not swatches. Each has a value in every theme.

- **Grounds:** `bg`, `surface`, `surface-sunken`, `chrome`, `chrome-hi`, `chrome-lo`, `mesh-1`–`mesh-3` (backdrop blooms).
- **Text:** `text`, `text-secondary`, `text-muted`, `chrome-text`, `text-on-accent`, `text-on-secondary`.
- **Accents:**
  - `primary`, `primary-hover`, `primary-text`, `primary-on-chrome`: green in Teletype; red in Geometric, cream or sand on chrome.
  - `secondary`, `secondary-text`: Hot Wire pink in Teletype; yellow in Geometric in dark mode, green in light mode.
  - `secondary-on-chrome`: the same accent on a title bar. Pink in Teletype, yellow in Geometric.
- **Interaction:** `link`, `link-hover`, `focus-ring`, `border`.
- **Effects:** `glow`, `scanline`, `readout-hi`, `readout-lo` (two stops for gradient lettering; no style uses the gradient yet).
- **Status and place:** `success`, `warning`, `error`, `info`, `section-*`.

Every pair is computed (see `Accessibility.md`). They all meet their floor in every theme.

## Type

| Family | Teletype | Geometric |
|---|---|---|
| display | IBM Plex Mono 600 | Manrope 800 |
| body | IBM Plex Sans | Manrope |
| ui | IBM Plex Mono | DM Mono |
| mono | IBM Plex Mono | DM Mono |
| readout | VT323 | Manrope 800 |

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

- `Teletype.md`, `Geometric.md`: what each style is and must not change.
- `Components.md`, `Motion.md`, `Accessibility.md`, `Handoff.md`: copied from `design-system/`.
