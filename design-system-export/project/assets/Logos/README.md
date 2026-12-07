# Logos

There is no logo mark. The wordmark is set type: **Jessica [@]** in the body face, bold, over **jessysiete.com** in `font-ui` at `label` size. The `[@]` is `secondary-text` (Hot Wire pink) in Nightshift and `primary-on-chrome` (Power Pink) in Boardroom.

Two drawn marks, one per register. The page swaps `<link rel="icon">` when the register changes (`data-nightshift` / `data-boardroom` on the link).

| File | Register | Drawing |
|---|---|---|
| `favicon.svg` | Nightshift | A `>` prompt in phosphor green and an underscore caret in Hot Wire pink on violet-black (`#74ffad` / `#ff4fb8` on `#0b0912`). Light scheme: `#0b6b3a` / `#b0127a` on pink LCD `#f3e1ea`. Switches by `prefers-color-scheme`; never recolor with `currentColor`. |
| `favicon-boardroom.svg` | Boardroom | A chrome four-point sparkle (and a small one) on a Power Pink gem: a pink → magenta → violet gradient with a gloss band on the top half. Same in both schemes. |
