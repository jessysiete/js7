// The versions of this site, oldest first: what /system/history/ shows. build.mjs turns it into the page.
// Jessica approved the text of each version on 2026-12-29 (JS7-1240).
//
// `when` is the date visitors read. `since` is the day it started, which the sort uses and nobody sees.
// `stages` are the sets of screenshots. A set named "v2" is static/history/v2-dark-desktop.webp,
// v2-dark-phone.webp and the same two for light. `modes` leaves out a mode the version didn't have.
// `page` says what the screenshots show, for their alt text. Every image is 1600×1000 (desktop) or 780×1688 (phone).

export const HISTORY = [
  {
    title: "v1: a contact card",
    when: "August 2024",
    since: "2024-08-15",
    text: "One page, two links, and as little React as I could use.",
    note: "Dark mode only. Light mode arrived in v1.1.",
    stages: [{ shots: "v1", name: "v1", page: "home page", modes: ["dark"] }],
  },
  {
    title: "v1.1: a site with sections",
    when: "March 2025",
    since: "2025-03-13",
    text: "I added routes, so there was more than one place to go.",
    note: "This is the projects page. The blurred cards are projects I hadn't finished.",
    stages: [{ shots: "v1-1", name: "v1.1", page: "projects page, with unfinished projects blurred" }],
  },
  {
    title: "v2: a place for my work",
    when: "Late March 2025",
    since: "2025-03-27",
    text: "Projects got their own pages, and I started showing what I'd built.",
    stages: [
      { heading: "First iteration, late March 2025", since: "2025-03-27", shots: "v2-first", name: "v2, first iteration", page: "home page" },
      { heading: "One-page redesign, April 2025", since: "2025-04-05", shots: "v2", name: "v2, one-page redesign", page: "home page" },
    ],
  },
  {
    title: "v3 beta: Workspace, the pivot",
    when: "November to December 2026",
    since: "2026-11-21",
    text: "My work became case studies, and the site got its first documented design system. The code needed refactoring. I chose to put that time into moving to a leaner setup, and into presenting the case studies better.",
    stages: [{ shots: "v3-beta", name: "v3 beta, Workspace", page: "home page" }],
  },
  {
    title: "v3: JS7, the portfolio becomes the project",
    when: "December 2026 to today",
    since: "2026-12-07",
    text: "It still shows my work, but now it's also a case study of itself. I've spent the past two years learning hands-on with AI and automation tooling. This portfolio platform is where I now publish some of what I've learned and built.",
    stages: [
      { heading: "Teletype style", shots: "v3-teletype", name: "v3, Teletype style", page: "home page" },
      { heading: "Geometric style", shots: "v3-geometric", name: "v3, Geometric style", page: "home page" },
    ],
  },
];
