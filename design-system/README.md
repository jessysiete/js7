# JS7

The design system behind **jessysiete.com**, a product management portfolio. Its look was drawn from the `inspo-ui` board, which is full of purples, pinks, lilacs and Y2K-futurist objects, and from the terminal UIs the site is built around. The site behaves like a **workstation**:
- every block is a window with a title
- navigation is a command palette
- the footer is a status line
- the work index is `top` output

A **style** is a whole look; a **mode** is dark or light. There are two styles, Teletype and Geometric, and each has **both modes**. Visitors pick a style and a mode in the menu bar.

| Style | What it is | Light mode | Dark mode |
|---|---|---|---|
| **`teletype`** (default) | A terminal, named for the machines that turned plain text into printed pages. | **Pink LCD plastic** (after the Casio 3000 handheld): plum ink, deep phosphor and magenta. | **Tube black with a violet cast**: phosphor green and Hot Wire pink, scanlines, a magenta horizon glow. |
| **`geometric`** | A flat gallery of folder cards, round controls, exposed rules and primary-color signals. | **Sand**: charcoal type, navy bars, brick red, green rules and links. | **Near-black**: cream type, signal red, cobalt bars, construction yellow. |

A style sets **material, shape, type and motion** as well as colour:

| | Teletype | Geometric |
|---|---|---|
| Surfaces | Opaque windows, 1px hairlines | Flat panels, 1px exposed rules |
| Shape | 3px corners, square keys | Round buttons, 10px card corners |
| Card titles | A solid bar: mono path, `[_] [▢] [x]` | An outlined folder tab: mono path |
| Menu bar | A solid bar, a dot on the current page | The page's color, a color per section: a dot on each item, a filled tab and a thick rule for the current one |
| Type | IBM Plex Mono / Sans, VT323 readouts | Manrope, DM Mono labels |
| Accent | Phosphor green + Hot Wire pink | Red + blue; selection is yellow in dark mode, green in light mode |
| Motion | A blinking pink caret | Linked panels shift on hover |

Full specs: [`Teletype.md`](Teletype.md), [`Geometric.md`](Geometric.md). The site starts in Teletype, in dark mode.

## Principles

1. **Dense but readable.** More content per screen than a marketing site. Text never goes below 13px, and prose stays under 70 characters a line.
2. **The machine is the metaphor, not the costume.** Window chrome, prompts and status lines must carry real information: a path, a status, a count. A decoration with nothing to say is removed.
3. **Functional color.** Color means place, type or status. Status always pairs a color with a word.
4. **Each style has one texture.** Teletype's texture is monospace: IBM Plex Mono for chrome, labels and ids, with prose in Plex Sans. VT323 is for metrics only. Geometric's is flat color and simple shapes. The shapes are decoration, and the one exception to principle 2.
5. **Honest surfaces, per style.** Teletype surfaces don't float: a hairline edge, no blur, no soft shadow. A style with glass surfaces has its contrast computed on the glass composite, never on the opaque swatch.
6. **Content first, then effects.** Every page is complete static HTML. The following are all additive: scanlines, the caret and view transitions. Each switches off under reduced motion or increased contrast.

## Voice

Plain, technical, first-person, short sentences. Say what a control does and confirm it ("Copy email" → "Email copied"). Terminal idioms (`~/work/inbox-insight`, `$ top --work`) are allowed in chrome and labels, never in the sentences a recruiter has to read.

## Foundations

- **Color.** 39 role tokens. Each is one `light-dark()` declaration, so both modes live together.
  - Grounds and text: `bg`, `surface`, `surface-sunken`, `chrome`, `chrome-hi`, `chrome-lo`, `chrome-text`, `border`, `text`, `text-secondary`, `text-muted`, `text-on-accent`.
  - Accents: `primary`, `primary-hover`, `primary-text`, `primary-on-chrome`, and the new second accent `secondary`, `secondary-text`, `secondary-on-chrome`, `text-on-secondary`.
  - Interaction: `link`, `link-hover`, `focus-ring`.
  - Effects: `glow`, `scanline`, `readout-hi`, `readout-lo`, and the three backdrop blooms `mesh-1`–`mesh-3`.
  - Status and place: the status set and five `section-*` accents.
  - See [Accessibility](Accessibility.md) for the computed contrast of every pair in every style and mode.
- **Type.**
  - Faces: `--font-display` (Plex Mono), `--font-body` (Plex Sans), `--font-ui` (Plex Mono), `--font-mono` (Plex Mono, code only), `--font-readout` (VT323).
  - Fluid scale: `--text-display`, `h1`–`h3`, `body-lg`, `body`, `body-sm`, `label` (13px floor), `readout`.
- **Space.** 4px base (`--space-3xs` → `--space-3xl`) plus layout tokens: `--space-section` (fluid band gap), `--space-gutter` (≥16px), `--space-measure` (68ch), `--space-page` (1240px), `--space-tap` (44px).
- **Shape.** `--radius`, `--radius-sm`, `--radius-control`, `--radius-pill`, `--border-width`, `--border-strong`, `--shadow`, `--shadow-raised`.
  - Teletype: 3px corners, outline-only shadow. Geometric: 10px corners, round controls, no shadow.
- **Behavior tokens.** These are style switches that would otherwise need `[data-style]` selectors in components:
  - Display type: `--display-transform`, `--display-weight`, `--display-stretch`, `--display-tracking`, `--display-leading`, `--display-scale`.
  - Labels and links: `--label-transform`, `--label-tracking`, `--link-underline`, `--link-thickness`.
  - Surfaces and effects: `--lift`, `--scanlines`, `--grid-line`, `--glass-filter`, `--glass-alpha`, `--chrome-glyphs`.
  - Readouts: `--readout-scale`, `--readout-weight`.
- **Component tokens** (in `src/site.css`'s token layer): fills, gradients and strings that are too component-specific for `tokens.json`:
  - Surfaces: `--page-backdrop`, `--window-fill`, `--window-border`, `--bar-fill`.
  - Title bars: `--chrome-title-fill`.
  - Cards: `--card-*`, `--tab-*`. A card is any window with a title, except the two dialogs. These tokens draw it with a title bar or as a folder.
  - Menu bar: `--menu-*`. A rule, tab or dot set to `initial` takes the section's color (`section-*`).
  - Controls on a bar: `--chrome-chip-on-*`, `--chrome-link*`, `--chrome-muted`, `--chrome-focus`. A bar can be darker than the page in light mode, so page colors may not show on it.
  - Buttons: `--btn-fill`, `--btn-gloss`, `--btn-shadow`, `--btn-press`.
  - Numerals: `--readout-fill`, `--display-fill`.
  - Gradients: `--mode-zero`. Start every gradient that uses a color token with it, or older Safari keeps the old mode's color after a switch.
  - Fills and markers: `--meter-fill`, `--tag-fill`, `--b88-*`, `--h2-prefix`.
  - Shape accents: `--shape-*`, `--bullet-*`. Geometric draws them; in Teletype they are `none`.
  - Labels: `--nav-on`/`--nav-off`, `--crumb-sep`, `--disclose-open`/`--disclose-close`.

## Two axes, both scopable

```html
<html data-style="teletype" data-color-mode="dark">   <!-- whole page -->
<div data-style="teletype">…</div>                     <!-- one panel in a given style -->
<div data-color-mode="light">…</div>                   <!-- one panel in light mode -->
```

When `data-color-mode` is absent, the page follows the OS. Because components only read tokens, a style applied to a subtree reskins that subtree completely. A mode works the same way: the `/system/design/` page uses both to show every style and mode side by side.

## Signature elements

| Element | Carries | Teletype |
|---|---|---|
| Window chrome | A path-style title (`~/work/inbox-insight`) | Mono title bar, `[_] [▢] [x]` |
| Prompt line | The command that "produced" a view | `›` and a pink block caret |
| Process table | The work index as `top` output, filterable by role lens | Pink selection edge on hover |
| Layer meters | How many studies touch Product / Systems / Intelligence | Striped block characters |
| Readouts | Headline metrics | VT323 phosphor |
| Status bar | Path, style, mode, version, build date | Terminal status line |
| Command palette | Navigation and settings by keyboard (⌘K, Ctrl+K, `/`) | Pink selection bar |
| 88×31 badges | Site facts as Y2K web buttons | Pixel buttons, outset border |

## Iconography & logo

There is no logo mark. The wordmark is set type: **Jessica [@]** in sans bold over **jessysiete.com**. The `[@]` is Hot Wire pink in Teletype.

Glyphs are characters, not icon fonts: `›` prompts, `→`/`↓` flow arrows, `●`/`○` nav state, the `##` heading prefix, `[+]`/`[−]` disclosure, status dots. Generated glyphs use CSS alt-text syntax (`content: "→" / ""`) so screen readers skip them.

The favicon is `favicon.svg`: a `>` prompt with a pink caret.

## Components

Thirteen families: **Window, Button, Input, Badge/Tag, Readout, Meter, Process table, Style panel, Command palette, Toast, Status bar, Evidence tier, 88×31 badge.** Contracts, states and accessibility notes: [`Components.md`](Components.md).

## More

- [**Teletype**](Teletype.md) and [**Geometric**](Geometric.md): what each style is, what it looks like, what must not change.
- [**Motion**](Motion.md): easing, durations, the caret, reduced-motion policy.
- [**Accessibility**](Accessibility.md): the computed contrast matrix and the system's commitments.
- [**Handoff**](Handoff.md): token pipeline, naming, CSS architecture, theming mechanics, Figma import.

## Files

| File | Role |
|---|---|
| `tokens.json` | **Source of truth.** DTCG-format tokens. The light value is in `$value` and the dark value in `$extensions["com.jessysiete"].dark`. Styles, labels, inheritance, fills and glass settings are in `$extensions["com.jessysiete"].styleMeta`. |
| `tokens.css` | Generated by `npm run build`. Never edit by hand. |
| `../src/site.css` | Component and layout CSS, in cascade layers, reading roles only. |
| `../tools/contrast.mjs` | Computes the contrast matrix from `styleMeta`; `npm test` fails below any floor. |
| `../tools/export-ds.mjs` | Writes the generated half of the design system kit (`design-system-kit/`) from the same tokens and CSS. |
| `figma/` | The tokens as Figma variables, one file per style and mode. Generated by `npm run build` (`../tools/export-figma.mjs`). How to import them: [Handoff](Handoff.md#figma). |
