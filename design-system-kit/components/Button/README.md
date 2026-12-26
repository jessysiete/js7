# Button

One primary per view; secondary and ghost for the rest; `btn-sm` (36px) only inside 44px chrome rows.

- **Shape:** `radius-pill`. Teletype: square mono keys (2px). Geometric: fully round (999px).
- **Fill:** primary is `color-primary` with `color-text-on-accent`. Secondary is `--btn-fill`: surface in both styles.
- **States:** hover (border → primary) · active (`--btn-press`: 1px nudge) · focus-visible (3px `color-focus-ring`).
- **Words:** an action verb; confirm in a toast ("Copy email" → "Email copied").

Source: `src/site.css` (generated into `components/bundle.css` by `tools/export-ds.mjs`), `design-system/Components.md`. No script required.
