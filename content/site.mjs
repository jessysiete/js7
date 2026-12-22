// Site-wide content and facts. Everything here is rendered into HTML, JSON-LD,
// llms.txt and the sitemap by build.mjs — one record, many outputs.
// Rule: only verifiable facts.

export const SITE = {
  url: "https://jessysiete.com", // canonical origin; override with SITE_URL=… npm run build
  name: "Jessica Mendez",
  handle: "jessysiete",
  version: "3.6.0",
  lang: "en",
  title: "Jessica Mendez · Technical Product Manager",
  jobTitle: "Technical Product Manager",
  focus: "Platform Systems, Internal Tools, Automation & Applied AI",
  headline:
    "I design digital products and the systems behind them, from discovery, requirements gathering, and design to engineering delivery, workflow automation and AI-powered operations.",
  description:
    "Portfolio of Jessica Mendez, a technical product manager who designs products and the systems behind them: product operations, delivery architecture, workflow automation and applied AI.",
  email: "jessica@jessysiete.com",
  privacyEmail: "hello@jessysiete.com", // shown on /privacy/ only
  privacyUpdated: "2026-12-22", // date of the last change to what /privacy/ says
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

// Skills & technical stack: the home band after Selected work (replaced the
// archived Layers band, see archive/components/layers-section.mjs).
export const SKILLS = [
  { title: "Product delivery", line: "From ambiguity to an engineering-ready plan.", items: ["Product roadmaps", "Requirements engineering", "PRDs", "Backlog prioritization", "UAT", "Release management"] },
  { title: "AI & automation", line: "Purpose-built systems with a human in the loop.", items: ["Custom AI agents", "Prompt engineering", "MCP", "n8n", "Jira automation", "Workflow orchestration"] },
  { title: "Engineering", line: "Enough depth to collaborate in the implementation.", items: ["TypeScript", "JavaScript", "Python", "SQL", "React", "Node.js", "REST APIs", "Git"] },
  { title: "Data & platforms", line: "The tools used to make work visible and measurable.", items: ["PostgreSQL", "MongoDB", "Power BI", "Tableau", "Metabase", "Datadog", "JQL", "Jira / JSM"] },
  { title: "UX & prototyping", line: "Ideas made testable before they become expensive.", items: ["Figma", "Wireframing", "Interactive prototypes", "Component libraries", "User research", "Iterative design"] },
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

// Built in public: this portfolio's own numbers. The release count is computed in
// build.mjs. The epics and tickets aren't in this repo, so those counts are set by hand.
// Source: the JS7 epic boards. Checked 2026-12-22. Check both again at every release.
export const BUILT_IN_PUBLIC = {
  epics: 7, // epics with status Done
  tickets: 64, // Done tickets whose change is in this repo; excludes local-only work, spikes and setup with no code
  agents: 4, // the agents listed in README.md › "How the repo is maintained"; tools/check.mjs compares them
};
