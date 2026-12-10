# Accessibility

JS7 targets **WCAG 2.2 AA** as the floor. Every color pair below is **computed** from `tokens.json` by `tools/contrast.mjs`, for all four register × mode combinations (Nightshift and Boardroom, light and dark). Boardroom's glass is checked as it renders: surface at 62% composited over the bare ground and over each holographic bloom. Gradient lettering is checked at both stops, and the glossy primary button at the gloss strength found at text height; `npm test` fails the build if a required pair drops below its floor. Regenerate this table with `npm run contrast`.

Floors: normal text 4.5:1; large text (≥24px, or ≥19px bold), UI boundaries and focus indicators 3:1.

## Contrast matrix
### Nightshift · light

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
| `secondary-text` on `chrome` (pink/lilac text on chrome: wordmark [@]) | #9c0f6b / #e4c6d6 | 5.0:1 | AA |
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
| `section-builds` on `bg` (indicator) | #7d5200 / #f3e1ea | 5.4:1 | AA |
| `text` on `mesh-1` bloom (bare page) | #21122a / #f7d3e5 | 13.0:1 | AAA |
| `text-secondary` on `mesh-1` bloom (bare page) | #533f5c / #f7d3e5 | 6.9:1 | AA |
| `link` on `mesh-1` bloom (bare page) | #a3105f / #f7d3e5 | 5.5:1 | AA |
| `readout-hi` on `mesh-1` bloom (bare page) | #0b6b3a / #f7d3e5 | 4.8:1 | AA |
| `readout-lo` on `mesh-1` bloom (bare page) | #0b6b3a / #f7d3e5 | 4.8:1 | AA |

### Nightshift · dark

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
| `secondary-text` on `chrome` (pink/lilac text on chrome: wordmark [@]) | #ff6ec4 / #1c1529 | 7.0:1 | AA |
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
| `section-builds` on `bg` (indicator) | #ffc66d / #0b0912 | 12.8:1 | AAA |
| `text` on `mesh-1` bloom (bare page) | #e4f9ea / #2a0c2a | 16.1:1 | AAA |
| `text-secondary` on `mesh-1` bloom (bare page) | #bcaed3 / #2a0c2a | 8.6:1 | AAA |
| `link` on `mesh-1` bloom (bare page) | #ff7cc8 / #2a0c2a | 7.6:1 | AAA |
| `readout-hi` on `mesh-1` bloom (bare page) | #74ffad / #2a0c2a | 14.1:1 | AAA |
| `readout-lo` on `mesh-1` bloom (bare page) | #74ffad / #2a0c2a | 14.1:1 | AAA |

### Boardroom · light

| Pair | Values | Ratio | Verdict |
|---|---|---|---|
| `text` on `bg` (body) | #2b1030 / #fbf3fb | 15.8:1 | AAA |
| `text` on `surface` (body on windows) | #2b1030 / #ffffff | 17.2:1 | AAA |
| `text-secondary` on `bg` (secondary) | #5c3d66 / #fbf3fb | 8.3:1 | AAA |
| `text-secondary` on `surface` (secondary on windows) | #5c3d66 / #ffffff | 9.1:1 | AAA |
| `text-secondary` on `surface-sunken` (secondary in wells, table heads) | #5c3d66 / #f4e8f6 | 7.7:1 | AAA |
| `text-muted` on `surface` (labels ≥ large / non-essential) | #7a5b82 / #ffffff | 5.8:1 | AA |
| `chrome-text` on `chrome` (title bars) | #2b1030 / #ebe5f2 | 14.0:1 | AAA |
| `chrome-text` on `chrome-hi` (title bar, highlight stop) | #2b1030 / #ffffff | 17.2:1 | AAA |
| `chrome-text` on `chrome-lo` (title bar, shadow stop) | #2b1030 / #d8d1e5 | 11.6:1 | AAA |
| `link` on `bg` (links) | #6a2bd9 / #fbf3fb | 6.5:1 | AA |
| `link` on `surface` (links on windows) | #6a2bd9 / #ffffff | 7.1:1 | AAA |
| `text-on-accent` on `primary` (primary button) | #ffffff / #b30d6d | 6.6:1 | AA |
| `text-on-secondary` on `secondary` (selection bar, chips on) | #1d0b3a / #c9b3ff | 9.8:1 | AAA |
| `primary` on `surface` (caret, meters, UI) | #b30d6d / #ffffff | 6.6:1 | AA |
| `primary-text` on `bg` (accent text: prompts, markers) | #a10c63 / #fbf3fb | 7.0:1 | AAA |
| `primary-text` on `surface` (accent text on windows) | #a10c63 / #ffffff | 7.6:1 | AAA |
| `primary-on-chrome` on `chrome` (accent on chrome: wordmark, status) | #a10c63 / #ebe5f2 | 6.2:1 | AA |
| `secondary-text` on `bg` (pink/lilac text) | #5a2fc2 / #fbf3fb | 7.4:1 | AAA |
| `secondary-text` on `surface` (pink/lilac text on windows) | #5a2fc2 / #ffffff | 8.0:1 | AAA |
| `secondary-text` on `surface-sunken` (pink/lilac text in wells, 88×31) | #5a2fc2 / #f4e8f6 | 6.8:1 | AA |
| `secondary-text` on `chrome` (pink/lilac text on chrome: wordmark [@]) | #5a2fc2 / #ebe5f2 | 6.5:1 | AA |
| `readout-hi` on `bg` (readout / display gradient, highlight stop (large)) | #85638f / #fbf3fb | 4.6:1 | AA |
| `readout-lo` on `bg` (readout / display gradient, shadow stop (large)) | #2b1030 / #fbf3fb | 15.8:1 | AAA |
| `readout-hi` on `surface` (readout gradient on windows, highlight stop) | #85638f / #ffffff | 5.0:1 | AA |
| `readout-lo` on `surface` (readout gradient on windows, shadow stop) | #2b1030 / #ffffff | 17.2:1 | AAA |
| `border` on `bg` (UI boundary) | #9a6aa1 / #fbf3fb | 3.9:1 | AA-large / UI |
| `border` on `surface` (UI boundary on windows) | #9a6aa1 / #ffffff | 4.2:1 | AA-large / UI |
| `focus-ring` on `bg` (focus) | #6a2bd9 / #fbf3fb | 6.5:1 | AA |
| `focus-ring` on `surface` (focus on windows) | #6a2bd9 / #ffffff | 7.1:1 | AAA |
| `warning` on `surface` (status text) | #8a5200 / #ffffff | 6.4:1 | AA |
| `info` on `surface` (status text) | #5a2fc2 / #ffffff | 8.0:1 | AAA |
| `success` on `surface` (status text) | #0f7a52 / #ffffff | 5.3:1 | AA |
| `error` on `surface` (status text) | #c0233f / #ffffff | 5.9:1 | AA |
| `section-home` on `bg` (indicator) | #6a2bd9 / #fbf3fb | 6.5:1 | AA |
| `section-work` on `bg` (indicator) | #b30d6d / #fbf3fb | 6.0:1 | AA |
| `section-system` on `bg` (indicator) | #0f6f74 / #fbf3fb | 5.4:1 | AA |
| `section-about` on `bg` (indicator) | #a8321f / #fbf3fb | 6.1:1 | AA |
| `section-builds` on `bg` (indicator) | #8a5200 / #fbf3fb | 5.9:1 | AA |
| `text` on `mesh-1` bloom (bare page) | #2b1030 / #ffd0ea | 12.7:1 | AAA |
| `text-secondary` on `mesh-1` bloom (bare page) | #5c3d66 / #ffd0ea | 6.7:1 | AA |
| `link` on `mesh-1` bloom (bare page) | #6a2bd9 / #ffd0ea | 5.2:1 | AA |
| `readout-hi` on `mesh-1` bloom (bare page) | #85638f / #ffd0ea | 3.7:1 | AA-large / UI |
| `readout-lo` on `mesh-1` bloom (bare page) | #2b1030 / #ffd0ea | 12.7:1 | AAA |
| `text` on `mesh-2` bloom (bare page) | #2b1030 / #e2d4ff | 12.4:1 | AAA |
| `text-secondary` on `mesh-2` bloom (bare page) | #5c3d66 / #e2d4ff | 6.5:1 | AA |
| `link` on `mesh-2` bloom (bare page) | #6a2bd9 / #e2d4ff | 5.1:1 | AA |
| `readout-hi` on `mesh-2` bloom (bare page) | #85638f / #e2d4ff | 3.6:1 | AA-large / UI |
| `readout-lo` on `mesh-2` bloom (bare page) | #2b1030 / #e2d4ff | 12.4:1 | AAA |
| `text` on `mesh-3` bloom (bare page) | #2b1030 / #cdf2ef | 14.4:1 | AAA |
| `text-secondary` on `mesh-3` bloom (bare page) | #5c3d66 / #cdf2ef | 7.6:1 | AAA |
| `link` on `mesh-3` bloom (bare page) | #6a2bd9 / #cdf2ef | 5.9:1 | AA |
| `readout-hi` on `mesh-3` bloom (bare page) | #85638f / #cdf2ef | 4.2:1 | AA-large / UI |
| `readout-lo` on `mesh-3` bloom (bare page) | #2b1030 / #cdf2ef | 14.4:1 | AAA |
| `text` on glass over `bg` (surface @ 62%) | #2b1030 / #fdfafd | 16.6:1 | AAA |
| `text-secondary` on glass over `bg` (surface @ 62%) | #5c3d66 / #fdfafd | 8.8:1 | AAA |
| `link` on glass over `bg` (surface @ 62%) | #6a2bd9 / #fdfafd | 6.8:1 | AA |
| `primary-text` on glass over `bg` (surface @ 62%) | #a10c63 / #fdfafd | 7.4:1 | AAA |
| `primary-on-chrome` on glass over `bg` (surface @ 62%) | #a10c63 / #fdfafd | 7.4:1 | AAA |
| `chrome-text` on glass over `bg` (surface @ 62%) | #2b1030 / #fdfafd | 16.6:1 | AAA |
| `border` on glass over `bg` (surface @ 62%) | #9a6aa1 / #fdfafd | 4.1:1 | AA-large / UI |
| `text` on glass over `mesh-1` (surface @ 62%) | #2b1030 / #ffedf7 | 15.3:1 | AAA |
| `text-secondary` on glass over `mesh-1` (surface @ 62%) | #5c3d66 / #ffedf7 | 8.1:1 | AAA |
| `link` on glass over `mesh-1` (surface @ 62%) | #6a2bd9 / #ffedf7 | 6.3:1 | AA |
| `primary-text` on glass over `mesh-1` (surface @ 62%) | #a10c63 / #ffedf7 | 6.8:1 | AA |
| `primary-on-chrome` on glass over `mesh-1` (surface @ 62%) | #a10c63 / #ffedf7 | 6.8:1 | AA |
| `chrome-text` on glass over `mesh-1` (surface @ 62%) | #2b1030 / #ffedf7 | 15.3:1 | AAA |
| `border` on glass over `mesh-1` (surface @ 62%) | #9a6aa1 / #ffedf7 | 3.8:1 | AA-large / UI |
| `text` on glass over `mesh-2` (surface @ 62%) | #2b1030 / #f4efff | 15.3:1 | AAA |
| `text-secondary` on glass over `mesh-2` (surface @ 62%) | #5c3d66 / #f4efff | 8.1:1 | AAA |
| `link` on glass over `mesh-2` (surface @ 62%) | #6a2bd9 / #f4efff | 6.3:1 | AA |
| `primary-text` on glass over `mesh-2` (surface @ 62%) | #a10c63 / #f4efff | 6.8:1 | AA |
| `primary-on-chrome` on glass over `mesh-2` (surface @ 62%) | #a10c63 / #f4efff | 6.8:1 | AA |
| `chrome-text` on glass over `mesh-2` (surface @ 62%) | #2b1030 / #f4efff | 15.3:1 | AAA |
| `border` on glass over `mesh-2` (surface @ 62%) | #9a6aa1 / #f4efff | 3.8:1 | AA-large / UI |
| `text` on glass over `mesh-3` (surface @ 62%) | #2b1030 / #ecfaf9 | 16.1:1 | AAA |
| `text-secondary` on glass over `mesh-3` (surface @ 62%) | #5c3d66 / #ecfaf9 | 8.5:1 | AAA |
| `link` on glass over `mesh-3` (surface @ 62%) | #6a2bd9 / #ecfaf9 | 6.6:1 | AA |
| `primary-text` on glass over `mesh-3` (surface @ 62%) | #a10c63 / #ecfaf9 | 7.1:1 | AAA |
| `primary-on-chrome` on glass over `mesh-3` (surface @ 62%) | #a10c63 / #ecfaf9 | 7.1:1 | AAA |
| `chrome-text` on glass over `mesh-3` (surface @ 62%) | #2b1030 / #ecfaf9 | 16.1:1 | AAA |
| `border` on glass over `mesh-3` (surface @ 62%) | #9a6aa1 / #ecfaf9 | 4.0:1 | AA-large / UI |
| `text-on-accent` on glossy `primary` (gloss 8% at text height) | #ffffff / #b92079 | 5.9:1 | AA |

### Boardroom · dark

| Pair | Values | Ratio | Verdict |
|---|---|---|---|
| `text` on `bg` (body) | #fbeefe / #160b1f | 17.0:1 | AAA |
| `text` on `surface` (body on windows) | #fbeefe / #2a1838 | 14.6:1 | AAA |
| `text-secondary` on `bg` (secondary) | #dcc8e6 / #160b1f | 12.2:1 | AAA |
| `text-secondary` on `surface` (secondary on windows) | #dcc8e6 / #2a1838 | 10.5:1 | AAA |
| `text-secondary` on `surface-sunken` (secondary in wells, table heads) | #dcc8e6 / #1d1029 | 11.6:1 | AAA |
| `text-muted` on `surface` (labels ≥ large / non-essential) | #b29cc0 / #2a1838 | 6.5:1 | AA |
| `chrome-text` on `chrome` (title bars) | #fbeefe / #3a2a4b | 11.6:1 | AAA |
| `chrome-text` on `chrome-hi` (title bar, highlight stop) | #fbeefe / #574569 | 7.6:1 | AAA |
| `chrome-text` on `chrome-lo` (title bar, shadow stop) | #fbeefe / #2e1f3d | 13.6:1 | AAA |
| `link` on `bg` (links) | #cdb6ff / #160b1f | 10.6:1 | AAA |
| `link` on `surface` (links on windows) | #cdb6ff / #2a1838 | 9.1:1 | AAA |
| `text-on-accent` on `primary` (primary button) | #2b0a22 / #ff7cc8 | 7.7:1 | AAA |
| `text-on-secondary` on `secondary` (selection bar, chips on) | #1d0b3a / #b9a3ff | 8.4:1 | AAA |
| `primary` on `surface` (caret, meters, UI) | #ff7cc8 / #2a1838 | 7.0:1 | AA |
| `primary-text` on `bg` (accent text: prompts, markers) | #ff94d2 / #160b1f | 9.5:1 | AAA |
| `primary-text` on `surface` (accent text on windows) | #ff94d2 / #2a1838 | 8.1:1 | AAA |
| `primary-on-chrome` on `chrome` (accent on chrome: wordmark, status) | #ff94d2 / #3a2a4b | 6.5:1 | AA |
| `secondary-text` on `bg` (pink/lilac text) | #c9b0ff / #160b1f | 10.1:1 | AAA |
| `secondary-text` on `surface` (pink/lilac text on windows) | #c9b0ff / #2a1838 | 8.7:1 | AAA |
| `secondary-text` on `surface-sunken` (pink/lilac text in wells, 88×31) | #c9b0ff / #1d1029 | 9.6:1 | AAA |
| `secondary-text` on `chrome` (pink/lilac text on chrome: wordmark [@]) | #c9b0ff / #3a2a4b | 6.9:1 | AA |
| `readout-hi` on `bg` (readout / display gradient, highlight stop (large)) | #ffffff / #160b1f | 19.1:1 | AAA |
| `readout-lo` on `bg` (readout / display gradient, shadow stop (large)) | #a58cbf / #160b1f | 6.4:1 | AA |
| `readout-hi` on `surface` (readout gradient on windows, highlight stop) | #ffffff / #2a1838 | 16.3:1 | AAA |
| `readout-lo` on `surface` (readout gradient on windows, shadow stop) | #a58cbf / #2a1838 | 5.5:1 | AA |
| `border` on `bg` (UI boundary) | #9a7bb8 / #160b1f | 5.4:1 | AA |
| `border` on `surface` (UI boundary on windows) | #9a7bb8 / #2a1838 | 4.6:1 | AA |
| `focus-ring` on `bg` (focus) | #ff7cc8 / #160b1f | 8.1:1 | AAA |
| `focus-ring` on `surface` (focus on windows) | #ff7cc8 / #2a1838 | 7.0:1 | AA |
| `warning` on `surface` (status text) | #ffcf7a / #2a1838 | 11.2:1 | AAA |
| `info` on `surface` (status text) | #c9b0ff / #2a1838 | 8.7:1 | AAA |
| `success` on `surface` (status text) | #7ff0c0 / #2a1838 | 11.8:1 | AAA |
| `error` on `surface` (status text) | #ff8a9e / #2a1838 | 7.3:1 | AAA |
| `section-home` on `bg` (indicator) | #cdb6ff / #160b1f | 10.6:1 | AAA |
| `section-work` on `bg` (indicator) | #ff94d2 / #160b1f | 9.5:1 | AAA |
| `section-system` on `bg` (indicator) | #8ff0ea / #160b1f | 14.4:1 | AAA |
| `section-about` on `bg` (indicator) | #ffa08c / #160b1f | 9.7:1 | AAA |
| `section-builds` on `bg` (indicator) | #ffcf7a / #160b1f | 13.1:1 | AAA |
| `text` on `mesh-1` bloom (bare page) | #fbeefe / #5e1752 | 10.9:1 | AAA |
| `text-secondary` on `mesh-1` bloom (bare page) | #dcc8e6 / #5e1752 | 7.8:1 | AAA |
| `link` on `mesh-1` bloom (bare page) | #cdb6ff / #5e1752 | 6.8:1 | AA |
| `readout-hi` on `mesh-1` bloom (bare page) | #ffffff / #5e1752 | 12.2:1 | AAA |
| `readout-lo` on `mesh-1` bloom (bare page) | #a58cbf / #5e1752 | 4.1:1 | AA-large / UI |
| `text` on `mesh-2` bloom (bare page) | #fbeefe / #35207a | 11.4:1 | AAA |
| `text-secondary` on `mesh-2` bloom (bare page) | #dcc8e6 / #35207a | 8.2:1 | AAA |
| `link` on `mesh-2` bloom (bare page) | #cdb6ff / #35207a | 7.2:1 | AAA |
| `readout-hi` on `mesh-2` bloom (bare page) | #ffffff / #35207a | 12.8:1 | AAA |
| `readout-lo` on `mesh-2` bloom (bare page) | #a58cbf / #35207a | 4.3:1 | AA-large / UI |
| `text` on `mesh-3` bloom (bare page) | #fbeefe / #12414b | 10.0:1 | AAA |
| `text-secondary` on `mesh-3` bloom (bare page) | #dcc8e6 / #12414b | 7.1:1 | AAA |
| `link` on `mesh-3` bloom (bare page) | #cdb6ff / #12414b | 6.2:1 | AA |
| `readout-hi` on `mesh-3` bloom (bare page) | #ffffff / #12414b | 11.1:1 | AAA |
| `readout-lo` on `mesh-3` bloom (bare page) | #a58cbf / #12414b | 3.8:1 | AA-large / UI |
| `text` on glass over `bg` (surface @ 62%) | #fbeefe / #22132f | 15.6:1 | AAA |
| `text-secondary` on glass over `bg` (surface @ 62%) | #dcc8e6 / #22132f | 11.2:1 | AAA |
| `link` on glass over `bg` (surface @ 62%) | #cdb6ff / #22132f | 9.8:1 | AAA |
| `primary-text` on glass over `bg` (surface @ 62%) | #ff94d2 / #22132f | 8.7:1 | AAA |
| `primary-on-chrome` on glass over `bg` (surface @ 62%) | #ff94d2 / #22132f | 8.7:1 | AAA |
| `chrome-text` on glass over `bg` (surface @ 62%) | #fbeefe / #22132f | 15.6:1 | AAA |
| `border` on glass over `bg` (surface @ 62%) | #9a7bb8 / #22132f | 4.9:1 | AA |
| `text` on glass over `mesh-1` (surface @ 62%) | #fbeefe / #3e1842 | 13.3:1 | AAA |
| `text-secondary` on glass over `mesh-1` (surface @ 62%) | #dcc8e6 / #3e1842 | 9.5:1 | AAA |
| `link` on glass over `mesh-1` (surface @ 62%) | #cdb6ff / #3e1842 | 8.3:1 | AAA |
| `primary-text` on glass over `mesh-1` (surface @ 62%) | #ff94d2 / #3e1842 | 7.4:1 | AAA |
| `primary-on-chrome` on glass over `mesh-1` (surface @ 62%) | #ff94d2 / #3e1842 | 7.4:1 | AAA |
| `chrome-text` on glass over `mesh-1` (surface @ 62%) | #fbeefe / #3e1842 | 13.3:1 | AAA |
| `border` on glass over `mesh-1` (surface @ 62%) | #9a7bb8 / #3e1842 | 4.2:1 | AA-large / UI |
| `text` on glass over `mesh-2` (surface @ 62%) | #fbeefe / #2e1b51 | 13.5:1 | AAA |
| `text-secondary` on glass over `mesh-2` (surface @ 62%) | #dcc8e6 / #2e1b51 | 9.7:1 | AAA |
| `link` on glass over `mesh-2` (surface @ 62%) | #cdb6ff / #2e1b51 | 8.4:1 | AAA |
| `primary-text` on glass over `mesh-2` (surface @ 62%) | #ff94d2 / #2e1b51 | 7.5:1 | AAA |
| `primary-on-chrome` on glass over `mesh-2` (surface @ 62%) | #ff94d2 / #2e1b51 | 7.5:1 | AAA |
| `chrome-text` on glass over `mesh-2` (surface @ 62%) | #fbeefe / #2e1b51 | 13.5:1 | AAA |
| `border` on glass over `mesh-2` (surface @ 62%) | #9a7bb8 / #2e1b51 | 4.2:1 | AA-large / UI |
| `text` on glass over `mesh-3` (surface @ 62%) | #fbeefe / #21283f | 13.0:1 | AAA |
| `text-secondary` on glass over `mesh-3` (surface @ 62%) | #dcc8e6 / #21283f | 9.3:1 | AAA |
| `link` on glass over `mesh-3` (surface @ 62%) | #cdb6ff / #21283f | 8.1:1 | AAA |
| `primary-text` on glass over `mesh-3` (surface @ 62%) | #ff94d2 / #21283f | 7.2:1 | AAA |
| `primary-on-chrome` on glass over `mesh-3` (surface @ 62%) | #ff94d2 / #21283f | 7.2:1 | AAA |
| `chrome-text` on glass over `mesh-3` (surface @ 62%) | #fbeefe / #21283f | 13.0:1 | AAA |
| `border` on glass over `mesh-3` (surface @ 62%) | #9a7bb8 / #21283f | 4.1:1 | AA-large / UI |
| `text-on-accent` on glossy `primary` (gloss 5% at text height) | #2b0a22 / #ff83cb | 8.0:1 | AAA |

_All required pairs meet their floor._

## Known limits (flagged, not hidden)

- **`text-muted`** passes AA in every combination, but it is still reserved for prompts, placeholders and labels, not body copy.
- **Pink and green as text** always go through `secondary-text` / `primary-text` / `primary-on-chrome`. The raw `secondary` (Hot Wire) and `primary` are fills, caret and UI only.
- **Glass** depends on what is behind it. The matrix composites it over the page ground and the three blooms. A window placed over an image or a saturated block would need its own check. Glass turns opaque under `prefers-reduced-transparency`, `prefers-contrast: more`, and without `backdrop-filter` support.
- **Gradient lettering** (Boardroom's hero name and readouts) is only used at ≥36px, so the floor is 3:1. Both stops pass on the ground, on windows and on every bloom. In `forced-colors` it falls back to `CanvasText`.
- **Boardroom window rims** are decorative white edges and aren't held to 3:1. Every interactive boundary (inputs, chips, buttons, the Dark/Light switch) uses `border`, which is.
- **Scanlines** add a 1px stripe every 3px at very low opacity, in dark Nightshift only. They paint **behind** content (page ground only), never over text, so every glyph keeps one solid, measurable color. They're removed under `prefers-contrast: more`, in Boardroom and in print.
- **VT323 readouts** render optically small for their size. They are always ≥40px and always paired with a full-size text label.

## Commitments

- **Color is never the only signal.** Status badges pair a dot with a word; the lens filter uses `aria-pressed` plus a pressed fill; nav state uses `●`/`○` (Nightshift) or `✦` (Boardroom) plus `aria-current`.
- **Focus is always visible.** `:focus-visible` draws a 3px `--color-focus-ring` outline offset 2px, ≥3:1 against every ground.
- **Keyboard first.** Every action is a native `button` or `a`. The command palette is a modal `<dialog>` (focus trapped natively, Esc closes, focus restored). ⌘K / Ctrl+K and `/` open it; ↑/↓ and Enter operate it.
- **Touch targets** ≥ 44×44px (`--space-tap`) for nav, chips, buttons and summary rows.
- **Structure.** One `<h1>` per page, sequential headings, landmarks (`header`, `nav` × 2, `main`, `aside`, `footer`), a skip link, breadcrumbs as an ordered list with `aria-current="page"`. `tools/check.mjs` enforces the single `<h1>`.
- **Tables** have captions or labelled context and `scope="col"` headers; on phones each cell carries its column name.
- **Decorative glyphs** use CSS alt-text (`content: "→" / ""`) or `aria-hidden` so screen readers skip them.
- **Live regions** are polite: the lens count and toasts.
- **No JavaScript required.** Every page is complete static HTML; scripts only enhance.
- **Motion** respects `prefers-reduced-motion` (see [Motion](Motion.md)); scanlines respect `prefers-contrast: more`; glass respects `prefers-reduced-transparency`; gradient text respects `forced-colors`.
- **Text** never below 13px; prose 17px under 70 characters a line; inputs 16px.
