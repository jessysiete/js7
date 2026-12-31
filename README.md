# jessysiete · JS7

A Technical Product Manager's portfolio, and the design system it is built with. It is a new root, started from the `jessysiste-portfolio-workshop/` drafts and `design-library-theme-02/` (Workspace) without changing either.

The site is also a working demonstration of the method the four studies describe: structured records, a token-driven system, an agent-drafted backlog and automated checks.

```bash
npm run build     # design system kit → design-system-kit/, tokens.json → design-system/figma/ and tokens.css, then content → dist/
npm run artifact  # optional single-file build → artifact/index.html
npm test        # unit tests (nav, palette, changelog + versions, content, links), contrast floors, Figma files, page checks (one h1, meta, canonical, JSON-LD, links, no placeholders); run after a build
npm run serve   # http://localhost:4173 (dist/, clean URLs, 404 page)
```

Node 24. **No dependencies**: `npm install` only enables the git hook.

## What's in the box

```text
content/
  site.mjs                  person, positioning, lenses, agent catalog, built-in-public facts
  changelog.mjs             visitor release notes for /changelog/, kept in step with CHANGELOG.md
  system.mjs                the AI agents page, and which code the Source code page features
  NEW-CASE-STUDY.md         how a case study file is written; shown on the Source code page
  case-studies/*.md         four studies: Markdown + YAML frontmatter (one record → many outputs)
design-system/              JS7: README, Components, Accessibility, Motion, Handoff, Teletype, Geometric
  tokens.json               source of truth (W3C DTCG); tokens.css is generated
  figma/                    the tokens as Figma variables, one file per style and mode; generated, but committed
src/
  site.css                  cascade-layered component + layout CSS (reads role tokens only)
  site.js                   progressive enhancement: style and dark/light mode, lens filter, ⌘K palette, copy, router
  consent.mjs               who is asked before analytics runs (time zone → banner), inlined into every page head
  nav-active.mjs            scrollspy selection, inlined into site.js at build
  palette-filter.mjs        ⌘K palette filtering and arrow keys, inlined into site.js at build
  contrast-math.mjs         color contrast math, shared by tools/contrast.mjs and the checker on /system/source/, inlined into site.js at build
  highlight.mjs             colors the featured code on /system/source/ at build
  version-order.mjs         the sort on /system/history/, inlined into site.js at build
  reading-progress.mjs      how much of each case-study section is read, inlined into site.js at build
  frontmatter.mjs           frontmatter + YAML-subset parser, shared by build.mjs and the content tests
  study-schema.mjs          case-study frontmatter rules; the build stops with a readable message on a bad study
  inline-markdown.mjs       inline Markdown for study text: link safety, external-link markup, escaping
  study-metrics.mjs         card headline and "Impact at a glance" metric normalization
  roadmap-format.mjs        the format of a published roadmap ticket, and the rules that keep private details out
static/                     robots.txt, favicon.svg, humans.txt, site.webmanifest, history/ (screenshots of past versions)
tools/
  contrast.mjs              WCAG matrix for all style × mode pairs (--check fails the build)
  check.mjs                 post-build page audit
  page-integrity.mjs        page rules shared by check.mjs and artifact-check.mjs (unique ids, ARIA references, leaked values, link safety)
  artifact-check.mjs        checks the single-file build's views and links (npm run test:artifact)
  nav-test.mjs              unit tests for src/nav-active.mjs
  palette-test.mjs          unit tests for src/palette-filter.mjs
  highlight-test.mjs        unit tests for src/highlight.mjs, and a contrast check of its colors
  contrast-test.mjs         unit tests for src/contrast-math.mjs
  reading-test.mjs          unit tests for src/reading-progress.mjs
  history-test.mjs          unit tests for src/version-order.mjs, and checks on the versions and screenshots it sorts (no build needed)
  consent-test.mjs          unit tests for src/consent.mjs
  changelog-test.mjs        both changelogs agree, and site, package, lockfile and token versions match
  content-test.mjs          case-study schema, metrics, cross-links, skills and archive guards (no build needed)
  link-test.mjs             unit tests for src/inline-markdown.mjs (unsafe, external and same-site links)
  roadmap-test.mjs          unit tests for src/roadmap-format.mjs, run on the made-up tickets in tools/fixtures/roadmap/
  serve.mjs                 tiny static server
  redirects.mjs             addresses that moved; serve.mjs sends visitors on, check.mjs tests them
  serve-test.mjs            starts serve.mjs and checks that it answers, even to addresses it can't read
  export-ds.mjs             writes the generated half of design-system-kit/ (tokens, bundle.css, docs); runs first in npm run build
  export-figma.mjs          writes design-system/figma/, the tokens as Figma variables; runs in npm run build (npm run figma lists what it leaves out)
  figma-test.mjs            the Figma files share one set of names, and every color matches tokens.json
build.mjs                   the generator
Procfile                    Heroku: web process (tools/serve.mjs)
.githooks/pre-commit        rejects build outputs and local files
.github/workflows/ci.yml    guard + build + test on every push
.gitignore.example          ignore template
dist/                       production output (generated, not committed)
artifact/index.html         optional single-file build (`npm run artifact`, not committed)
design-system-kit/          JS7 design system kit: hand-made component cards, plus generated tokens, styles and docs; served live at /system/design/kit/
```

## The four entries

| URL | Entry | Type | Headline |
|---|---|---|---|
| `/work/inbox-insight/` | From Inbox Chaos to Structured Insight | Case study | +47% monthly throughput, same team |
| `/work/zero-to-one/` | 0 → 1: Building a Product and Its AI-Augmented Product Operations Ecosystem | System build | No headline metric |
| `/work/ai-ecosystem/` | The AI-Powered Product Operations Ecosystem | System build | 9 agents cataloged; status labeled honestly |
| `/work/global-marketing/` | Bridging the Global Marketing Gap | Case study | ~13 TikTok Shop marketplaces scoped, revenue-sequenced |

Each page follows the evidence tiers from the strategy docs:
**snapshot** (title, lede, readouts, context panel) → **narrative** (problem, approach, key decisions, artifact diagram, outcome, next) → **evidence** (an original HTML diagram) → **technical deep dive** (collapsed `<details>`, still in the HTML).

## Visual styles

Two styles, Teletype and Geometric. Both have a dark and a light mode.

- **Teletype** (`teletype`, the default): a terminal. Phosphor green and Hot Wire pink on violet-black in dark mode, pink LCD plastic in light mode, hairline windows, prompts, a status line, VT323 readouts and pixel 88×31 badges.
- **Geometric** (`geometric`): a flat gallery of folder cards and round controls. Cream type, signal red, cobalt bars and construction yellow on near-black in dark mode; charcoal type, brick red, navy bars and green on sand in light mode.

New visitors see **Teletype in dark mode**. The Style button in the menu bar, the command palette and the status bar change the style and the mode separately, and the site remembers both. `/system/design/` and `/system/design/kit/` show every pair side by side. An earlier style, Boardroom, left the site in 3.2.0 and is archived in `archive/boardroom/`.

## Built for recruiters, search engines and AI crawlers

| Concern | How |
|---|---|
| Readable without JS | Every page is complete static HTML; JS only enhances |
| One page per URL | `/`, `/work/<slug>/`, `/system/`, `/system/design/`, `/system/design/kit/`, `/system/agents/`, `/system/history/`, `/system/source/`, `/changelog/`, `/privacy/`, `404.html`; canonical on each |
| Structured data | JSON-LD `@graph`: `WebSite`, `Person` (jobTitle, knowsAbout, sameAs, email, roles sought), `ProfilePage` + `ItemList` (home), `Article` + `BreadcrumbList` (studies), `TechArticle` (design system and kit), `CollectionPage` (system, changelog) |
| Snippets & sharing | Meta description per page, Open Graph, Twitter card, `theme-color` per scheme |
| Discovery | `sitemap.xml`, `robots.txt` that explicitly welcomes GPTBot, ClaudeBot, PerplexityBot, Google-Extended and others |
| LLM-native content | `/llms.txt` (index with per-study summaries and agent notes), `/llms-full.txt` (all studies), and a Markdown twin of every study at `/work/<slug>/index.md`, linked with `rel="alternate" type="text/markdown"` |
| ATS / parsers | Semantic landmarks, one `<h1>`, sequential headings, real tables, plain-text email, `humans.txt` |
| Speed | No framework, two small assets, `speculationrules` prerendering, cross-document view transitions |
| Accessibility | WCAG 2.2 AA computed for every style × mode; keyboard palette; 44px targets; reduced motion and increased contrast honored |

## Honesty rules (from the workshop, enforced)

- Metrics are copied from the drafts, rounded as stated, and each study says what they measure and what they don't prove. 72 → 106 is shown as **+47%** everywhere.
- Marketplaces are **scoped**, not launched. AI agents are labeled **built**, **being verified** or **proposed**; only two are marked built.
- Employer and system names are generalized. Diagrams are original and say so.
- Unconfirmed lines were cut rather than left as placeholders. `tools/check.mjs` fails the build if a placeholder reaches a page.

## How the repo is maintained

The repo itself is run with a small set of AI agents. Each has one narrow job, drafts or proposes rather than ships, and Jessica approves every change before it lands.

| Agent | Its one job |
|---|---|
| Ticket writer | Drafts the backlog: tickets, epics and acceptance criteria |
| Changelog scribe | Drafts the technical release entries in [`CHANGELOG.md`](CHANGELOG.md), with their version numbers and dates, and the commit subjects |
| Release-notes scribe | Drafts the plain-language notes on the public [changelog](https://jessysiete.com/changelog/) (`content/changelog.mjs`) |
| Knowledge steward | Keeps the developer documentation, this README included, matched to the code, and proposes exact edits for review |
| Agent coordinator | Passes handoffs between the other agents and tracks where each one stands. It does none of the work |

Jessica makes the product decisions, writes the case studies, approves each change, and makes every commit and release. `tools/changelog-test.mjs` checks that the two changelogs stay in step.

## Deploying

Heroku builds and serves the site from GitHub. The Node buildpack runs `npm run build`, and the `Procfile` starts `tools/serve.mjs` on `$PORT`, which serves `dist/` with clean URLs, the 404 page and `text/markdown` for `.md`. `SITE_URL` (a config var, read at build time) sets the canonical origin; it defaults to `https://jessysiete.com`.

`dist/` and `artifact/` are build outputs and never committed: `.githooks/pre-commit` (enabled by `npm install`) and the CI workflow reject them. `.gitignore.example` is the ignore template.
