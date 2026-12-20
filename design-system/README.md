# JS7

The design system behind **jessysiete.com**, Jessica Mendez's portfolio. Its two registers were drawn from the `inspo-ui` board, which is full of purples, pinks, lilacs, chrome, glass and Y2K-futurist objects, and from the terminal UIs the site is built around. The site behaves like a **workstation**:
- every block is a window with a title bar
- navigation is a command palette
- the footer is a status line
- the work index is `top` output

What changes is who sits at the desk and when.

One token set drives **two registers**, and each register ships a **light and a dark theme**:

| Register | Who uses it, and when | Light theme | Dark theme |
|---|---|---|---|
| **`nightshift`** (live) | The after-hours terminal, 2 a.m. in the server room. | **Pink LCD plastic** (after the Casio 3000 handheld): plum ink, deep phosphor and magenta. | **Tube black with a violet cast**: phosphor green and Hot Wire pink, scanlines, a magenta horizon glow. |
| **`boardroom`** (retired) | The glossy executive suite Corporate Barbie built, maintains and works in every day, 9 a.m. in the glass corner office. | **Pearl blush under a holographic mesh**: frosted glass, chrome tabs, Power Pink and lilac. | **After hours in the penthouse**: plum, smoked glass, hot pink and pale lilac. |

The two registers differ in **material, shape, type and motion**, not just colour:

| | Nightshift | Boardroom |
|---|---|---|
| Surfaces | Opaque windows, 1px hairlines | Frosted glass (`backdrop-filter`), white rim, soft pink-tinted elevation |
| Shape | 3px corners, square keys | 22px corners, pill buttons, chips, inputs and badges |
| Title bars | Mono path, `[_] [▢] [x]` | Chrome-gradient title tab, three glossy gems `● ● ●` |
| Type | IBM Plex Mono / Sans, VT323 readouts | Unbounded display, Plus Jakarta Sans for prose **and** UI, chrome-gradient numerals |
| Accent | Phosphor green + Hot Wire pink | Power Pink + lilac |
| Motion | A blinking pink caret | A sheen sweep across glossy buttons, a soft lift on cards |

Full specs: [`Nightshift.md`](Nightshift.md) and [`Boardroom.md`](Boardroom.md).

> **Frontend status:** the live portfolio renders **Nightshift** only (dark by default). **Boardroom** is retired: it left the site in 3.2.0 and is kept here and previewed at `/system` and `/system/kit` for reference. A second register is planned. See `../archive/components/boardroom-style.md` for how it was removed from the frontend and how to re-enable it.

## Principles

1. **Dense but readable.** More content per screen than a marketing site. Text never goes below 13px, and prose stays under 70 characters a line.
2. **The machine is the metaphor, not the costume.** Window chrome, prompts and status lines must carry real information: a path, a status, a count. A decoration with nothing to say is removed.
3. **Functional color.** Color means place, type or status. Status always pairs a color with a word.
4. **Each register has one texture.** Nightshift's texture is monospace: IBM Plex Mono for chrome, labels and ids, with prose in Plex Sans. Boardroom's texture is material: glass, chrome and gloss, with one polished sans for prose and UI. VT323 and the chrome numerals are for metrics only.
5. **Honest surfaces, per register.** Nightshift surfaces don't float: a hairline edge, no blur, no soft shadow. Boardroom surfaces are glass and they do float: soft tinted elevation and a blur behind. Contrast is always computed on the glass composite, never on the opaque swatch.
6. **Content first, then effects.** Every page is complete static HTML. The following are all additive: scanlines, the caret, the sheen, glass blur, gradient lettering and view transitions. Each switches off under reduced motion, reduced transparency, increased contrast or forced colors.

## Voice

Plain, technical, first-person, short sentences. Say what a control does and confirm it ("Copy email" → "Email copied"). Terminal idioms (`~/work/inbox-insight`, `$ top --work`) are allowed in chrome and labels, never in the sentences a recruiter has to read. Boardroom keeps the same words; only the material changes.

## Foundations

- **Color.** 37 role tokens. Each is one `light-dark()` declaration, so both modes live together.
  - Grounds and text: `bg`, `surface`, `surface-sunken`, `chrome`, `chrome-hi`, `chrome-lo`, `chrome-text`, `border`, `text`, `text-secondary`, `text-muted`, `text-on-accent`.
  - Accents: `primary`, `primary-hover`, `primary-text`, `primary-on-chrome`, and the new second accent `secondary`, `secondary-text`, `text-on-secondary`.
  - Interaction: `link`, `link-hover`, `focus-ring`.
  - Effects: `glow`, `scanline`, `readout-hi`, `readout-lo`, and the three backdrop blooms `mesh-1`–`mesh-3`.
  - Status and place: the status set and five `section-*` accents.
  - See [Accessibility](Accessibility.md) for the computed contrast of every pair in all four register × mode combinations, glass composites included.
- **Type.**
  - Faces: `--font-display` (Plex Mono · Unbounded), `--font-body` (Plex Sans · Plus Jakarta Sans), `--font-ui` (Plex Mono · Plus Jakarta Sans), `--font-mono` (Plex Mono, code only), `--font-readout` (VT323 · Unbounded).
  - Fluid scale: `--text-display`, `h1`–`h3`, `body-lg`, `body`, `body-sm`, `label` (13px floor), `readout`.
- **Space.** 4px base (`--space-3xs` → `--space-3xl`) plus layout tokens: `--space-section` (fluid band gap), `--space-gutter` (≥16px), `--space-measure` (68ch), `--space-page` (1240px), `--space-tap` (44px).
- **Shape.** `--radius`, `--radius-sm`, `--radius-pill`, `--border-width`, `--border-strong`, `--shadow`, `--shadow-raised`.
  - Nightshift: 3px corners, outline-only shadow.
  - Boardroom: 22px / 12px / pill, soft pink-tinted elevation with an inner highlight.
- **Behavior tokens.** These are register switches that would otherwise need `[data-style]` selectors in components:
  - Display type: `--display-transform`, `--display-weight`, `--display-stretch`, `--display-tracking`, `--display-leading`, `--display-scale`.
  - Labels and links: `--label-transform`, `--label-tracking`, `--link-underline`, `--link-thickness`.
  - Surfaces and effects: `--lift`, `--scanlines`, `--grid-line`, `--glass-filter`, `--glass-alpha`, `--chrome-glyphs`.
  - Readouts: `--readout-scale`, `--readout-weight`.
- **Component tokens** (in `src/site.css`'s token layer): fills, gradients and strings that are too component-specific for `tokens.json`:
  - Surfaces: `--page-backdrop`, `--window-fill`, `--window-border`, `--bar-fill`.
  - Title bars: `--chrome-title-fill`, `--glyph-fill`.
  - Buttons: `--btn-fill`, `--btn-gloss`, `--btn-shadow`, `--btn-press`, `--sheen`.
  - Numerals: `--readout-fill`, `--display-fill`.
  - Fills and markers: `--meter-fill`, `--tag-fill`, `--b88-*`, `--h2-prefix`.
  - Labels: `--nav-on`/`--nav-off`, `--crumb-sep`, `--disclose-open`/`--disclose-close`.

## Two axes, both scopable

```html
<html data-style="nightshift" data-theme="dark">   <!-- whole page -->
<div data-style="boardroom">…</div>                 <!-- one panel in Boardroom -->
<div data-theme="light">…</div>                     <!-- one panel in light mode -->
```

When `data-theme` is absent, the page follows the OS. Because components only read tokens, a register applied to a subtree reskins that subtree completely. The `/system/` page uses this to show Nightshift and Boardroom side by side.

## Signature elements

| Element | Carries | Nightshift | Boardroom |
|---|---|---|---|
| Window chrome | A path-style title (`~/work/inbox-insight`) | Mono title bar, `[_] [▢] [x]` | Chrome title tab, three gems |
| Prompt line | The command that "produced" a view | `›` and a pink block caret | Same words, a pink pill caret |
| Process table | The work index as `top` output, filterable by role lens | Pink selection edge on hover | Planner rows: glass zebra, pink edge |
| Layer meters | How many studies touch Product / Systems / Intelligence | Striped block characters | Pink → lilac pill bars |
| Readouts | Headline metrics | VT323 phosphor | Chrome-gradient Unbounded |
| Status bar | Path, style, theme, version, build date | Terminal status line | Glass agenda ribbon of chips |
| Command palette | Navigation and settings by keyboard (⌘K, Ctrl+K, `/`) | Pink selection bar | Glass dialog, pink pill selection |
| 88×31 badges | Site facts as Y2K web buttons | Pixel buttons, outset border | Holographic stickers |

## Iconography & logo

There is no logo mark. The wordmark is set type: **Jessica [@]** in sans bold over **jessysiete.com**. The `[@]` is Hot Wire pink in Nightshift and Power Pink in Boardroom.

Glyphs are characters, not icon fonts: `›` prompts, `→`/`↓` flow arrows, `●`/`○` nav state (Nightshift), `✦` nav state and `##`-prefix (Boardroom), `[+]`/`[−]` disclosure, status dots. Generated glyphs use CSS alt-text syntax (`content: "→" / ""`) so screen readers skip them.

There are two favicons: `favicon.svg` (a `>` prompt with a pink caret) and `favicon-boardroom.svg` (a chrome sparkle on a Power Pink gem). The page swaps between them with the register.

The meta design system in `design-system-export/` adds a chrome-and-glass icon set for Boardroom artwork.

## Components

Twelve families: **Window, Button, Input, Badge/Tag, Readout, Meter, Process table, Command palette, Toast, Status bar, Evidence tier, 88×31 badge.** Contracts, states and accessibility notes: [`Components.md`](Components.md).

## More

- [**Nightshift**](Nightshift.md) and [**Boardroom**](Boardroom.md): what each register is, what it changes, what it must not.
- [**Motion**](Motion.md): easing, durations, the caret and the sheen, reduced-motion policy.
- [**Accessibility**](Accessibility.md): the computed contrast matrix (with glass composites) and the system's commitments.
- [**Handoff**](Handoff.md): token pipeline, naming, CSS architecture, theming mechanics, Figma import.

## Files

| File | Role |
|---|---|
| `tokens.json` | **Source of truth.** DTCG-format tokens. The light value is in `$value` and the dark value in `$extensions["com.jessysiete"].dark`. Registers, labels, inheritance, fills and glass settings are in `$extensions["com.jessysiete"].registerMeta`. |
| `tokens.css` | Generated by `npm run build`. Never edit by hand. |
| `../src/site.css` | Component and layout CSS, in cascade layers, reading roles only. |
| `../tools/contrast.mjs` | Computes the contrast matrix from `registerMeta`; `npm test` fails below any floor. |
| `../tools/export-ds.mjs` | Writes the meta design system (`design-system-export/project/`) from the same tokens and CSS. |
