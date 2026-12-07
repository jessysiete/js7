# Button

One primary per view; secondary and ghost for the rest; `btn-sm` (36px) only inside 44px chrome rows.

- **Shape:** `radius-pill`. Nightshift: square mono keys (2px). Boardroom: glossy pills in Plus Jakarta Sans 600.
- **Fill:** primary is `color-primary` with `color-text-on-accent`. In Boardroom a white gloss band (`--btn-gloss`, 16% light / 10% dark at the top edge) sits over it, plus an inner highlight. Contrast is checked at the gloss strength found at text height. Secondary is `--btn-fill`: surface (Nightshift) or a white glass gradient (Boardroom).
- **States:** hover (border → primary; Boardroom runs the `--sheen` highlight across once over `duration-sheen` 700ms with `ease-gloss`) · active (`--btn-press`: 1px nudge / scale 0.98) · focus-visible (3px `color-focus-ring`).
- **Words:** an action verb; confirm in a toast ("Copy email" → "Email copied").
- **Reduced motion:** no sheen, no press transform.

Source: `src/site.css` (generated into `components/bundle.css` by `tools/export-ds.mjs`), `design-system/Components.md`. No script required.
