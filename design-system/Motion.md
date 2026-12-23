# Motion & Interaction

Motion in JS7 is quick and functional: it confirms a change, it never decorates. There is **one purposeful motion per page**: the hero prompt types its command once per visitor, then the caret blinks. Everything else is a state change of 220ms or less.

## Easing

| Token | Curve | Use |
|---|---|---|
| `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | Default for almost everything |
| `--ease-emphasized` | `cubic-bezier(0.3, 0, 0, 1)` | Dialog entrance, details expansion |
| `steps(1, end)` | (keyword) | The caret blink. Terminals don't fade |

## Durations

| Token | Value | Use |
|---|---|---|
| `--duration-micro` | 90ms | Button press, segmented toggle |
| `--duration-fast` | 140ms | Hover, focus, border color, window lift |
| `--duration-standard` | 220ms | Toast in, theme cross-fade |
| `--duration-complex` | 360ms | Evidence-tier expand, palette open |
| `--duration-blink` | 1060ms | Caret period |
| `--duration-type` | 22ms | Per-character typing in the boot line |

## Per interaction

- **Boot line.** The hero prompt types `top --work --by-layer` once, then stores `js7-booted` so returning visitors see it instantly. The text is in the HTML from the start; JavaScript only re-reveals it.
- **Caret.** A `--caret-color` block (Hot Wire pink in Nightshift) that blinks with `steps(1)`. Static under reduced motion.
- **Linked windows.** Nightshift: the border switches to `--color-primary` over `fast`. A register can also move the window by `--lift` into `--shadow-raised`.
- **Buttons.** Nightshift nudges 1px on press.
- **Theme swap (dark ↔ light).** Wrapped in `document.startViewTransition()` where supported, giving a cross-fade between themes. Skipped under reduced motion.
- **Page navigation.** Cross-document view transitions (`@view-transition { navigation: auto; }`) cross-fade between pages in supporting browsers.
- **Evidence tier.** `details::details-content` animates `block-size` with `interpolate-size: allow-keywords`; content is in the DOM whether open or not.
- **Command palette.** Native `<dialog>`; opens without animation so typing can start immediately.
- **Toast.** Slides up 0.5rem and fades in over `standard`; auto-dismisses at 5s, paused on hover.

## Reduced motion

`prefers-reduced-motion: reduce` is honored three ways:

1. `tokens.css` collapses every `--duration-*` to `0ms`, so token-driven transitions stop.
2. Component CSS removes the caret blink, window lift, and view-transition animations.
3. `site.js` skips the typing effect and `startViewTransition`.

Nothing is left at `opacity: 0` waiting for motion, and no information is conveyed by movement alone.

## Static effects

Scanlines (`body::after`) are a fixed, non-animated overlay at `--scanlines` opacity. They are off in light mode by color, and removed entirely under `prefers-contrast: more` and in print.

A register with glass surfaces gets a static blur too (`--glass-filter`; none in Nightshift). It is replaced by opaque surfaces under `prefers-reduced-transparency: reduce` and `prefers-contrast: more`, and wherever `backdrop-filter` is unsupported.
