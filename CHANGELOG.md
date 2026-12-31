# Changelog

Semver; types follow the site framework (`new-release` = MAJOR, a launch or redesign · `feature` = MINOR, something new · `improvement` = MINOR, something existing made better · `fix` = PATCH). Guide: `dev-resources/CHANGELOG-GUIDE.md` (local).


## 3.9.1 · 2026-12-30 · feature

**A Site history page at `/system/history/` shows the site's five versions since August 2024, with dates and screenshots.**

### System

- **`/system/history/` is a timeline of v1, v1.1, v2, v3 beta and v3.** Each version has its date, what it added, and desktop and phone screenshots in the modes it had. The text is in `content/history.mjs` and the 26 screenshots are in `static/history/`, as WebP files that load only when needed. Each one links to its own file, so it opens larger without JavaScript. The page is in the System menu, the overview, ⌘K, `sitemap.xml` and `llms.txt`. A sort puts the oldest or the newest version first (`src/version-order.mjs`), and keeps the choice in the address as `?order=newest`. **Why:** the repo starts at 3.1.0, so nothing public showed the versions before it. (JS7-1240)

### Platform

- **`tools/serve.mjs` sends `.webp` files as `image/webp`.** They're the site's first images that aren't icons. (JS7-1240)

### Tests

- **The timeline.** `tools/history-test.mjs` covers the sort, and fails if a version lacks a date or text, or if a screenshot is missing, unused, the wrong size or over 150 KB. `tools/check.mjs` checks the built page: the order, the sort, and alt text for every screenshot. `tools/serve-test.mjs` checks the image type. (JS7-1240)

## 3.9.0 · 2026-12-30 · feature

**`/system/` is now an overview of this site is built, with a side menu for its hub pages; the design system moved under `/system/design/`and the design kit moved under `/system/design/kit`; Two New pages are dedicated to the site's AI agents and Source code; Geometric theme draws its own shapes.**

### System

- **`/system/` introduces every part of the site build.** It lists each part with a line and a link. A side menu sits beside every System page and the changelog, and folds up under the breadcrumb at 1000px and below, with or without JavaScript. The list and both menus read `HUB_PARTS` in `build.mjs`. The home page's "Built in public" button now opens this page. **Why:** the parts of the build were spread out, and `/system/` showed only the design system. (JS7-1195)
- **The design system is at `/system/design/` and the kit at `/system/design/kit/`.** `/system/kit/` redirects, with its files and `?theme=` links (`tools/redirects.mjs`). Old links to a section, such as `/system/#…`, open the overview instead. The kit page's breadcrumb data no longer repeats the site's address. (JS7-1196)
- **`/system/agents/` describes the five AI agents** that help run the repo: what each does, what none may do, and where a person approves. The text is in `content/system.mjs`. The agent count on the home page goes from four to five, because the coordinator is included. (JS7-1266)
- **`/system/source/` features five pieces of the site's code.** Each is copied from its file at build, which stops if the code can't be found. A contrast checker runs the same math as the tests (`src/contrast-math.mjs`), on the site's own color pairs or any two colors. (JS7-1267)
- **The case study guide is public,** at `content/NEW-CASE-STUDY.md`, and shown on `/system/source/`. (JS7-1270)
- **The roadmap is listed as "coming soon".** It has no page yet, so it's plain text, not a link. It becomes one when its page is built. (JS7-1195)

### Design system

- **Geometric has shape accents.** Compositions on the home page and case studies, a circle, square or triangle beside each section title, red square bullets, and a row of shapes on case studies that fills in as each section is read (`src/reading-progress.mjs`). They're decoration, so none carries a meaning on its own. Teletype draws none of them. (JS7-1160)

### Navigation

- **Typing "theme" in ⌘K finds the styles and modes again.** The word was kept only in a hint that changed in 3.8.0. The commands now carry it as a search word that isn't shown. (JS7-1238)
- **⌘K lists the new System pages.** (JS7-1195)

### Platform

- **An address that can't be read no longer stops the server.** `tools/serve.mjs` answers one like `/%zz` with a 400. Before, it crashed the process. (JS7-1265)

### Tests

All in `npm test`.

- **The System section.** `tools/check.mjs` fails if a System page is missing, unlisted or not marked in the menu, if a link uses an old address, if breadcrumb data leads nowhere, or if anything links to the roadmap before its page exists. (JS7-1198)
- **New test files.** `tools/contrast-test.mjs`, `tools/highlight-test.mjs` and `tools/serve-test.mjs` cover the contrast math, the code colors, and the server's answers and redirects. (JS7-1265, JS7-1267)

### Tooling

- **A format for published roadmap tickets.** `src/roadmap-format.mjs` defines what a public ticket may hold and rejects private details, with tests on made-up tickets. Nothing on the site uses it yet. (JS7-1233, JS7-1234)

## 3.8.0 · 2026-12-26 · feature

**Visitors can choose between two styles, Teletype and Geometric, on every page; Geometric is live in dark and light mode with its own shapes and menu colors; the Dark/Light control shows its whole focus outline.**

### Navigation

- **Visitors choose a style and a mode.** One Style button in the menu bar (`lookControl()` in `build.mjs`) replaces the Dark/Light control. It opens a panel with a sample of each style and the Dark/Light control; Escape closes the panel and returns focus to the button. The button shows the current pair, such as "Teletype · Dark", and says "Style" at 1000px and below. The ⌘K palette has a command per style, and the style name in the status bar switches it. New visitors get Teletype in dark mode. **Weighed:** keeping both switches in the menu bar, which saves a click but adds a third row on phones. (JS7-1164)
- **The style is saved apart from the mode.** `setStyle()` in `src/site.js` stores it as `js7-style`; the mode stays in `js7-theme`. The script in the page head restores both before first paint and clears a saved style that no longer exists. A prerendered page, or one restored by the Back button, reads the saved choices again, because it can be older than the visitor's last change. (JS7-1164)
- **The menu bar takes two rows on the narrowest phones, not three.** At 320px, the Dark/Light control had pushed the menu bar's buttons onto a row of their own, and "System" was cut off. All four menu items now fit from 320px up. (JS7-1164)
- **The Dark/Light control shows its whole focus outline.** `.seg` had set `overflow: hidden` since 3.1.0, which clipped the outline of the focused button, and the button in use could hide the side that was left. The end buttons now round their own corners, so nothing needs clipping, and a focused button sits above its neighbor. **Why:** keyboard users couldn't see which button they were on. (JS7-1236)

### Design system

- **Geometric is live, in dark and light mode.** Its light mode takes its palette from the original portfolio: sand, charcoal, navy, brick red and green. What sits on a solid bar has its own tokens, such as `secondary-on-chrome` and `--chrome-focus`, because a bar can be darker than the page. `/system/`, the kit and `llms.txt` no longer call Geometric a work in progress. **Weighed:** the first draft's light palette, which used cobalt for both the bars and the accent, so a pressed button disappeared into the menu bar. (JS7-1159, JS7-1164)
- **Geometric has its own shapes.** Buttons, filters, tags, badges and meters are fully round. Cards are cut like folders, with the title in an outlined tab, and the menu bar is the color of the page, with a filled tab on the current section. The shapes come from tokens (`--card-*`, `--tab-*`, `--menu-*`, and a new `radius-control` for inputs and command rows), so the HTML is the same in both styles. **Why:** the two styles had differed in color and type but shared one set of shapes. (JS7-1229)
- **Every menu section has a color in Geometric.** Work is blue, Skills purple, About red and System green; Home, and any page outside the menu, is magenta. Each item has a dot in its color, and the current tab and the 4px line under the menu take it. At 760px and below, the tabs fill the screen's width. The color token `section-builds` is now `section-skills` in both styles, so anything that reads the old name needs updating. (JS7-1237)
- **Geometric's background is a dot grid.** Faint dots 24px apart (`--page-backdrop`) replace its 48px grid of lines; Teletype keeps its lines. **Why:** the two styles now differ in pattern as well as color. **Weighed:** larger dots 48px apart, which are easier to mistake for stray periods. (JS7-1230)
- **Page titles have more room in Geometric.** `--heading-leading` and `--heading-room` keep the lines of a long title from colliding with each other or with the text below. (JS7-1164)
- **Both styles' fonts are in one Google Fonts address, on every page.** In 3.7.0, Manrope and DM Mono were requested only where Geometric was previewed. The browser downloads only the font files a page uses. (JS7-1164)

### Content

- **`/privacy/` says the style is saved in the browser too**, next to the mode and the cookie choice. Its date is now 2026-12-26. (JS7-1164)

### Tests

All in `tools/check.mjs` unless named.

- **Style choice.** `npm test` fails if a page doesn't start in Teletype and dark mode, if the panel or ⌘K misses a style, if a saved style isn't restored before first paint, or if a page or `llms.txt` calls a live style unfinished. The changelog is exempt, because it's history. (JS7-1164)
- **Menu colors.** Fails if a menu item has no section color, or if two sections in a style share one. `tools/contrast.mjs --check` also covers text on the current tab, at 4.5:1. (JS7-1237)
- **Shapes.** Fails if a component rule names a style, if Geometric lacks a shape token that Teletype has, or if the two styles' buttons have the same corners. (JS7-1229)
- **Focus and bars.** Fails if the Dark/Light control clips its overflow, if a focused button can be covered by its neighbor, or if something on a bar goes back to a page color. (JS7-1159, JS7-1236)

### Tooling

- **The tokens are exported for Figma.** `npm run build` now runs `tools/export-figma.mjs`, which writes `design-system/figma/`: one file per style and mode, 90 variables in each, in the format Figma's variable import reads. `npm run figma` also lists the 17 tokens it leaves out, with the reason for each. New `tools/figma-test.mjs` (in `npm test`) checks that the files share one set of names and that every color matches `design-system/tokens.json`. The folder isn't part of the deployed site. `design-system/Handoff.md` has the import steps, which replace its advice to use a plugin. **Why:** mockups can use the site's own colors, spacing and type. (JS7-1235)

## 3.7.0 · 2026-12-23 · feature

**Geometric, a second style in progress, is previewed on `/system/` and in the kit; Nightshift is now called Teletype; the ⌘K palette stays in view and lists every page; title-bar glyphs are visible.**

### Design system

- **Geometric is previewed next to Teletype.** A second style, in dark mode only and marked as a work in progress. `design-system/tokens.json` holds its colors, with `modes: ["dark"]` recording that it has no light mode yet; `src/site.css` gives it a full set of component tokens, and `design-system/Geometric.md` is its spec. `/system/` shows a preview, a column in the styles table, its color roles and its contrast, and the kit gains a "Geometric · dark" button. Manrope and DM Mono load only on `/system/`, in the kit's cards and in the single-file build. **Why:** visitors can see the next style before it goes live, and no other page pays for its fonts. (JS7-1158, JS7-1163)
- **Nightshift is now Teletype.** The style's id, label and docs change in `design-system/tokens.json` and everything generated from it; no token value does. `Nightshift.md` is now `Teletype.md`, and its old addresses return the 404 page. **Why:** the old name suited dark mode but not light mode. The new one is for the machines that turned plain text into printed pages, the way the site turns Markdown into HTML. (JS7-1221)
- **A look is a "style"; dark or light is a "mode".** In `tokens.json`, `registers` and `registerMeta` are now `styles` and `styleMeta`, so a script that reads the old keys needs updating. Pages carry `data-color-mode` instead of `data-theme`. The footer, the ⌘K commands, `/privacy/` and the docs use the same words, and typing "theme" in ⌘K still finds both modes. The `js7-theme` storage key keeps its name, so saved choices carry over, and so does the kit's `?theme=` parameter; a link that names a retired style opens the kit in Teletype. **Why:** most visitors won't know "register", and "theme" could mean a whole look or dark and light. (JS7-1224)
- **Boardroom is gone from the design system.** Its tokens, component CSS, button sheen, fonts (Unbounded, Plus Jakarta Sans), favicon and icon set leave the build and the kit; its spec and files are in `archive/boardroom/`. Its old addresses return the 404 page. **Why:** it left the site in 3.2.0 and isn't coming back, but every page still requested its fonts and shipped its CSS. (JS7-1162)
- **Teletype's title-bar glyphs are visible.** `[_] [▢] [x]` had been painted in a transparent color since 3.1.0 and left an empty gap: `.chrome-glyphs::before` set `color: transparent`, and its fill, `--glyph-fill`, used `currentColor`. The glyphs now inherit the title bar's text color, and `--glyph-fill` is gone. Where the title and the glyphs don't both fit, the glyphs are hidden instead of the title being cut short, in both styles. **Weighed:** removing them, but the style's docs describe them. (JS7-1225, JS7-1226)
- **Switching modes in older Safari leaves nothing behind.** Older WebKit keeps the first `light-dark()` color it paints in a gradient, so dark mode's scanlines stayed on the page as grey stripes after a switch to light, until a refresh. Every gradient that uses a color token now starts with `--mode-zero`, which is `0px` in light mode and `0%` in dark mode: the same position, but different CSS, so the browser rebuilds the gradient. **Weighed:** reloading the page after a switch, which would lose the visitor's place. (JS7-1226)
- **The kit's cards and files fit the screen.** The cover card has a narrow layout below 960px and the window examples stack on phones, so neither card needs sideways scrolling or squeezes its content. The file viewer wraps long lines with an indent; Copy and the raw files are unchanged. Card frames now shrink as well as grow with their content. (JS7-1223)
- **`/system/` and the kit page no longer scroll sideways on phones.** The kit button's label wraps (`.kit-link .btn` in `src/site.css`), and so does the kit's row of style buttons (`.seg-wrap`). (JS7-1162, JS7-1163)

### Command palette

- **Opens in view without moving the page.** `.palette` in `src/site.css` now sets `position: fixed`. The dialog is also a `.window`, whose `position: relative` overrode the browser's own `fixed` for modal dialogs and anchored the palette to the top of the page. Opening it partway down scrolled the page back up, and closing it left the reader there (since 3.1.0). With the phone sheet from 3.5.0 it could also cut off the top of the palette, search box included. (JS7-1220)
- **Every page has a command.** "Design system kit" and "Privacy" join the `commands` list in `src/site.js`, on the deployed site only, because the single-file build has neither page. **Why:** `/system/kit/` and `/privacy/` were reachable only through links on other pages. (JS7-1219)

### Home

- **"Built in public" numbers match their sources.** The release count now comes from `CHANGELOG.length` in `build.mjs`. "Epics completed" and "tickets shipped" replace two counts from the retired V3 roadmap and count shipped work only; they stay hand-set in `content/site.mjs`. "AI agents with human approval" replaces the count of styles and matches the agents listed in the root `README.md`. **Why:** the band showed 9 releases when the changelog had 8, and counted Boardroom, which left the site in 3.2.0. (JS7-1200)

### Tests

All in `tools/check.mjs` unless named.

- **Styles and modes.** `npm test` fails if `/system/` or the kit misses a style, a mode or its status; if Geometric lacks a component token that Teletype has; if a page that doesn't preview Geometric loads its fonts; if anything the site serves says Boardroom, Nightshift or "register" outside the changelog and the listed history notes; if a style marked `published: false` reaches the site; or if the storage key changes or the page head, `site.js` and the CSS stop sharing one mode attribute. Links need an underline or 3:1 against body text. `tools/contrast.mjs --check` now also covers button text on hover, and fails on a missing color role or on light values a dark-only style hasn't declared. **Why:** Geometric's draft had button text that dropped to 2.79:1 on hover, and links marked by color alone. (JS7-1158, JS7-1162, JS7-1163, JS7-1221, JS7-1224)
- **Title bars, gradients and the kit.** Fails if the title-bar glyphs get a color or background of their own or stop giving way to the title, if a gradient with a color token lacks `--mode-zero`, or if the kit's cards or file viewer lose the rules that keep them from scrolling sideways or being cut off. (JS7-1223, JS7-1225, JS7-1226)
- **Palette and home numbers.** Fails if the palette stops being fixed, if a page has no command (the 404 page is exempt) or a command opens a missing page, or if a number in the "Built in public" band differs from its source in the repo. (JS7-1200, JS7-1219, JS7-1220)
- **Backdrop flicker guard.** Fails if any background in the built `site.css` is `fixed`, if the page itself paints `--page-backdrop`, or if `body::before` stops painting it from a fixed layer behind the content. **Why:** the flicker fixed in 3.2.1 only shows up on a device, so a CSS refactor could bring it back unnoticed. (JS7-1131)
- **External link guard.** `inline()` moved from `build.mjs` to `src/inline-markdown.mjs` as `inlineMarkdown()`, so the tests run the code the build uses; the move didn't change the built pages. New `tools/link-test.mjs` (in `npm test`) covers unsafe, external and same-site links. `tools/page-integrity.mjs` checks the parts of every `a.external-link` and rejects `javascript:`, `data:` and `vbscript:` addresses. `check.mjs` checks that `http(s)` links from studies to other sites are marked as external and that links within the site aren't. **Why:** of the link rules added in 3.3.0, only `rel="noopener"` was checked. (JS7-1156)

### Tooling

- **The kit's folder is named for the kit.** `design-system-export/project/` is now `design-system-kit/`, and its README says which files are generated and which are made by hand. Public addresses are unchanged. **Why:** "export" suggested the whole folder was generated and safe to delete, but the cards, cover and README exist only there. (JS7-1222)

### Docs

- **Smaller doc updates.** `design-system/Accessibility.md` points to `node tools/contrast.mjs --published`, which leaves out unpublished styles, and the root `README.md` lists `src/inline-markdown.mjs` and `tools/link-test.mjs`. (JS7-1156)

## 3.6.0 · 2026-12-22 · feature

**Analytics asks first in the EEA, the UK and Switzerland; new `/privacy/` page; the footer is accurate about Google Analytics; Boardroom is described as retired.**

### Privacy and analytics

- **Visitors in the EEA, the UK and Switzerland are asked before analytics runs.** New `src/consent.mjs` (`needsConsent()`, `CONSENT_REGIONS`) decides from the browser's time zone, and asks when it can't tell (UTC, a missing or unknown zone). The loader in `build.mjs` › `analytics()` sets Google's consent defaults first and doesn't request the tag until analytics is allowed ("basic" consent mode), so for a visitor who has to be asked, nothing reaches Google Analytics before Accept. Elsewhere analytics is on from the start and can be turned off. The choice is stored in `localStorage` as `js7-consent`; rejecting switches the tag off and clears the `_ga` cookies. Ad storage and ad signals are denied for everyone. **Why:** EU and UK rules require opt-in before analytics cookies are set, and a static site gets no country signal. **Weighed:** a server-side geo lookup (accurate, but it needs an IP database and breaks the zero-dependency rule) and showing the banner to everyone (simplest, but it loses data where consent isn't required). The time zone misclassifies some travelers and VPN users; `/privacy/` says so. (JS7-1119)
- **The consent banner.** `consentBanner` in `build.mjs`, with its behavior in `src/site.js` and `.consent` in `src/site.css`. It comes right after the skip link, so the keyboard reaches it first. Reject and Accept share one button class (`.consent-btn`), and closing the banner without choosing counts as Reject on a first visit. It wears the opposite theme to the page (`color-scheme` flipped on `.consent`) with a pink title bar. At `max-height: 600px` it moves from the bottom of the screen into the page flow at the top. **Why:** in the page's own theme it could be mistaken for one of the page's windows, and pinned on a short screen it would cover the heading. (JS7-1119)
- **New `/privacy/` page** (`privacyView()` in `build.mjs`), listed in `sitemap.xml` and `llms.txt`. It covers what's collected, cookies and browser storage, retention, the services that see a visitor's IP address (Heroku and Google Fonts), and a contact address (`SITE.privacyEmail`). Every page's footer gains "Privacy · Cookie settings"; the second reopens the banner with the current state. The single-file artifact has no tag, so it gets neither the banner nor these links. (JS7-1119)
- **GA4 loads on the live site only, through Google's documented snippet.** `gtag/js` plus `gtag('config', …)` replaces `gtm.js` called with a GA4 ID. The loader checks the hostname in the browser (`jessysiete.com` and its `www.` form), and the single-file artifact carries no tag. **Why:** the old tag sat in every build, so local previews counted as visits, and it relied on behavior Google doesn't document. A build-time check alone was rejected because `npm run serve` serves the same `dist/` as production. (JS7-1216)
- **"Copy email" clicks are counted.** A successful copy sends a `copy_email` event with `location` (`hero`, `contact` or `palette`), from `data-track` attributes on the two buttons and the palette command in `src/site.js`. A blocked copy sends nothing, and neither does a visitor whose analytics is off. **Why:** it's the main contact action, but it's a button, so GA4's automatic link tracking can't see it. (JS7-1157)

### Content

- **The footer is accurate about analytics.** The note now reads "Static HTML, Google Analytics only, no runtime dependencies." (the artifact's note leaves out the analytics part), and the "NO TRACKERS" badge is now "NO ADS" (`footer()` in `build.mjs`, `design-system/Components.md`). `llms.txt` lists LinkedIn next to GitHub. **Why:** "no trackers" stopped being true when Google Analytics shipped in 3.3.0. (JS7-1136)
- **Boardroom is described as retired, not in progress.** `/system/` (`build.mjs`), `design-system/README.md` and `design-system/Boardroom.md` now say it left the site in 3.2.0, stays for reference, and that a second register is planned; `/system/kit/` calls it retired and still previews it. Its status chip (`registerMeta.boardroom.short` in `design-system/tokens.json`) reads `Retired` instead of `WIP`, and `static/humans.txt` and the archive notes match. **Why:** Boardroom is being replaced, not restored, so "in progress" was no longer true. (JS7-1213, JS7-1214)

### Tests

- **Analytics and consent checks.** New `tools/consent-test.mjs` (in `npm test`) covers which time zones are asked and the region list. `tools/check.mjs` runs each page's loader against fake hosts, time zones and stored choices, and checks that both banner buttons share a style, that the footer has both privacy links, that every email copy button carries its tracking attributes, that `llms.txt` lists every profile, and that no page says "no trackers". `tools/artifact-check.mjs` fails if the artifact contains the tag or the banner. (JS7-1119, JS7-1136, JS7-1157, JS7-1216)
- **The design-system version moves with the site version.** `design-system/tokens.json` was still at `3.1.0` when the site reached 3.5.0. `tools/changelog-test.mjs` now compares it with `SITE.version`, and `build.mjs` throws on a mismatch. **Why:** nothing checked it. (JS7-1212)
- **The lockfile version is asserted too.** Both `version` fields in `package-lock.json` were also stuck at `3.1.0`; `tools/changelog-test.mjs` now fails if either differs from `package.json`. **Why:** in a fresh clone, `npm install` rewrote the tracked lockfile, so the tree was dirty right after setup. (JS7-1204)
- **The build fails when a study's `slug` doesn't match its file name.** The rule moved from `tools/content-test.mjs` into `studyProblems()` in `src/study-schema.mjs`, which both the build and the tests use, and the schema self-test gained a mismatch case. **Why:** only `npm test` caught it, and Heroku runs the build, not the tests, so a wrong URL could ship. (JS7-1215)

### Tooling

- **`project-agents/` is kept out of the repo.** It joins `dev-resources/` in the paths blocked by the pre-commit hook (`.githooks/pre-commit`) and the CI check (`.github/workflows/ci.yml`), and `.gitignore.example` now lists both. **Why:** it holds agent prompts and working files that are local only. (JS7-1169, JS7-1202)
- **The private-path guards ignore case** (`grep -iE`). **Why:** a path such as `Project-Agents/` got past both, and on a case-insensitive file system (the macOS default) it's the same folder. (JS7-1202)
- **The pre-commit hook is executable again.** The commit that blocked `project-agents/` had also changed its mode to `100644`, so Git skipped it silently; it's back to `100755`. (JS7-1170)

### Docs

- **Root `README.md` brought up to date.** It lists every `src/` module and `tools/` script with its role, describes the build and `npm test` correctly, adds `/changelog/` and `/privacy/` to the page list, fixes a case-study link that was a 404, and gains a section on the AI agents that maintain the docs. (JS7-1201, JS7-1119)
- **Restore steps for the archived Outcomes band**, plus a pointer for Boardroom, in `archive/README.md`. **Why:** the Outcomes band was archived without any. (JS7-1214)

## 3.5.0 · 2026-12-10 · feature

**Home: Skills & technical stack replaces the Layers band; case studies 01 and 02 rewritten; flexible metrics; readability and mobile polish.**

### Home

- **Skills & technical stack band (`#skills`).** Five numbered capability rows (Product delivery, AI & automation, Engineering, Data & platforms, UX & prototyping), each with a one-line summary and keyword tags, rendered from `SKILLS` in `content/site.mjs`. It sits in the slot right after Selected work. Rows go from three columns (number · heading · tags) to two under 860px, with tags wrapping under the heading.
- **Layers band archived.** "Product. Systems. Intelligence." (`#approach`, with the layer meters and per-layer study cards) moved to `archive/components/layers-section.mjs`, with a restore checklist in `archive/README.md`. `LAYERS` stays in `content/site.mjs` (it still feeds study `layers:` and Article JSON-LD) but is no longer imported by `build.mjs`; `.layers` / `.meters` CSS stays in `src/site.css`.
- **Nav: Approach → Skills.** Menubar item, the bundle `show()` section ids and the scrollspy `spied` list in `src/site.js` now use `skills`. The `llms.txt` Home line was updated to match.
- **"Jump to skills ↓" link** in the Selected work section head (`.section-head-link`, `.jump-link`): right-aligned on desktop, under the subtitle on mobile.
- **About tagline:** "Product thinking with technical range." added under the About heading (`.about-tagline`, display face at h1 size).
- **Mobile hero CTAs:** under 600px, "See the work" and "Copy email" stack and stretch to full width for larger tap targets.
- **Scanlines no longer cross text.** The Nightshift CRT overlay (`body::after`) moved from `z-index: 100` (above everything) to `-1` (above the grid backdrop, below content). Body text was already a solid `--color-text-secondary` at 9.5:1, but the 24% black stripe every 3px dropped a third of each glyph's pixel rows to ~5.5:1 and made paragraphs look gradient-filled. `design-system/Accessibility.md` updated.

### Work

- **Related work and short pager labels.** Each study now renders its `related:` slugs as a "Related work" block of cards (type, full title, description, in listed order) above the prev/next pager, and `/work/<slug>.md` gains a Related work list. Prev/next links use the neighbour's `short:` name, falling back to the title. Both fields had been in the frontmatter since 3.1.0 without being rendered. The schema now rejects unknown or self-referencing `related` slugs and `short` over 40 characters; `check.mjs` verifies each page's Related work matches its frontmatter and the pager labels. New `dev-resources/ARTIFACT.md` documents the single-file build.
- **Case study 01, Inbox Insight (`inbox-insight`), restructured.** The context block was split into separate `role`, `environment`, `stakeholders`, `engineering-team`, `responsibilities` and `case-study-scope` fields. Key decisions were reorganized into four numbered steps (centralizing stakeholder demand, a common language for work, connecting intake to engineering, AI-assisted requirements engineering). The technical deep dive was rewritten around the stakeholder-to-engineering information journey, deterministic automation vs. AI-assisted synthesis, and requirements transformation. The card now rotates two headline metrics (`+47%` throughput and `60→95%` first-attempt delivery success).
- **Case study 02 replaced: `source-of-truth` → `zero-to-one`.** "The Single Source of Truth" (`content/case-studies/source-of-truth.md`) was removed and replaced by "0 → 1: Building a Product and Its AI-Augmented Product Operations Ecosystem" (`zero-to-one.md`, short name "Zero to One, Building a Product"). It covers the greenfield build of an internal national B2B wholesale sales platform, with its own context, scope and disclosure statement. **The route moved from `/work/source-of-truth/` to `/work/zero-to-one/`**; the old address intentionally falls through to the custom 404 page (no redirect).
- **Cross-links updated** to the new slug: the Built in public paragraph on the home page, the AI ecosystem study's intro and `related:` list. `global-marketing`'s `related:` no longer lists `source-of-truth`.
- **Flexible metrics.** New `studyMetrics()` in `build.mjs` normalizes each study's metrics and drops blank entries. Cards take a new `headline_metrics:` list of any length (0 → no card metric, 1 → static, 2+ → auto-rotating with one dot per metric); the legacy `headline_metric` / `_alt` pairs still work. The study page's Impact at a glance row, the `## Impact` section of the `.md` twin and the `llms.txt` "Headline:" clause are omitted when a study has no metrics. The empty metric placeholders were removed from `zero-to-one.md`.

- **AI ecosystem lede** now credits the structured-work foundation to Zero to One instead of the retired Single Source of Truth.

- **Study context rail no longer clips on desktop.** The whole left rail (context window + "on this page" TOC) was `position: sticky`, so a context window taller than the viewport hid its own bottom and the TOC until the end of the article. Now the context window scrolls with the page and only the TOC pins under the sticky chrome (`.study-aside` stretches to the row height with `align-content: start`; `.study-aside .toc` is sticky above 1000px, static below). A nested scroll region was considered and rejected (keyboard focusability, scroll trapping, hidden content).

### Command palette

- **Never scrolls sideways.** Rows are a two-column grid (`minmax(0, 1fr) auto`): long labels wrap, hints truncate with an ellipsis (max 16rem), and the list is `overflow-x: hidden` with `overscroll-behavior: contain`. Under 600px the hint drops under its label.
- **Close button.** The decorative `[_] [▢] [x]` glyphs in the palette title bar are replaced by a real `[x]` button (`.window-close`, `aria-label="Close command palette"`, 44px tap target). Clicking outside and Esc still close it.
- **Plain command names with hover highlight.** Rows now read Home / case-study title / Design system / Changelog / Dark theme / Light theme / Copy email address (placeholder "Search pages and projects…"), each tagged with a group (Navigate, Work, Theme, Contact). On desktop, hovering a row moves the single selection highlight (`mousemove` → `select(i)`, no re-render) and rows use the pointing-hand cursor.
- **Phones get a bottom sheet.** Under 600px the palette is an 88dvh sheet anchored to the bottom (rounded top, grab handle, swipe the header down to dismiss, slide-in unless reduced motion): "Go somewhere" title with a round ✕ close, boxed search field, rows with a group eyebrow + title + pink chevron and dividers, footer "Tap an item to open". Keyboard instructions (↑↓/enter/esc, the Run button's ⌘K) are hidden on phones.
- **No surprise keyboard on touch.** On touch screens (`hover: none` and `pointer: coarse`) opening the palette parks focus on the list (`tabindex="-1"`) instead of the search field, so the on-screen keyboard only appears when the search field is tapped.

### Tests

- **New `tools/content-test.mjs`** (in `npm test`): `studyMetrics()` unit cases (blanks dropped, list vs. legacy pairs, any length, YAML list parsing); every real study parses with the build's own parser, has no blank metric keys, and has well-formed metrics; `zero-to-one` stays metric-free and `inbox-insight` keeps two rotating headlines; every `related:` slug and bare-slug body link resolves, and no study mentions the retired Single Source of Truth; `SKILLS` is well-formed; `build.mjs` imports nothing from `archive/`, no longer imports `LAYERS`, and the nav/scrollspy use `skills`, not `approach`.
- **Maintenance guards.**
  - Case-study frontmatter schema (`src/study-schema.mjs`), enforced by both `build.mjs` (fails fast with a readable list of problems) and `content-test`:
    - required fields and their shapes;
    - lens ids from `LENSES`, and the status vocabulary;
    - unique slugs and unique `order` values;
    - the validator is itself tested against deliberately broken inputs.
  - The palette's filtering and arrow-key logic moved to `src/palette-filter.mjs` (inlined into `site.js` like `nav-active.mjs`), with unit tests in the new `tools/palette-test.mjs`. Palette search now also matches the group name.
  - `package.json` `version` (was stuck at 3.1.0) synced to 3.5.0, and `changelog-test` now asserts it.
  - New `tools/page-integrity.mjs`, run on every built page:
    - ids are unique;
    - `aria-labelledby`, `aria-describedby`, `aria-controls` and `for` targets exist;
    - no leaked `undefined`, `NaN` or `[object Object]`;
    - every `target="_blank"` link has `rel="noopener"`.
  - `check.mjs` also:
    - parses `dist/assets/site.js` with `node --check`;
    - confirms the inlined helpers are present;
    - verifies every URL in `sitemap.xml` and every internal link in `llms.txt` exists.
  - New `npm run test:artifact` (also in CI) builds the single-file artifact and runs `tools/artifact-check.mjs`:
    - one view per page;
    - every `#hash` link lands;
    - no server-only `/…` links;
    - the shared integrity rules;
    - the inlined script parses.
- **`tools/check.mjs` post-build checks:** `#skills` renders one row per `SKILLS` group and directly follows Selected work; no `#approach` band or nav item; the "Jump to skills" link and the About tagline are present; every metric rotator has 2+ slides and one dot per slide; no empty Impact at a glance list or readout; no blank `Headline:` clause or `source-of-truth` in `llms.txt`; scanlines (`body::after`) have a negative z-index; hero CTAs stack full-width under 600px; the study rail isn't sticky or a scroll region, and only its TOC sticks (desktop only); the changelog legend lists every tag with its meaning; the palette has a labelled, wired close button, can't scroll sideways, and fills the screen height on phones; phone palette hides keyboard instructions, shows group eyebrows and chevrons, and doesn't focus the search field on touch; hover moves the desktop highlight; legend pairs share one grid.
- **Refactor for testability:** the frontmatter/YAML parser moved to `src/frontmatter.mjs` and metric normalization to `src/study-metrics.mjs`, both imported by `build.mjs` and the tests, so tests read content exactly as the build does.

### Changelog

- **New `feature` type (Feature badge).** For brand-new capabilities (sections, pages, components); `improvement` now means something existing made better and `new-release` is reserved for launches/redesigns (MAJOR). Pink `.badge-accent` tone (`--color-secondary-text`, already contrast-checked at 4.5:1). The `/changelog/` tag legend is now generated from `CL_TYPE` in `build.mjs`, so it can't drift from the badges. 3.4.0 and 3.5.0 retagged as `feature` in both logs. `tools/changelog-test.mjs` accepts the new type; `tools/check.mjs` asserts no entry falls back to a neutral badge and the legend lists all four types.
- **Tag legend reformatted.** The run-on "Tags: … a launch · … a change · …" sentence is now a `<dl class="cl-legend">` on one shared grid (badge column + meaning column, `display: contents` pairs) so badges and meanings line up: one pair per row on phones, two from 600px, all four on one line from 1000px. The GitHub `CHANGELOG.md ↗` link sits on its own line and no longer wraps its arrow. The page lede now lists features too.
- The "developer-facing log" note on `/changelog/` now links to `CHANGELOG.md` on GitHub (new tab, `rel="noopener noreferrer"`).

## 3.4.0 · 2026-12-08 · feature

**User-facing changelog at `/changelog/`, mirrored from the dev log.**

- **New `/changelog/` page.** A plain-language release feed for visitors — entries grouped by month, each with a type badge (Release / Improvement / Fix), a category tag and a deep-linkable `#v<major>-<minor>-<patch>` anchor. Rendered from `content/changelog.mjs`, with a Markdown twin at `/changelog/index.md`, a `CollectionPage` JSON-LD graph, and a sitemap entry.
- **Footer version links to it.** The `v<x.y.z>` in the status bar is now a link to `/changelog/` on the live site (plain text in the single-file artifact). A `open changelog` command was added to the ⌘K palette.
- **Version-sync is now an invariant, not a convention.** `SITE.version`, the newest entry in `content/changelog.mjs`, and the newest `##` heading in `CHANGELOG.md` must all match; `build.mjs` throws at build time if they drift, and `tools/changelog-test.mjs` checks it in `npm test`.
- **Two mirrored changelogs.** `content/changelog.mjs` is the friendly, non-technical frontend log; this file stays the technical dev log with syntax tags. The test asserts every version appears in both with the same date and type.

## 3.3.1 · 2026-12-08 · fix

**Footer date was a day ahead.**

- **The footer "updated" date no longer shows tomorrow.** The date was built from `new Date()`'s local calendar parts, but the site is built in CI (`ubuntu-latest`) which runs in UTC — so a build started in the US evening already rolled over to the next UTC day. The timestamp is now formatted in `America/New_York` regardless of the build server's timezone, in both `build.mjs` (the footer) and `tools/export-ds.mjs` (the design-system export's `synced` field).

## 3.3.0 · 2026-12-08 · improvement

**Analytics, LinkedIn, and a clearer footer timestamp.**

- **Google Analytics** tag added to measure site events and performance.
- **LinkedIn profile** added to the contact section.
- **Footer timestamp relabelled** from "built" to "updated" — it reflects when the content was last changed rather than an opaque build moment.
- **External links in case studies** (`inline()` in `build.mjs`) open in a new tab with `rel="noopener noreferrer"`, a `↗` marker (`aria-hidden`) and screen-reader text "(opens in a new tab)". Links with a scheme other than `http(s):`, `mailto:` or `tel:` (e.g. `javascript:`, `data:`) render as plain text. The study context panel's `tools` row now accepts links. Shipped in `fbf28b6`; backfilled into this entry on 2026-12-15.

## 3.2.1 · 2026-12-07 · fix

**Mobile navigation: flicker on anchor jumps, and the active nav dot.**

- **No more flicker when jumping to a home section.** Tapping Work · Approach · About on a phone flashed as the page jumped. The fixed grid-and-mesh backdrop was painted with `background-attachment: fixed`, which repaints the whole grid on every scroll frame; it now rides its own composited layer and stays put. System never flickered because it is a full page load with no scroll.
- **The active nav dot lights up for every section, not just System.** The green "you are here" dot is driven by `aria-current`. On the live site only System set it (baked in at build time); Work · Approach · About relied on logic that ran only in the single-file bundle. The site now tracks scroll position and lights the matching dot as each home section comes into view, including on tap. The dot follows the last section whose top has reached the line where anchor jumps land (scroll-padding-top, just under the sticky menu bar), so a tap lights the section you jumped to rather than the one before it, and the dot holds steady through long sections and small-viewport phones instead of dropping out mid-section.
- **One highlighted nav item at a time on touch.** The hover pill stuck on the last-tapped link on phones, so two items looked selected at once — the tapped one and the active one. The hover highlight is now limited to real pointer devices; touch shows only the active item's pill.
- **Tests guard the nav against these regressions.** The scroll-tracking that picks the active section is now a pure function covered by `tools/nav-test.mjs` (a tap lands on the right section, no mid-section dead zone on small phones, no dot on the hero). The post-build check also verifies every same-page nav link targets a real section, that the hover pill stays gated behind `@media (hover: hover)`, and that the active-section line is measured from scroll-padding-top rather than a fixed offset. Both run in `npm test`.

## 3.2.0 · 2026-12-07 · improvement

**Single-register frontend; home reworked.**

- **Boardroom archived from the frontend.** The live site now renders the **Nightshift** register only, **dark by default** (even without JavaScript). Boardroom stays in the token set and is still documented and previewed at `/system` and `/system/kit`, flagged as an active build in progress; the frontend wiring that was removed is recorded in `archive/components/boardroom-style.md`.
- **Register naming retired.** Dropped the `V1`/`V2` labels (they collided with the project's semver) in favour of the register names. Renamed `design-system/V1-Nightshift.md` → `Nightshift.md` and `V2-Boardroom.md` → `Boardroom.md`.
- **Menu-bar control is now a Dark/Light theme toggle** (it previously switched registers); the command palette and status-bar footer match. Stale stored style preferences are cleared on load.
- **Home layout:** archived the `~/work — top` hero terminal and the "Outcomes, stated plainly" band (both in `archive/`); the Selected work grid moved into the hero slot with the role-lens filter above it; the command palette's per-study entries now come from a generated `#work-index` data island. Nav reordered to Work · Approach · About · System. The layer meters moved into the Approach section.
- **Content:** source-of-truth card alternates two headline metrics (auto-rotate, pause on hover/focus, dot controls); global-marketing metric shown as `~13`.
- **Sticky navigation everywhere.** The menu bar now stays pinned at every breakpoint (it previously went static on phones), and the breadcrumb trail is a sticky location bar that stays under it for the whole page, not just the hero. The command-palette trigger rides along in the pinned bar. Anchor jumps and the case-study context rail account for the pinned stack.
- **`/system/kit/` files as an inline viewer.** The old `Files: tokens.json · bundle.css · README.md` line is now a **Files** table whose rows are accordions: expand one to read the file inline — in a code window with its language label, a copy button and an "open raw" link — or open the raw file as before. The source loads on demand when a row is expanded, so the page stays light.

## 3.1.0 · 2026-12-07 · new-release

**JS7: launch.** A portfolio for jessysiete.com and the design system behind it, JS7. The look comes from the `inspo-ui` board (purples, pinks, lilacs, chrome, glass, Y2K-futurism) and from terminal UIs.

- **Two registers, each with a light and a dark theme**, from one token set:
  - **Nightshift** (default) is the after-hours terminal. Phosphor green carries "go"; Hot Wire pink carries selection, the caret, focus, prefixes and links. Violet-black at night, pink LCD plastic by day.
  - **Boardroom** is the glossy chrome-and-glass executive suite: frosted-glass windows over a holographic mesh, chrome title tabs with gem dots, pill controls with a sheen sweep, Unbounded display type, Plus Jakarta Sans for prose and UI, chrome-gradient numerals and holographic 88×31 stickers.
- **Design system JS7.**
  - DTCG `tokens.json` generates `tokens.css`: `light-dark()` colour roles, behavior tokens, and registers listed in `registerMeta`, so `build.mjs`, `site.js` and `tools/contrast.mjs` never name them.
  - Components read tokens only. Registers and modes can be applied to any subtree.
  - The `/system/` page shows both registers side by side, with a comparison table, every component and the computed contrast.
- **Accessible by computation.** `tools/contrast.mjs` checks every pair in all four register × mode themes, including glass composites over the ground and every bloom, both stops of gradient lettering and the glossy primary at text height. Glass goes opaque under reduced transparency, increased contrast or no `backdrop-filter`; gradient text falls back under forced colors; the sheen and lift are off under reduced motion.
- **Zero-dependency static site generator.** Markdown + YAML case studies become one HTML page per URL, Markdown twins, JSON-LD, sitemap, `llms.txt` and `llms-full.txt`, plus a single-file `artifact/index.html`.
- **Four entries:** Inbox → Insight, Single Source of Truth, AI Ops Ecosystem and the TikTok Shop expansion, with evidence tiers and original diagrams.
- **Workstation UI:** window chrome, a `top`-style work index with a role-lens filter, layer meters, readouts, a ⌘K command palette, a status-bar footer and 88×31 badges. `theme-color` and the favicon follow the register.
- **Meta design system** in `design-system-export/project/` for the backend view, written by `tools/export-ds.mjs`: four themes, a component bundle, 14 component cards, a cover, logos and a chrome-and-glass icon set.
- **`/system/kit/`** renders every card from the export live, in all four themes (switchable, or deep-linked with `?theme=`), with each component's contract and the icon set.
- `npm test`: contrast floors and page audit.
