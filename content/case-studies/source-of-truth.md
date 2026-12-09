---
slug: source-of-truth
order: 2
title: Architecting a Scalable, Intelligent Product Delivery System
short: Single Source of Truth
subtitle: Technical product and systems architecture
type: System build
layers: ["Systems", "Intelligence", "Product"]
lenses: ["tpm", "ai-pm", "product-ops", "solutions"]
tags: ["Technical PM", "Information Architecture", "Workflow Automation", "AI Agents", "MCP"]
description: Jessica Mendez designed a structured work-classification system then layered automation and AI-assisted workflows onto the product delivery lifecycle, connecting stakeholder intake, engineering work, and release documentation through a more consistent information foundation.
lede: A work-classification architecture plus an AI-assisted delivery pipeline turned ad-hoc requests into structured engineering work; automation now creates 56% of engineering tickets straight from intake. Before, every stage re-keyed the last one's information by hand. After, work captured once at intake flows through delivery and into release notes.
status: built
headline_metric: "56%"
headline_label: of engineering tickets auto-created from stakeholder service-desk intake
headline_metric_alt: "60→95%"
headline_label_alt: first-attempt delivery success, passing UAT without rework
context:
  role: Designed the classification architecture, the intake-to-engineering automation and the AI release-documentation workflow
  environment: Product and engineering teams across two platforms
  industry: High-volume e-commerce, health products
  scope: Intake through engineering delivery and release documentation
  tools: "[Jira automation](https://www.atlassian.com/software/jira/guides/automation/overview), [Claude projects](https://support.claude.com/en/articles/9517075-what-are-projects#h_ffc2bc928d), [Claude agents](https://platform.claude.com/docs/en/managed-agents/agent-setup), [Atlassian MCP](https://support.atlassian.com/atlassian-ai-gateway/docs/get-started-with-the-atlassian-remote-mcp-server/)"
metrics:
  - value: "56%"
    label: of engineering tickets created automatically from intake (automation coverage)
  - value: "60% → 95%"
    label: first-attempt delivery success, measured as passing UAT without rework
decisions:
  - title: Information architecture before AI
    body: A consistent work-classification foundation made automation and AI reliable instead of amplifying messy data at speed.
  - title: Draw the deterministic-versus-AI line explicitly
    body: Rule-based automation for predictable transitions; AI only where interpretation is genuinely needed, with human approval on consequential outputs.
  - title: Capture once, use many times
    body: Work records were structured so the same information could drive ticket creation, reporting and release documentation without being re-typed.
related: ["inbox-insight", "ai-ecosystem"]
disclosure: Based on professional work within a high-volume e-commerce health-products organization. Employer and internal system identifiers are generalized. Performance figures are approximate. Broader delivery metrics describe the environment and are not attributed solely to automation or AI.
---

## The problem

Product development produces a continuous stream of information: stakeholder requests, requirements, engineering tickets, implementation decisions, test outcomes and release documentation.

Spread across disconnected workflows and inconsistently structured records, keeping that information aligned depended on manual coordination and institutional memory. Work wasn't classified consistently, important context sat in scattered documents, and release notes were reconstructed by hand every cycle.

The information delivery needed already existed. It just wasn't organized in a way downstream processes could use, and automating individual tasks on top of that would only reproduce the inconsistencies faster.

## The approach

I fixed the information architecture before adding more automation, so that information captured at one stage of the lifecycle could serve the stages after it.

**Establishing the foundation.** I built a shared work-classification architecture that gave product work a consistent structure. Classification stopped being an organizational convention and became the enabling layer for reporting, automation and knowledge management.

**Connecting intake to engineering.** Using the structured information captured at intake, eligible requests generate engineering tickets automatically instead of being recreated by hand.

**Extending the system with AI.** With a consistent foundation in place, I used AI only for work that needs interpretation and synthesis rather than deterministic rules. I built custom AI agents and Model Context Protocol integrations into product operations, including a Claude-powered workflow that drafts release notes from the structured engineering work itself. A person approves anything that ships.

## The artifact

The resulting architecture connects four layers of delivery: information architecture, deterministic workflow automation, AI-assisted synthesis and knowledge outputs. The design principle is simple: capture information in a useful structure once, and let it power many downstream activities.

::diagram delivery-pipeline

## The outcome

Automation created 56% of engineering tickets directly from intake, which shows the practical value of structuring information before automating it. Across the wider delivery environment, first-attempt delivery success rose from 60% to 95%, measured as UAT acceptance without rework, and roughly 713 tickets were delivered across two platforms in 2025.

Those broader numbers set the scale the system operated at; the automation's specific contribution is the 56% coverage. Generated release notes point back to the tickets behind them, which keeps them checkable rather than a black box.

## What I'd do next

Agents that reconcile rather than only generate: flagging where a requirement, its implementation and its documentation have drifted apart, and proposing a fix for a person to approve. I'd add explicit evaluation criteria for agent output (source traceability, completeness, factual accuracy, handling of conflicting information) and push approved release notes straight into the public changelog. That layer is what the [AI-Powered Product Operations Ecosystem](ai-ecosystem) builds out.

## Technical deep dive

### Two profiles, one ticket-writing agent

The ticket-writing agent didn't produce one generic house style. I profiled how different requesters actually wrote and gave the agent a style profile per author, so a ticket drafted for a business stakeholder opened with context and impact while one drafted for a senior engineer led with scope boundaries and testable acceptance criteria. Matching each reader's conventions meant less editing and faster trust.

| | Profile A: business requester | Profile B: senior engineer |
|---|---|---|
| Shape | Opening → problem → specifics → business impact → ask | User story → context → data tables → logic → dependencies → acceptance criteria |
| Tone | Warm, collaborative, framed as questions | Direct, imperative, confident |
| Signature | Always states why it matters | Defines what is in and out of scope |
| Language | "Could we…", "Would it help if…" | Must · Should · Will · Can |

```text
As a [role], I want [goal] so that [benefit].
---
[Brief context]

### Data        | Field | Type | Example | Description |
### Logic       IF [condition] THEN [action] ELSE [alternative]
### Dependencies
- [related tickets / APIs / systems]
## Acceptance criteria
- [specific, testable]
- [edge cases and error handling]
```

### Where each kind of automation belongs

| Work | Deterministic rule | AI-assisted |
|---|---|---|
| Eligible intake → engineering ticket | Yes | No |
| Status transitions and routing | Yes | No |
| Drafting release notes from completed work | No | Yes, human approves |
| Drafting tickets in a requester's style | No | Yes, human approves |
