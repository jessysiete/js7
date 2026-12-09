// User-facing changelog — plain-language release notes rendered at /changelog/.
//
// This is the FRONTEND, human-friendly mirror of CHANGELOG.md (the technical,
// developer-team log at the repo root). Both must stay in step: every version
// here must exist in CHANGELOG.md with the same date and type, and the newest
// entry's version must equal SITE.version. tools/changelog-test.mjs enforces all
// of this, and build.mjs refuses to build if the three ever disagree — so the
// version in the footer always matches the top of the changelog.
//
// Newest first. `type` drives the badge: new-release | improvement | fix.
// Write `summary` for a visitor, not a developer: say what changed and why it
// matters, no jargon, no implementation detail.

export const CHANGELOG = [
  {
    version: "3.4.0",
    date: "2026-12-08",
    type: "improvement",
    tag: "Site",
    title: "See what's new, right here",
    summary:
      "This page. Every update to the site now shows up as a dated, plain-language note, so you can skim what changed and when without digging through code. The version number in the footer links straight here.",
  },
  {
    version: "3.3.1",
    date: "2026-12-08",
    type: "fix",
    tag: "Site",
    title: "The footer date is correct again",
    summary:
      "The “updated” date at the bottom of every page was showing tomorrow. It now reflects the right day, wherever the site is built.",
  },
  {
    version: "3.3.0",
    date: "2026-12-08",
    type: "improvement",
    tag: "Contact",
    title: "LinkedIn, and a clearer footer",
    summary:
      "Added a LinkedIn link so it's easier to get in touch, turned on lightweight analytics to see which work people find useful, and relabeled the footer date to “updated” so it's clear what it means.",
  },
  {
    version: "3.2.1",
    date: "2026-12-07",
    type: "fix",
    tag: "Navigation",
    title: "Smoother menu on phones",
    summary:
      "Tapping Work, Approach, or About on a phone no longer flickers, and the little “you are here” dot now lights up for the section you're actually reading.",
  },
  {
    version: "3.2.0",
    date: "2026-12-07",
    type: "improvement",
    tag: "Home",
    title: "A cleaner home page, dark by default",
    summary:
      "Reworked the homepage around the selected-work grid with a role filter, made the site dark by default, and kept the menu pinned to the top as you scroll.",
  },
  {
    version: "3.1.0",
    date: "2026-12-07",
    type: "new-release",
    tag: "Launch",
    title: "JS7 is live",
    summary:
      "The first public release of the portfolio and the design system behind it: four case studies, a terminal-inspired interface, and a light and a dark theme.",
  },
];

export const LATEST = CHANGELOG[0];
