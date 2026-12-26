# Accessibility

JS7 targets **WCAG 2.2 AA** as the floor. Every color pair below is **computed** from `tokens.json` by `tools/contrast.mjs`, for Teletype and Geometric, each in light and dark; `npm test` fails the build if a required pair drops below its floor. Regenerate this table with `node tools/contrast.mjs --published`.

Floors: normal text 4.5:1; large text (≥24px, or ≥19px bold), UI boundaries and focus indicators 3:1.

## Contrast matrix
### Teletype · light

| Pair | Values | Ratio | Verdict |
|---|---|---|---|
| `text` on `bg` (body) | #21122a / #f3e1ea | 14.2:1 | AAA |
| `text` on `surface` (body on windows) | #21122a / #fcf3f8 | 16.3:1 | AAA |
| `text-secondary` on `bg` (secondary) | #533f5c / #f3e1ea | 7.5:1 | AAA |
| `text-secondary` on `surface` (secondary on windows) | #533f5c / #fcf3f8 | 8.6:1 | AAA |
| `text-secondary` on `surface-sunken` (secondary in wells, table heads) | #533f5c / #ecd4e0 | 6.7:1 | AA |
| `text-muted` on `surface` (labels ≥ large / non-essential) | #6a5670 / #fcf3f8 | 6.1:1 | AA |
| `chrome-text` on `chrome` (title bars) | #24142b / #e4c6d6 | 11.0:1 | AAA |
| `chrome-text` on `chrome-hi` (title bar, highlight stop) | #24142b / #e4c6d6 | 11.0:1 | AAA |
| `chrome-text` on `chrome-lo` (title bar, shadow stop) | #24142b / #e4c6d6 | 11.0:1 | AAA |
| `link` on `bg` (links) | #a3105f / #f3e1ea | 6.0:1 | AA |
| `link` on `surface` (links on windows) | #a3105f / #fcf3f8 | 6.9:1 | AA |
| `text-on-accent` on `primary` (primary button) | #fcf3f8 / #0b6b3a | 6.1:1 | AA |
| `text-on-secondary` on `secondary` (selection bar, chips on) | #ffffff / #b0127a | 6.5:1 | AA |
| `primary` on `surface` (caret, meters, UI) | #0b6b3a / #fcf3f8 | 6.1:1 | AA |
| `primary-text` on `bg` (accent text: prompts, markers) | #075a30 / #f3e1ea | 6.7:1 | AA |
| `primary-text` on `surface` (accent text on windows) | #075a30 / #fcf3f8 | 7.7:1 | AAA |
| `primary-on-chrome` on `chrome` (accent on chrome: wordmark, status) | #075a30 / #e4c6d6 | 5.3:1 | AA |
| `secondary-text` on `bg` (pink/lilac text) | #9c0f6b / #f3e1ea | 6.2:1 | AA |
| `secondary-text` on `surface` (pink/lilac text on windows) | #9c0f6b / #fcf3f8 | 7.2:1 | AAA |
| `secondary-text` on `surface-sunken` (pink/lilac text in wells, 88×31) | #9c0f6b / #ecd4e0 | 5.6:1 | AA |
| `secondary-on-chrome` on `chrome` (secondary accent on chrome: wordmark [@]) | #9c0f6b / #e4c6d6 | 5.0:1 | AA |
| `readout-hi` on `bg` (readout / display gradient, highlight stop (large)) | #0b6b3a / #f3e1ea | 5.3:1 | AA |
| `readout-lo` on `bg` (readout / display gradient, shadow stop (large)) | #0b6b3a / #f3e1ea | 5.3:1 | AA |
| `readout-hi` on `surface` (readout gradient on windows, highlight stop) | #0b6b3a / #fcf3f8 | 6.1:1 | AA |
| `readout-lo` on `surface` (readout gradient on windows, shadow stop) | #0b6b3a / #fcf3f8 | 6.1:1 | AA |
| `border` on `bg` (UI boundary) | #8a5f78 / #f3e1ea | 4.2:1 | AA-large / UI |
| `border` on `surface` (UI boundary on windows) | #8a5f78 / #fcf3f8 | 4.8:1 | AA |
| `focus-ring` on `bg` (focus) | #b0127a / #f3e1ea | 5.2:1 | AA |
| `focus-ring` on `surface` (focus on windows) | #b0127a / #fcf3f8 | 6.0:1 | AA |
| `warning` on `surface` (status text) | #7d5200 / #fcf3f8 | 6.3:1 | AA |
| `info` on `surface` (status text) | #5b2bb5 / #fcf3f8 | 7.9:1 | AAA |
| `success` on `surface` (status text) | #0b6b3a / #fcf3f8 | 6.1:1 | AA |
| `error` on `surface` (status text) | #b02a1a / #fcf3f8 | 6.1:1 | AA |
| `section-home` on `bg` (indicator) | #5b2bb5 / #f3e1ea | 6.8:1 | AA |
| `section-work` on `bg` (indicator) | #0b6b3a / #f3e1ea | 5.3:1 | AA |
| `section-system` on `bg` (indicator) | #a3105f / #f3e1ea | 6.0:1 | AA |
| `section-about` on `bg` (indicator) | #a8321f / #f3e1ea | 5.3:1 | AA |
| `section-skills` on `bg` (indicator) | #7d5200 / #f3e1ea | 5.4:1 | AA |
| `text` on `mesh-1` bloom (bare page) | #21122a / #f7d3e5 | 13.0:1 | AAA |
| `text-secondary` on `mesh-1` bloom (bare page) | #533f5c / #f7d3e5 | 6.9:1 | AA |
| `link` on `mesh-1` bloom (bare page) | #a3105f / #f7d3e5 | 5.5:1 | AA |
| `readout-hi` on `mesh-1` bloom (bare page) | #0b6b3a / #f7d3e5 | 4.8:1 | AA |
| `readout-lo` on `mesh-1` bloom (bare page) | #0b6b3a / #f7d3e5 | 4.8:1 | AA |

### Teletype · dark

| Pair | Values | Ratio | Verdict |
|---|---|---|---|
| `text` on `bg` (body) | #e4f9ea / #0b0912 | 17.9:1 | AAA |
| `text` on `surface` (body on windows) | #e4f9ea / #13101d | 17.0:1 | AAA |
| `text-secondary` on `bg` (secondary) | #bcaed3 / #0b0912 | 9.5:1 | AAA |
| `text-secondary` on `surface` (secondary on windows) | #bcaed3 / #13101d | 9.1:1 | AAA |
| `text-secondary` on `surface-sunken` (secondary in wells, table heads) | #bcaed3 / #07060c | 9.7:1 | AAA |
| `text-muted` on `surface` (labels ≥ large / non-essential) | #958ab0 / #13101d | 5.8:1 | AA |
| `chrome-text` on `chrome` (title bars) | #f6eaff / #1c1529 | 15.3:1 | AAA |
| `chrome-text` on `chrome-hi` (title bar, highlight stop) | #f6eaff / #1c1529 | 15.3:1 | AAA |
| `chrome-text` on `chrome-lo` (title bar, shadow stop) | #f6eaff / #1c1529 | 15.3:1 | AAA |
| `link` on `bg` (links) | #ff7cc8 / #0b0912 | 8.4:1 | AAA |
| `link` on `surface` (links on windows) | #ff7cc8 / #13101d | 8.0:1 | AAA |
| `text-on-accent` on `primary` (primary button) | #06120a / #74ffad | 15.2:1 | AAA |
| `text-on-secondary` on `secondary` (selection bar, chips on) | #1a0612 / #ff4fb8 | 6.5:1 | AA |
| `primary` on `surface` (caret, meters, UI) | #74ffad / #13101d | 14.9:1 | AAA |
| `primary-text` on `bg` (accent text: prompts, markers) | #74ffad / #0b0912 | 15.7:1 | AAA |
| `primary-text` on `surface` (accent text on windows) | #74ffad / #13101d | 14.9:1 | AAA |
| `primary-on-chrome` on `chrome` (accent on chrome: wordmark, status) | #74ffad / #1c1529 | 14.0:1 | AAA |
| `secondary-text` on `bg` (pink/lilac text) | #ff6ec4 / #0b0912 | 7.8:1 | AAA |
| `secondary-text` on `surface` (pink/lilac text on windows) | #ff6ec4 / #13101d | 7.4:1 | AAA |
| `secondary-text` on `surface-sunken` (pink/lilac text in wells, 88×31) | #ff6ec4 / #07060c | 8.0:1 | AAA |
| `secondary-on-chrome` on `chrome` (secondary accent on chrome: wordmark [@]) | #ff6ec4 / #1c1529 | 7.0:1 | AA |
| `readout-hi` on `bg` (readout / display gradient, highlight stop (large)) | #74ffad / #0b0912 | 15.7:1 | AAA |
| `readout-lo` on `bg` (readout / display gradient, shadow stop (large)) | #74ffad / #0b0912 | 15.7:1 | AAA |
| `readout-hi` on `surface` (readout gradient on windows, highlight stop) | #74ffad / #13101d | 14.9:1 | AAA |
| `readout-lo` on `surface` (readout gradient on windows, shadow stop) | #74ffad / #13101d | 14.9:1 | AAA |
| `border` on `bg` (UI boundary) | #7a5a96 / #0b0912 | 3.5:1 | AA-large / UI |
| `border` on `surface` (UI boundary on windows) | #7a5a96 / #13101d | 3.3:1 | AA-large / UI |
| `focus-ring` on `bg` (focus) | #ff4fb8 / #0b0912 | 6.6:1 | AA |
| `focus-ring` on `surface` (focus on windows) | #ff4fb8 / #13101d | 6.3:1 | AA |
| `warning` on `surface` (status text) | #ffc66d / #13101d | 12.1:1 | AAA |
| `info` on `surface` (status text) | #c6a6ff / #13101d | 9.2:1 | AAA |
| `success` on `surface` (status text) | #74ffad / #13101d | 14.9:1 | AAA |
| `error` on `surface` (status text) | #ff7b6b / #13101d | 7.4:1 | AAA |
| `section-home` on `bg` (indicator) | #c6a6ff / #0b0912 | 9.7:1 | AAA |
| `section-work` on `bg` (indicator) | #74ffad / #0b0912 | 15.7:1 | AAA |
| `section-system` on `bg` (indicator) | #ff7cc8 / #0b0912 | 8.4:1 | AAA |
| `section-about` on `bg` (indicator) | #ff8f7a / #0b0912 | 8.9:1 | AAA |
| `section-skills` on `bg` (indicator) | #ffc66d / #0b0912 | 12.8:1 | AAA |
| `text` on `mesh-1` bloom (bare page) | #e4f9ea / #2a0c2a | 16.1:1 | AAA |
| `text-secondary` on `mesh-1` bloom (bare page) | #bcaed3 / #2a0c2a | 8.6:1 | AAA |
| `link` on `mesh-1` bloom (bare page) | #ff7cc8 / #2a0c2a | 7.6:1 | AAA |
| `readout-hi` on `mesh-1` bloom (bare page) | #74ffad / #2a0c2a | 14.1:1 | AAA |
| `readout-lo` on `mesh-1` bloom (bare page) | #74ffad / #2a0c2a | 14.1:1 | AAA |

### Geometric · light

| Pair | Values | Ratio | Verdict |
|---|---|---|---|
| `text` on `bg` (body) | #303030 / #ebdfcc | 10.0:1 | AAA |
| `text` on `surface` (body on windows) | #303030 / #ebdfcc | 10.0:1 | AAA |
| `text-secondary` on `bg` (secondary) | #484745 / #ebdfcc | 7.1:1 | AAA |
| `text-secondary` on `surface` (secondary on windows) | #484745 / #ebdfcc | 7.1:1 | AAA |
| `text-secondary` on `surface-sunken` (secondary in wells, table heads) | #484745 / #dcd1bf | 6.1:1 | AA |
| `text-muted` on `surface` (labels ≥ large / non-essential) | #5c5954 / #ebdfcc | 5.3:1 | AA |
| `chrome-text` on `chrome` (title bars) | #ebdfcc / #17357a | 8.7:1 | AAA |
| `chrome-text` on `chrome-hi` (title bar, highlight stop) | #ebdfcc / #2d3e90 | 7.2:1 | AAA |
| `chrome-text` on `chrome-lo` (title bar, shadow stop) | #ebdfcc / #102657 | 11.1:1 | AAA |
| `link` on `bg` (links) | #405743 / #ebdfcc | 6.0:1 | AA |
| `link` on `surface` (links on windows) | #405743 / #ebdfcc | 6.0:1 | AA |
| `text-on-accent` on `primary` (primary button) | #ebdfcc / #a1281a | 5.6:1 | AA |
| `text-on-secondary` on `secondary` (selection bar, chips on) | #ebdfcc / #4e6851 | 4.7:1 | AA |
| `primary` on `surface` (caret, meters, UI) | #a1281a / #ebdfcc | 5.6:1 | AA |
| `primary-text` on `bg` (accent text: prompts, markers) | #a1281a / #ebdfcc | 5.6:1 | AA |
| `primary-text` on `surface` (accent text on windows) | #a1281a / #ebdfcc | 5.6:1 | AA |
| `primary-on-chrome` on `chrome` (accent on chrome: wordmark, status) | #ebdfcc / #17357a | 8.7:1 | AAA |
| `secondary-text` on `bg` (pink/lilac text) | #405743 / #ebdfcc | 6.0:1 | AA |
| `secondary-text` on `surface` (pink/lilac text on windows) | #405743 / #ebdfcc | 6.0:1 | AA |
| `secondary-text` on `surface-sunken` (pink/lilac text in wells, 88×31) | #405743 / #dcd1bf | 5.2:1 | AA |
| `secondary-on-chrome` on `chrome` (secondary accent on chrome: wordmark [@]) | #fbc359 / #17357a | 7.1:1 | AAA |
| `readout-hi` on `bg` (readout / display gradient, highlight stop (large)) | #a1281a / #ebdfcc | 5.6:1 | AA |
| `readout-lo` on `bg` (readout / display gradient, shadow stop (large)) | #2d3e90 / #ebdfcc | 7.2:1 | AAA |
| `readout-hi` on `surface` (readout gradient on windows, highlight stop) | #a1281a / #ebdfcc | 5.6:1 | AA |
| `readout-lo` on `surface` (readout gradient on windows, shadow stop) | #2d3e90 / #ebdfcc | 7.2:1 | AAA |
| `border` on `bg` (UI boundary) | #4e6851 / #ebdfcc | 4.7:1 | AA |
| `border` on `surface` (UI boundary on windows) | #4e6851 / #ebdfcc | 4.7:1 | AA |
| `focus-ring` on `bg` (focus) | #2d3e90 / #ebdfcc | 7.2:1 | AAA |
| `focus-ring` on `surface` (focus on windows) | #2d3e90 / #ebdfcc | 7.2:1 | AAA |
| `warning` on `surface` (status text) | #6b4d00 / #ebdfcc | 5.9:1 | AA |
| `info` on `surface` (status text) | #2d3e90 / #ebdfcc | 7.2:1 | AAA |
| `success` on `surface` (status text) | #405743 / #ebdfcc | 6.0:1 | AA |
| `error` on `surface` (status text) | #a1281a / #ebdfcc | 5.6:1 | AA |
| `section-home` on `bg` (indicator) | #892292 / #ebdfcc | 5.9:1 | AA |
| `section-work` on `bg` (indicator) | #17357a / #ebdfcc | 8.7:1 | AAA |
| `section-system` on `bg` (indicator) | #4e6851 / #ebdfcc | 4.7:1 | AA |
| `section-about` on `bg` (indicator) | #a1281a / #ebdfcc | 5.6:1 | AA |
| `section-skills` on `bg` (indicator) | #513874 / #ebdfcc | 7.4:1 | AAA |
| `chrome-text` on `section-home` (current menu tab) | #ebdfcc / #892292 | 5.9:1 | AA |
| `chrome-text` on `section-work` (current menu tab) | #ebdfcc / #17357a | 8.7:1 | AAA |
| `chrome-text` on `section-system` (current menu tab) | #ebdfcc / #4e6851 | 4.7:1 | AA |
| `chrome-text` on `section-about` (current menu tab) | #ebdfcc / #a1281a | 5.6:1 | AA |
| `chrome-text` on `section-skills` (current menu tab) | #ebdfcc / #513874 | 7.4:1 | AAA |

### Geometric · dark

| Pair | Values | Ratio | Verdict |
|---|---|---|---|
| `text` on `bg` (body) | #f1ead9 / #11100e | 15.9:1 | AAA |
| `text` on `surface` (body on windows) | #f1ead9 / #191816 | 14.8:1 | AAA |
| `text-secondary` on `bg` (secondary) | #c4bcac / #11100e | 10.1:1 | AAA |
| `text-secondary` on `surface` (secondary on windows) | #c4bcac / #191816 | 9.4:1 | AAA |
| `text-secondary` on `surface-sunken` (secondary in wells, table heads) | #c4bcac / #090806 | 10.6:1 | AAA |
| `text-muted` on `surface` (labels ≥ large / non-essential) | #978f80 / #191816 | 5.5:1 | AA |
| `chrome-text` on `chrome` (title bars) | #f1ead9 / #264b98 | 6.9:1 | AA |
| `chrome-text` on `chrome-hi` (title bar, highlight stop) | #f1ead9 / #3159ad | 5.5:1 | AA |
| `chrome-text` on `chrome-lo` (title bar, shadow stop) | #f1ead9 / #17366f | 9.8:1 | AAA |
| `link` on `bg` (links) | #9bb7ff / #11100e | 9.6:1 | AAA |
| `link` on `surface` (links on windows) | #9bb7ff / #191816 | 9.0:1 | AAA |
| `text-on-accent` on `primary` (primary button) | #f1ead9 / #c72b24 | 4.6:1 | AA |
| `text-on-secondary` on `secondary` (selection bar, chips on) | #11100e / #f1b928 | 10.6:1 | AAA |
| `primary` on `surface` (caret, meters, UI) | #c72b24 / #191816 | 3.2:1 | AA-large / UI |
| `primary-text` on `bg` (accent text: prompts, markers) | #ff7066 / #11100e | 7.0:1 | AAA |
| `primary-text` on `surface` (accent text on windows) | #ff7066 / #191816 | 6.6:1 | AA |
| `primary-on-chrome` on `chrome` (accent on chrome: wordmark, status) | #f1ead9 / #264b98 | 6.9:1 | AA |
| `secondary-text` on `bg` (pink/lilac text) | #f4cd67 / #11100e | 12.5:1 | AAA |
| `secondary-text` on `surface` (pink/lilac text on windows) | #f4cd67 / #191816 | 11.6:1 | AAA |
| `secondary-text` on `surface-sunken` (pink/lilac text in wells, 88×31) | #f4cd67 / #090806 | 13.1:1 | AAA |
| `secondary-on-chrome` on `chrome` (secondary accent on chrome: wordmark [@]) | #f1b928 / #264b98 | 4.6:1 | AA |
| `readout-hi` on `bg` (readout / display gradient, highlight stop (large)) | #f1ead9 / #11100e | 15.9:1 | AAA |
| `readout-lo` on `bg` (readout / display gradient, shadow stop (large)) | #df342b / #11100e | 4.2:1 | AA-large / UI |
| `readout-hi` on `surface` (readout gradient on windows, highlight stop) | #f1ead9 / #191816 | 14.8:1 | AAA |
| `readout-lo` on `surface` (readout gradient on windows, shadow stop) | #df342b / #191816 | 3.9:1 | AA-large / UI |
| `border` on `bg` (UI boundary) | #f1ead9 / #11100e | 15.9:1 | AAA |
| `border` on `surface` (UI boundary on windows) | #f1ead9 / #191816 | 14.8:1 | AAA |
| `focus-ring` on `bg` (focus) | #f1b928 / #11100e | 10.6:1 | AAA |
| `focus-ring` on `surface` (focus on windows) | #f1b928 / #191816 | 9.9:1 | AAA |
| `warning` on `surface` (status text) | #f1b928 / #191816 | 9.9:1 | AAA |
| `info` on `surface` (status text) | #9bb7ff / #191816 | 9.0:1 | AAA |
| `success` on `surface` (status text) | #79b995 / #191816 | 7.8:1 | AAA |
| `error` on `surface` (status text) | #ff7066 / #191816 | 6.6:1 | AA |
| `section-home` on `bg` (indicator) | #a02eab / #11100e | 3.1:1 | AA-large / UI |
| `section-work` on `bg` (indicator) | #2f5ebe / #11100e | 3.1:1 | AA-large / UI |
| `section-system` on `bg` (indicator) | #546853 / #11100e | 3.2:1 | AA-large / UI |
| `section-about` on `bg` (indicator) | #b13822 / #11100e | 3.1:1 | AA-large / UI |
| `section-skills` on `bg` (indicator) | #6f51ad / #11100e | 3.1:1 | AA-large / UI |
| `chrome-text` on `section-home` (current menu tab) | #f1ead9 / #a02eab | 5.0:1 | AA |
| `chrome-text` on `section-work` (current menu tab) | #f1ead9 / #2f5ebe | 5.1:1 | AA |
| `chrome-text` on `section-system` (current menu tab) | #f1ead9 / #546853 | 5.0:1 | AA |
| `chrome-text` on `section-about` (current menu tab) | #f1ead9 / #b13822 | 5.1:1 | AA |
| `chrome-text` on `section-skills` (current menu tab) | #f1ead9 / #6f51ad | 5.1:1 | AA |

_All required pairs meet their floor._

## Known limits (flagged, not hidden)

- **`text-muted`** passes AA in every combination, but it is still reserved for prompts, placeholders and labels, not body copy.
- **Pink and green as text** always go through `secondary-text` / `secondary-on-chrome` / `primary-text` / `primary-on-chrome`. The raw `secondary` (Hot Wire) and `primary` are fills, caret and UI only.
- **Scanlines** add a 1px stripe every 3px at very low opacity, in dark Teletype only. They paint **behind** content (page ground only), never over text, so every glyph keeps one solid, measurable color. They're removed under `prefers-contrast: more` and in print.
- **VT323 readouts** render optically small for their size. They are always ≥40px and always paired with a full-size text label.

## Commitments

- **Color is never the only signal.** Status badges pair a dot with a word; the lens filter uses `aria-pressed` plus a pressed fill; nav state uses `●`/`○` plus `aria-current`.
- **Focus is always visible.** `:focus-visible` draws a 3px `--color-focus-ring` outline offset 2px, ≥3:1 against every ground.
- **Keyboard first.** Every action is a native `button` or `a`. The command palette is a modal `<dialog>` (focus trapped natively, Esc closes, focus restored). ⌘K / Ctrl+K and `/` open it; ↑/↓ and Enter operate it.
- **Touch targets** ≥ 44×44px (`--space-tap`) for nav, chips, buttons and summary rows.
- **Structure.** One `<h1>` per page, sequential headings, landmarks (`header`, `nav` × 2, `main`, `aside`, `footer`), a skip link, breadcrumbs as an ordered list with `aria-current="page"`. `tools/check.mjs` enforces the single `<h1>`.
- **Tables** have captions or labelled context and `scope="col"` headers; on phones each cell carries its column name.
- **Decorative glyphs** use CSS alt-text (`content: "→" / ""`) or `aria-hidden` so screen readers skip them.
- **Live regions** are polite: the lens count and toasts.
- **No JavaScript required.** Every page is complete static HTML; scripts only enhance.
- **Motion** respects `prefers-reduced-motion` (see [Motion](Motion.md)); scanlines respect `prefers-contrast: more`; readouts and the hero name fall back to `CanvasText` in `forced-colors`.
- **Text** never below 13px; prose 17px under 70 characters a line; inputs 16px.
