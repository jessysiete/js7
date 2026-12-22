# Boardroom style — archived from the frontend (2026-12-07)

The **Boardroom** register was removed from the live portfolio. The site now runs
on **Nightshift only, dark by default**. Boardroom was *not* deleted: its tokens
stay in `design-system/tokens.json`, and it is still documented and previewed at
`/system` and `/system/kit`, where it is now labelled retired and kept for reference.

This file records what was unwired so it can be put back.

## What changed to remove it from the frontend

- **Header control repurposed.** The menu-bar segmented control used to switch
  registers (`data-set-style="nightshift|boardroom"`). It is now a **Dark/Light
  theme toggle** (`data-set-theme="dark|light"`) in `build.mjs` (`header()`).
- **Default locked to Nightshift-dark.** `<html>` ships `data-style="nightshift"
  data-theme="dark"` (in `doc()`), so the default holds even without JavaScript.
  `prefs()` now clears any stored `js7-style` and defaults the theme to dark.
- **`src/site.js`:** the style machinery (`STYLES`, `setStyle`, `js7-style`
  storage) was removed; the theme model is binary `["dark","light"]` with dark
  default. The command palette's `style: …` entries were removed.
- **`tokens.json` `registerMeta`:** labels dropped the `V1`/`V2` ordinals (they
  collided with the project's semver). `short` became a status chip: Nightshift
  `Live`, Boardroom `WIP`. Since 2026-12-22 Boardroom's chip reads `Retired`.
- **System/kit pages:** unchanged in structure — both registers' specimens, the
  comparison table, colour roles and all four theme previews remain. Only copy
  was added about each register's status. Since 2026-12-19 it says Nightshift
  is live and Boardroom is retired and kept for reference.

## How to re-enable Boardroom on the frontend

Boardroom is retired, and a second register is planned in its place. These
steps are kept for reference, not as a plan.

Boardroom's tokens never left `tokens.json`, so there is nothing to restore
there — `[data-style="boardroom"]` still resolves. To bring it back to the site:

1. **Add a register switch** in `header()` (`build.mjs`). Either restore the two
   `data-set-style="nightshift|boardroom"` buttons, or add a second control
   alongside the Dark/Light toggle. The archived copy of the terminal window in
   `hero-window.mjs` shows the old button markup; the original switch was two
   `seg-btn`s in a `role="group"`.
2. **Restore style handling in `src/site.js`:** re-add `STYLES` (read from the
   `[data-set-style]` buttons), `setStyle(style)` (sets `data-style`, stores
   `js7-style`, calls `syncStatus`), and the click handler branch. `syncStatus`
   should set `[data-status-style]` to the active register again.
3. **`prefs()` in `build.mjs`:** re-allow a stored `js7-style` to set
   `data-style` before paint (and stop force-clearing it).
4. **Command palette:** re-add the `style: …` entries (one per register).
5. **Naming:** do **not** bring back `V1`/`V2` — pick a non-version indicator
   (names, or `NS`/`BR`). Update `registerMeta.label`/`short` to match.

Decide whether Boardroom or Nightshift is the default, and whether the default
theme stays dark; both are set in the `<html>` attributes and `prefs()`.
