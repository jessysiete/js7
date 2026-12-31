// User-facing changelog — plain-language release notes rendered at /changelog/.
//
// This is the FRONTEND, human-friendly mirror of CHANGELOG.md (the technical,
// developer-team log at the repo root). Both must stay in step: every version
// here must exist in CHANGELOG.md with the same date and type, and the newest
// entry's version must equal SITE.version. tools/changelog-test.mjs enforces all
// of this, and build.mjs refuses to build if the three ever disagree — so the
// version in the footer always matches the top of the changelog.
//
// Newest first. `type` drives the badge: new-release | feature | improvement | fix
// (see dev-resources/CHANGELOG-GUIDE.md for which to use).
// `summary` is a string, or an array of strings for several paragraphs (use one per
// theme when an entry gets long). Write it for a visitor, not a developer: say what changed and why it
// matters, no jargon, no implementation detail.

export const CHANGELOG = [
  {
    version: "3.9.1",
    date: "2026-12-30",
    type: "feature",
    tag: "Site",
    title: "See how this site has grown since 2024",
    summary: "A new Site history page shows the five versions of this site, from a one-page contact card in August 2024 to the platform you see today. Each one has its date, what it added, and screenshots from a desktop and a phone, in dark and light mode where it had both. You can sort them with the oldest or the newest version first, and select any screenshot to see it larger. Find the page in the System menu or with ⌘K.",
  },
  {
    version: "3.9.0",
    date: "2026-12-30",
    type: "feature",
    tag: "Site",
    title: "See how this site is built",
    summary: [
      "The System page is now a hub showing you how this site is built. It introduces each part with a set of sub-pages, and a new menu takes you from one to the next. The design system and its kit now live within this hub, with the same content as before. The roadmap is coming soon.",
      "There are two new pages: AI Agents page explains what each of the five agents behind this site does, and where a person approves its work. The new Source code page shows a few favorite pieces of code, the guide every case study follows, and a demo of the color contrast checker code that you can try with your own colors.",
      "When using the Geometric style, you'll now see shapes throughout the site: compositions on the home page and case studies, one beside each section title, and a row on case studies that fills in as you read. And typing “theme” in the ⌘K menu finds the styles and modes again.",
    ],
  },
  {
    version: "3.8.0",
    date: "2026-12-26",
    type: "feature",
    tag: "Site",
    title: "Choose how the site looks: Teletype or Geometric",
    summary: [
      "You can now choose how this site looks. A new button in the menu bar lets you pick between Teletype, the terminal look the site already had, and Geometric, which was only a preview until now. Look for your current style and mode, such as “Teletype · Dark”, or just “Style” on smaller screens. Each style comes in dark and light mode, and the site remembers your choice. New visitors start in Teletype, in dark mode.",
      "Geometric has its own shapes as well as its own colors: round buttons, cards cut like folders, a background of faint dots, and a menu that gives every section its own color. Its light mode is new, and brings back the sand, navy, brick red and green of the original portfolio.",
      "Dark and Light now sit behind the same button as the styles. On the narrowest phones, the menu bar is shorter and all four menu items fit. And if you get around with a keyboard, you can see the whole outline around Dark or Light when you reach it, where part of it used to be cut off.",
    ],
  },
  {
    version: "3.7.0",
    date: "2026-12-23",
    type: "feature",
    tag: "Design system",
    title: "Preview Geometric, a second style in progress",
    summary: [
      "The design system page and its kit now preview Geometric, a second style that's still in progress, next to the current one. It's in dark mode only, and the rest of the site doesn't use it yet. The current style has a new name: Teletype, after the machines that turned plain text into printed pages. Its old name, Nightshift, didn't suit light mode.",
      "When you open the ⌘K command palette partway down a page, the page now stays where it was. On phones, the top of the menu, search box included, can no longer be cut off. Every page is in the menu too, now that Privacy and the design system kit are listed.",
      "The design system kit fits your screen without sideways scrolling, and the small decorative buttons at the top of each window now show up wherever there's room for them. The “Built in public” numbers on the home page now match their sources. And in some versions of Safari, switching to light mode no longer leaves grey stripes behind until you refresh.",
    ],
  },
  {
    version: "3.6.0",
    date: "2026-12-22",
    type: "feature",
    tag: "Site",
    title: "A new Privacy page, and your say on analytics",
    summary: [
      "Visitors in Europe, including the UK and Switzerland, are now asked before the site uses analytics cookies, and Reject is as easy to pick as Accept. Everywhere else, analytics is on from the start. Wherever you are, you can turn it on or off with “Cookie settings” at the bottom of every page.",
      "A new Privacy page explains what's collected, how long it's kept and who to write to with questions. The footer now carries a “No ads” badge and says plainly that the site uses Google Analytics.",
    ],
  },
  {
    version: "3.5.0",
    date: "2026-12-10",
    type: "feature",
    tag: "Home",
    title: "Skills at a glance, two rewritten case studies, easier reading",
    summary: [
      "A new Skills & technical stack section right after the work lists the practices and tools behind it, from product delivery to AI, engineering, data and UX. A “Jump to skills” link next to Selected work takes you straight there.",
      "Inbox Insight has been restructured into four clear steps, and the second case study is new: Zero to One, about building a wholesale sales platform from scratch along with the AI-assisted operations behind it. It replaces The Single Source of Truth. Each case study now ends with links to related work, and the previous/next links use shorter names.",
      "Paragraphs are crisper on the dark theme, the About section opens with a one-line summary, the main buttons on phones are full-width and easier to tap, and this page now links to the technical log on GitHub.",
      "The ⌘K command palette has plainer names, highlights what you hover, never scrolls sideways and has a close button. On phones it opens as a tall bottom sheet with no keyboard instructions, and the keyboard only appears when you tap the search box.",
    ],
  },
  {
    version: "3.4.0",
    date: "2026-12-08",
    type: "feature",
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
      "Added a LinkedIn link so it's easier to get in touch, turned on lightweight analytics to see which work people find useful, relabeled the footer date to “updated” so it's clear what it means, and made links to other sites in the case studies open in a new tab, marked with a small arrow.",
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
