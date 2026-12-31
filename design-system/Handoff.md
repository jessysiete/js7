# Developer Handoff

## Token pipeline

```text
design-system/tokens.json  ──(build.mjs)──►  design-system/tokens.css  ──►  every page
        ▲                                                │
        └──── tools/contrast.mjs reads the same JSON ────┘  npm test fails below any floor
```

`tokens.json` is the only file you edit. It follows the **W3C DTCG** format (`$type`, `$value`, `$description`). Each color's `$value` is its light value; the dark value sits in `$extensions["com.jessysiete"].dark`. Style groups (`teletype`, the default, and `geometric`) share one role vocabulary. A style can leave a role out and inherit it from another (`styleMeta.<id>.inherits`). Styles, labels, fills that carry text and glass/gloss settings live in `$extensions["com.jessysiete"].styleMeta`; `build.mjs`, `site.js` and `tools/contrast.mjs` read them instead of naming styles.

Three optional `styleMeta` fields cover a style that is still being built:

- `published: false` keeps it in this folder's `tokens.json` and `tokens.css`, but out of everything the site serves and the kit export.
- `modes: ["dark"]` says it has one mode. Each color repeats that value in both slots, and `tools/contrast.mjs --check` checks that mode only and fails if the slots differ. To add the other mode, fill in its values and remove `modes`.
- `fonts` holds its own font URL. Only the pages that preview the style load it: `/system/design/` and the kit's cards. Move the families into the shared `fonts` URL when the style goes live.

A style the site serves also needs a `[data-style="…"]` block of component tokens in `src/site.css`, an entry in `STYLE_NOTES` (`build.mjs`) and type samples in `STYLE_TYPE` (`tools/export-ds.mjs`). `npm test` or the build fails without them. Geometric uses none of the three now. Its fonts moved into the shared URL when visitors could choose it; the browser downloads a font file only when a page uses it.

## Token naming

`--{category}-{role}[-{variant}]`, lowercase, semantic:

```
--color-{bg|surface|surface-sunken|chrome|chrome-hi|chrome-lo|chrome-text|border|text|text-secondary|text-muted|text-on-accent}
--color-{primary|primary-hover|primary-text|primary-on-chrome|secondary|secondary-text|secondary-on-chrome|text-on-secondary}
--color-{link|link-hover|focus-ring|glow|scanline|readout-hi|readout-lo|mesh-1|mesh-2|mesh-3}
--color-{success|warning|error|info}
--color-section-{home|work|skills|about|system}
--font-{display|body|ui|mono|readout}
--radius  --radius-sm  --radius-control  --radius-pill  --border-width  --border-strong  --shadow  --shadow-raised
--space-{3xs…3xl|section|gutter|measure|page|tap}
--text-{display|h1|h2|h3|body-lg|body|body-sm|label|readout}
--ease-{standard|emphasized}  --duration-{micro|fast|standard|complex|blink|type}
--{display-transform|display-weight|display-stretch|display-tracking|display-leading|display-scale}
--{label-transform|label-tracking|link-underline|link-thickness|lift|scanlines|grid-line}
--{glass-filter|glass-alpha|chrome-glyphs|readout-scale|readout-weight}
```

Changes from Workspace (theme-02): `section-case-studies` → `section-work`, `section-widgets`/`section-projects` → `section-builds`, now `section-skills`; `section-changelog` removed; added `chrome`, `chrome-text`, `glow`, `scanline`, the behavior tokens, and the layout space tokens.

## Style and mode mechanics

```css
/* generated */
:root, [data-style="teletype"] { --color-bg: light-dark(#f3e1ea, #0b0912); /* … */ }
[data-style="<another id>"]        { /* the same roles, other values */ }
:root                      { color-scheme: light dark; }  /* no data-color-mode: follow the OS */
[data-color-mode="light"]  { color-scheme: light; }
[data-color-mode="dark"]   { color-scheme: dark; }
```

- `light-dark()` resolves against the element's `color-scheme`, so one declaration covers both modes and any subtree can switch mode.
- A pre-paint inline script in `<head>` reads the saved style and mode from `localStorage` and sets `data-style` and `data-color-mode` before first paint, so there's no flash. A saved style that isn't in `tokens.json` is cleared.
- The first style in `tokens.json` is the default: new visitors see Teletype, in dark mode. Style and mode are separate choices, and only the visitor changes them: never the page, the device or the time of day.
- The saved style's key is `js7-style`.
- The saved mode's key is `js7-theme`. It keeps its old name on purpose: visitors' choices are stored under it, and renaming it would reset them.
- `<meta name="theme-color">` carries one `data-{style}` value per style (from `tokens.json`), and the favicon carries one per style too; `site.js` applies the current style's.
- Browser support: `light-dark()` is Baseline 2024 (Chrome 123, Safari 17.5, Firefox 120). Older browsers get the light value only if you add a fallback; the current build does not, by choice.

## CSS architecture

`src/site.css` declares its cascade layers up front:

```css
@layer tokens, reset, base, layout, components, diagrams, utilities;
```

- **tokens**: generated tokens plus component tokens, with one value per style. They cover:
  - surfaces: `--page-backdrop`, `--window-fill`, `--window-border`, `--bar-fill`, `--chrome-title-fill`
  - shapes: `--card-*`, `--tab-*`, `--menu-*`, `--seg-*`
  - shape accents: `--shape-*`, `--bullet-*`
  - buttons: `--btn-fill`, `--btn-gloss`, `--btn-shadow`, `--btn-press`
  - lettering: `--display-*`, `--readout-*`
  - fills: `--meter-fill`, `--tag-fill`, `--b88-*`
  - strings: `--h2-prefix`, `--nav-*`, `--crumb-sep`, `--disclose-*`
  - fallbacks: the reduced-transparency / no-`backdrop-filter` rules that make glass opaque.
  Values holding `light-dark()` stay unresolved until used, so a `data-color-mode` subtree still flips them.
- **components** read roles only (`var(--color-primary)`), never hex and never `[data-style]`. That's what makes styles scopable.
- Modern features in use: cascade layers, `light-dark()`, `color-mix()`, `backdrop-filter`, `background-clip: text`, `prefers-reduced-transparency`, container queries (`.work-card`), `:has()`, `text-wrap: balance | pretty`, cross-document view transitions, `::details-content` with `interpolate-size`, CSS generated-content alt text, logical `dvh` units.

## Markup contracts

Components are plain HTML + CSS classes; there is no framework. The contracts:

```html
<!-- Window -->
<article class="window">
  <div class="chrome"><span class="chrome-title mono">~/work/inbox-insight</span><span class="chrome-glyphs" aria-hidden="true"></span></div>
  <div class="window-body">…</div>
</article>

<!-- Button: one primary per view -->
<button class="btn btn-primary">Publish</button>
<button class="btn btn-secondary btn-sm">Save draft</button>

<!-- Status badge: a dot AND a word -->
<span class="badge badge-warning"><span class="dot" aria-hidden="true"></span>Being finalized</span>

<!-- Readout -->
<p class="card-metric"><span class="readout">+47%</span><span>monthly throughput, same team</span></p>

<!-- Meter -->
<span class="meter" role="meter" aria-valuemin="0" aria-valuemax="4" aria-valuenow="3" aria-label="Systems: 3 of 4"><span style="--v:75%"></span></span>
```

If the site moves to React, these become components with the same class names; `index.d.ts` from theme-02 is a reasonable starting contract (Button, Input, Card→Window, Tabs, Table, Toast, Badge, Tag).

## Content pipeline

Case studies are Markdown with YAML frontmatter in `content/case-studies/`. Frontmatter carries structured fields (metrics, decisions, context, lenses, layers, optional status); the body holds `## The problem`, `## The approach`, `## The artifact`, `## The outcome`, `## What I'd do next`, `## Technical deep dive`. `::diagram name` embeds an original HTML diagram. One record produces: the HTML page, its `index.md` mirror, its JSON-LD `Article`, its sitemap entry and its `llms.txt` line.

## Figma

`npm run build` writes the tokens to `design-system/figma/`, one file for each style and mode, such as `teletype-dark.tokens.json`. Figma imports them without a plugin, on any paid plan. `tokens.json` stays the source: change a token there and import again, never only in Figma.

First import:

1. In a Figma design file, open **Variables** in the left navigation bar and create a collection.
2. Drag all the files into the Variables view together. Each one becomes a mode, named after its file, such as `teletype-dark`.
3. Check that every mode is there, and that the collection has as many variables as `npm run figma` reports for each file.

After a token changes:

1. Run `npm run build`.
2. Right-click a mode, choose **Import mode**, and pick that mode's file. Repeat for each mode.

A variable's name is the token's path without the style: `color.teletype.bg` is `color/bg`. An import updates the variables whose names match, so whatever uses them follows. Importing the same file again adds no duplicates. Rename a token in the repo, and Figma no longer matches it to the old variable. Figma's docs don't say whether importing into a mode adds new tokens. If one is missing afterwards, create a variable with that name and type, then import again.

- **Fluid sizes** (`clamp()`, `max()`) become two variables: `type/h1` is the size on a 1440px wide screen, and `type/h1-phone` is the size at 390px.
- **Converted values:** `rem` becomes px, milliseconds become seconds, a font stack becomes its first font, and `grid-line` becomes one color with its opacity.
- **Descriptions:** a token's description in `tokens.json` becomes the variable's description.
- **Left out:** shadows, easing curves, letter spacing, line height, multipliers and CSS keywords. `npm run figma` lists each one with the reason.
- **Version:** each file carries the site's version, under `$extensions`.
