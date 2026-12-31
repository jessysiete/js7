# Adding or editing a case study

Each case study is one file: `content/case-studies/<slug>.md`. A frontmatter block at the top (between `---` lines) holds the structured fields, and the Markdown below it is the story. The build validates the frontmatter (`src/study-schema.mjs`) and stops with a plain-language list of problems if anything required is missing or malformed.

## Add a new study

1. Copy an existing study (e.g. `ai-ecosystem.md`) to `content/case-studies/<new-slug>.md`.
2. Set `slug` to the file name without `.md`, and assign it an unused `order` number.
3. Fill in the fields below, rewrite the body, and delete anything optional you don't need.
4. `npm run build && npm test`, then check it with `npm run serve`.
5. It appears automatically in: the home Selected work grid, the ⌘K palette, prev/next pagers, `sitemap.xml`, `llms.txt`, `llms-full.txt` and `/work/<slug>/index.md`. Nothing else to wire up.
6. Adding a study is a **feature** release.

## Field reference

### Required

| Field | What it is | Rules |
|---|---|---|
| `slug` | URL and id: `/work/<slug>/` | lowercase-with-dashes, equal to the file name without `.md`. The build and `npm test` stop if the format is wrong, if two studies share a slug, or if it differs from the file name (`src/study-schema.mjs`) |
| `order` | Position on the home page and in the pagers | whole number ≥ 1, unique across studies |
| `title` | Page `<h1>`, card title, palette label | text. Quote it if it contains a colon: `title: "0 → 1: …"` |
| `subtitle` | Shown after the type on the study page | text |
| `type` | Card and page meta, e.g. `System build` | text |
| `description` | Card blurb **and** the page's meta description | text, at least 50 characters |
| `lede` | Intro paragraph(s) under the title | text, or a list of quoted paragraphs |
| `layers` | Product / Systems / Intelligence tags | list, e.g. `["Systems", "Product"]` |
| `lenses` | Which role-lens filter chips show this card | list of ids from `LENSES` in `content/site.mjs`: `ai-pm`, `tpm`, `product-ops`, `solutions` |
| `tags` | Topic chips | list of short labels |
| `context` | The "Project context" panel | map of `label: value`; any labels you like, none blank. A `tools:` value renders inline Markdown (links) |
| `decisions` | The "Key decisions" section | list of `- title: …` / `body: …` pairs, none blank |
| `disclosure` | Confidentiality note at the end of the page | text |

### Optional

| Field | What it does |
|---|---|
| `status` | Badge next to the type: `built`, `verifying`, `proposed` or `finalizing`. Remove the line for no badge. |
| `headline_metrics` / `headline_metric` + `headline_label` (+ `_alt`) | Card headline numbers. |
| `metrics` | Impact at a glance readouts. |
| `related` | List of other study slugs, e.g. `["zero-to-one", "inbox-insight"]`. Rendered as a **Related work** block (cards with type, full title and description, in the order listed) above the prev/next links, and as a Related work list in `/work/<slug>/index.md`. Slugs must exist and can't include the study itself. Remove the line for no block. |
| `short` | A short name (40 characters max) used as the **prev/next link** label on neighbouring studies, e.g. `Inbox → Insight`. Without it the full title is used. |

### YAML gotchas (the parser is a small subset)

- Quote any value containing `: ` (colon + space), or it's read as a key.
- One line per value; folded `>` / `|` blocks aren't supported.
- Inline lists use JSON style with double quotes: `["a", "b"]`.
- Blank keys (`headline_metric:` with nothing after it) aren't "empty": delete the line.

## The body (Markdown below the frontmatter)

- Each `## Heading` becomes a section and a table-of-contents entry. Its id is the study slug plus the slugified heading, e.g. `inbox-insight-the-problem`.
- **Key decisions** is inserted automatically after the **second** `##` section.
- A section titled exactly `## Technical deep dive` becomes the collapsible deep dive at the end.
- `::diagram <name>` on its own line embeds a built-in diagram: `inbox-journey`, `delivery-pipeline`, `agent-catalog`, `rollout-board` (defined in `DIAGRAMS` in `build.mjs`). Unknown names render nothing.
- Link to another study with its bare slug: `[Zero to One](zero-to-one)`. The tests fail if the slug doesn't exist.
- Supported: `###`, paragraphs, lists, blockquotes, tables, fenced code. External links open in a new tab automatically.
