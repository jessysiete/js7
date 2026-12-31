// What /system/agents/ and /system/source/ say. build.mjs turns it into the pages.

/** The agents that run today: the same ones as README.md › "How the repo is maintained". `see` is work a visitor can open. */
export const AGENT_GUIDE = [
  {
    name: "Ticket writer",
    job: "Turns decisions and plans into tickets. Work that visitors can notice gets two versions, one for developers and one in plain language.",
    from: "My decisions, the code and past releases.",
    makes: "Tickets, goals and the checks that say when work is done.",
    approval: "I approve the list before tickets are written in full, and the reader version before it's published.",
  },
  {
    name: "Changelog scribe",
    job: "Writes the technical record of each release.",
    from: "The code changes since the last release.",
    makes: "An entry in the technical changelog, with a proposed version number.",
    approval: "I approve the entry and the publish date.",
    see: "[The technical changelog on GitHub](https://github.com/jessysiete/js7/blob/main/CHANGELOG.md)",
  },
  {
    name: "Release notes scribe",
    job: "Retells each release in plain language for visitors.",
    from: "The approved technical entry.",
    makes: "The notes on this site's Changelog page.",
    approval: "I approve each note before it's published.",
    see: "[The Changelog](/changelog/)",
  },
  {
    name: "Knowledge steward",
    job: "Keeps the documentation matched to the code.",
    from: "The code, the tests and the existing documents.",
    makes: "Exact edits for review, and a private record of what it checked.",
    approval: "I approve each batch of edits before it changes a document.",
    see: "[The README on GitHub](https://github.com/jessysiete/js7#readme)",
  },
  {
    name: "Agent coordinator",
    job: "Passes work from one agent to the next and tracks where it stands. It does none of the work itself.",
    from: "Handoffs between the agents.",
    makes: "A status for each handoff.",
    approval: "In the project of the agent doing the work. The coordinator can't approve anything or pass on an approval.",
  },
];

/** Featured code, in order. Text lists are paragraphs, in inline Markdown. Each `code` window shows part of a real file: the build copies
    it from the line that starts with `from` through the first line after it that starts with `to` (`blocks` times over), so the page
    can't show old code. It stops if either line is gone. `heading` names a window when there are several. `guide` shows a Markdown file as a document. */
export const SNIPPETS = [
  {
    title: "Lighting the right menu item",
    why: ["This decides which menu item is lit as you scroll. The logic is three lines. The comment is longer, because it explains the bug those lines avoid."],
    code: [{ file: "src/nav-active.mjs", from: "// Given each section's top offset", to: "}" }],
  },
  {
    title: "Showing how much you've read",
    why: ["As a blog & article reader, I always appreciate the inclusion of time-it-takes-to-read estimates and visual progression bars. This single small function works out how much of each case study section has been read. In the Geometric style, it fills in the progress shapes as you read."],
    code: [{ file: "src/reading-progress.mjs", from: "// How much of each section", to: "}" }],
  },
  {
    title: "Moving through a list by keyboard",
    why: ["I'm a keyboard-first user that enjoys learning & using keyboard shortcuts for apps I use. This function is for people who rely on a keyboard, or just prefer one. In the ⌘K list, the arrow keys wrap around at both ends, and the selection stays inside the list as typing makes it shorter."],
    code: [{ file: "src/palette-filter.mjs", from: "/** Arrow-key movement", to: "}", blocks: 2 }],
  },
  {
    title: "Testing color contrast",
    why: [
      "After seeing & using interfaces that've caused me eye strain, I noticed that visual & color design for in-house backend tooling doesn't often get the most thoughtful consideration for its users (who are usually our colleagues)! I prioritize designing to meet diverse user accessibility needs and I'm interested in tooling that assists with doing so.",
      "Accessibility is a test here, not a promise. This math measures the contrast between two colors to determine whether the contrast ratio passes the requirement for our pre-determined WCAG Accessibility level. It runs for every style and mode, and a pair that's too faint fails the tests.",
    ],
    code: [{ file: "src/contrast-math.mjs", from: "export const hex", to: "export const ratio" }],
    // {aaa} of {text}: text pairs that reach AAA, in every style and mode. {darkAaa} of {darkText}: in Teletype's dark mode. Counted at each build, which stops if a light mode reaches half.
    after: [
      "A vital part of first starting a project includes determining the level of accessibility I want to meet. The [a11y-collective.com glossary guide](https://www.a11y-collective.com/glossary/wcag/) does a great job explaining the WCAG principles and level requirements. For the color palette of this project, the main text meets level AAA in both styles and both modes, and all other text meets level AA or better. Of the {text} text color pairs tested, {aaa} reach AAA. Teletype's dark mode reaches it on {darkAaa} of {darkText}, but both light modes reach it on fewer than half of their color pairs.",
      "Building this page led me to add a spike ticket to the backlog, to audit the light mode color pairs and improve them.",
    ],
    demo: {
      heading: "Try it",
      text: "A color accessibility checker was one of the first tools I ever built with AI's help, so this demo is sentimentally personal. Pick two colors from this site's design system and the same code you see above will run the contrast test. The full list of color contrast ratio results exists within the [Contrast, computed](/system/design/#system-a11y) section at the bottom of the system/design page. You can also try checking color pairs from the full HEX & HSL code spectrums.",
      // Color pairs to start from, in every style and mode: [name, text color role, background role]. tools/contrast.mjs tests each of them.
      pairs: [["Body text", "text", "bg"], ["Small print", "text-secondary", "surface"], ["Links", "link", "bg"], ["Main button", "text-on-accent", "primary"], ["Title bar", "chrome-text", "chrome"], ["Accent text", "primary-text", "bg"], ["Error message", "error", "surface"]],
    },
  },
  {
    title: "Stopping an incomplete case study",
    why: ["Because this is all so public, I decided to give entries for the portfolio's case studies a writers framework and acceptance criteria. This gives me authoring freedom while also having a repeatable and modular formatting structure to follow. Each case study is checked before it's published on this portfolio site. If something is missing, the build stops, and my terminal message tells me what's wrong and what was expected."],
    guide: { heading: "The writers framework", text: "I write my case studies in Markdown files, like this guide. This is a shortened copy of the one I follow, with every required and optional field.", file: "content/NEW-CASE-STUDY.md" },
    code: [
      { heading: "What every case study needs", text: "Each line is one field: how it's checked, and the hint I see when it fails. Adding a field to the writers framework means adding a line here.", file: "src/study-schema.mjs", from: "/** Required fields", to: "};" },
      { heading: "Checking one case study", file: "src/study-schema.mjs", from: "export function studyProblems", to: "}", example: "study" },
      { heading: "Checking them against each other", text: "Two case studies can't share an address or a position, and a related link has to lead to a real published case study.", file: "src/study-schema.mjs", from: "/** Cross-study rules", to: "}", example: "collection" },
    ],
  },
];

/** What's wrong with the made-up case studies in the terminal examples. The build runs the real checks on them and shows what they say. */
export const BROKEN_STUDIES = {
  study: [{ slug: "new-study", description: "Too short.", disclosure: "", status: "done" }],
  collection: [{ slug: "first-study", order: 1, related: ["missing-study"] }, { slug: "second-study", order: 1 }],
};
