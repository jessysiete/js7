# Readout

Headline metrics with a plain-language label. Metrics only; never running text. Numerals don't wrap.

- **Nightshift:** VT323 phosphor numerals in `color-primary`, with `color-glow` bloom at night.
- **Boardroom:** **chrome lettering**. Unbounded 700 at `readout-scale` (0.66 × `text-readout`), with a four-stop `readout-hi` / `readout-lo` gradient clipped to the text. Both stops pass 3:1 on the ground, on glass and on every bloom.
- Cards are windows without chrome (`readout-card`): glass in Boardroom.
- `forced-colors`: gradients drop to `CanvasText`.

Source: `src/site.css` (generated into `components/bundle.css` by `tools/export-ds.mjs`), `design-system/Components.md`. No script required.
