// Site-wide content and facts. Everything here is rendered into HTML, JSON-LD,
// llms.txt and the sitemap by build.mjs — one record, many outputs.
// Rule: only verifiable facts.

export const SITE = {
  url: "https://jessysiete.com", // canonical origin; override with SITE_URL=… npm run build
  name: "Jessica Mendez",
  handle: "jessysiete",
  version: "3.2.1",
  lang: "en",
  title: "Jessica Mendez · Technical Product Manager",
  jobTitle: "Technical Product Manager",
  focus: "Platform Systems, Internal Tools, Automation & Applied AI",
  headline:
    "I design digital products and the systems behind them, from discovery, requirements gathering, and design to engineering delivery, workflow automation and AI-powered operations.",
  description:
    "Portfolio of Jessica Mendez, a technical product manager who designs products and the systems behind them: product operations, delivery architecture, workflow automation and applied AI.",
  email: "jessica@jessysiete.com",
  // sameAs: ["https://github.com/jessysiete"],
  sameAs: ["https://github.com/jessysiete", "https://www.linkedin.com/in/jessysiete/"],
  knowsAbout: [
    "Technical Product Management",
    "Product Operations",
    "User Experience Design",
    "User Research",
    "User-Centered Design",
    "User Interface Design",
    "Systems Architecture",
    "Requirements Engineering",
    "Workflow Automation",
    "Jira Service Management",
    "Applied AI",
    "AI Agents",
    "Model Context Protocol",
    "Information Architecture",
    "Product Discovery",
  ],
  seekingRoles: [
    "Technical Product Manager",
    "AI Product Manager",
    "Solutions Architect",
    "Technical Program Manager",
    "Product Operations Lead",
    "Product Owner",
    "Product Manager",
    "Product Operations Manager",
    "Platform Product Manager",
    "Senior Product Owner",
  ],
};

// The overarching narrative: Product. Systems. Intelligence.
export const LAYERS = [
  { id: "Product", line: "Designing user-centered solutions to complex business problems." },
  { id: "Systems", line: "Building the processes and technical architecture that make delivery scale." },
  { id: "Intelligence", line: "Using automation, data and AI to improve how products and teams operate." },
];

// Role lenses: curated views over the same entries (portfolio_strategy.md).
export const LENSES = [
  { id: "all", label: "All work" },
  { id: "ai-pm", label: "AI product" },
  { id: "tpm", label: "Technical product" },
  { id: "product-ops", label: "Product ops" },
  { id: "solutions", label: "Solutions architecture" },
];

// Agent catalog for the AI ecosystem diagram. Status vocabulary:
// built · verifying (built or piloted) · proposed.
export const AGENTS = [
  { name: "Ticket writing", job: "Drafts engineering tickets in each requester's style", status: "built" },
  { name: "Release documentation", job: "Drafts release notes from completed tickets", status: "built" },
  { name: "Documentation maintenance", job: "Keeps product knowledge current", status: "verifying" },
  { name: "Task management", job: "Reviews task lists and proposes status updates", status: "verifying" },
  { name: "UX/UI maintenance", job: "Flags mockups that drift from requirements", status: "verifying" },
  { name: "Meeting preparation", job: "Builds context-aware agendas", status: "verifying" },
  { name: "Meeting outputs", job: "Organizes decisions and action items", status: "verifying" },
  { name: "Requirements QA", job: "Checks stories against a quality standard", status: "proposed" },
  { name: "Backlog intelligence", job: "Finds duplicates, gaps and stale work", status: "proposed" },
];

// Built in public: this portfolio's own, unsanitized numbers.
export const BUILT_IN_PUBLIC = {
  epics: 11, // EPIC-01 … EPIC-11 in the V3 roadmap
  tickets: 36, // unique JS7-#### ids in the V3 roadmap
  releases: 9, // changelog entries reconciled against git history
  registers: 2, // Nightshift (live) + Boardroom (in progress), each light + dark
};
