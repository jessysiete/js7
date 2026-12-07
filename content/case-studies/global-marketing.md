---
slug: global-marketing
order: 4
title: Bridging the Global Marketing Gap
short: TikTok Shop Expansion
subtitle: Technical product discovery and expansion strategy
type: Case study
layers: ["Product"]
lenses: ["tpm", "solutions"]
tags: ["Technical PM", "Product Discovery", "API Research", "MVP Definition", "US + EU"]
description: Jessica Mendez turned a one-line "add TikTok" ask into a scoped, revenue-sequenced plan for adding and scaling ~13 TikTok Shop marketplaces on an enterprise e-commerce marketplaces platform.
lede: Scoped and sequenced ~13 new TikTok Shop marketplaces on the marketplace-management platform, the one place marketing managers run listings, ad spend, SEO, product description copy, and inventory across branded US and EU stores. The brief was one line ("add TikTok"). I turned it into a phased, revenue-ordered plan an engineering team could build against.
status: built
headline_metric: "~13"
headline_label: marketplaces scoped across US and EU brands
context:
  role: Owned requirements discovery and definition for the first marketplace launch
  environment: Internal marketplace-management platform used by marketing managers
  industry: High-volume e-commerce, health products
  scope: Capability audit, API research, stakeholder discovery, MVP and rollout plan
  collaborators: Software Engineering lead, marketing stakeholders
metrics:
  - value: "~13"
    label: new TikTok Shop marketplaces scoped across US and EU brands
  - value: "4"
    label: existing marketplaces audited (Amazon, Walmart, eBay, Target)
  - value: "3"
    label: stakeholder workshops for requirements discovery and prioritization
decisions:
  - title: Audit the existing marketplaces before scoping TikTok
    body: Grounding the MVP in capabilities that already worked across Amazon, Walmart, eBay and Target kept the first launch realistic instead of a wish list.
  - title: Sequence the ~13-marketplace rollout by revenue
    body: Largest-revenue brand first put the most value live soonest and contained risk to the smaller stores.
  - title: Build stabilization buffers between launches
    body: Deliberate gaps for user-testing, bug fixes and learnings beat racing to the next marketplace and compounding defects.
related: ["inbox-insight", "source-of-truth"]
disclosure: Based on professional work within a high-volume e-commerce health-products organization. Employer and internal system identifiers are generalized. This case study covers requirements definition and rollout planning; marketplaces are described as scoped, and production launch outcomes are not represented.
---

## The problem

The company already sold across several marketplaces through an internal platform that centralized marketing and marketplace management: product listings, advertising, SEO and inventory across a portfolio of brands and channels.

TikTok Shop was a new channel with no support in that platform, and no established requirements for how it should work. TikTok brought its own technical capabilities, API structure and operational rules.

So the challenge was broader than adding another marketplace: which existing capabilities extend, which are genuinely new, and what is the smallest useful first version that also lays a foundation for the marketplaces after it?

## The approach

I owned requirements discovery and definition for the first launch and worked it from three angles: existing capability, technical feasibility and stakeholder need.

**A capability baseline.** I audited the features and reports available across the four established integrations (Amazon, Walmart, eBay and Target) to build an inventory of what already worked and what could extend to TikTok. TikTok was evaluated as part of the platform, not as a separate product.

**Technical feasibility.** With the Software Engineering lead, I researched TikTok's dual-API model, its endpoints and integration capabilities, and mapped what was technically possible against existing functionality. That separated what aligned with the product, what needed new technical work and what needed more investigation.

**Requirements from real needs.** I turned the findings into a candidate feature inventory and used it to run three focused stakeholder workshops. Giving stakeholders a concrete starting list moved the sessions from open-ended wish lists to evaluating real options against operational needs.

## The artifact

The deliverable was a requirements document connecting stakeholder needs, platform capabilities, technical considerations and phased delivery, with every requirement categorized by user impact, priority and dependencies. The proposed MVP covered competitor pricing intelligence, a copywriting assistant, multi-image upload with automatic metadata generation, and integration with the internal warehouse-management platform.

The ~13-marketplace rollout was ordered by the revenue contribution of each brand and store, largest first, with a stabilization period between deployments for fixes, maintenance and lessons from the previous release.

::diagram rollout-board

## The outcome

An open-ended request to add a sales channel became a structured, technically informed expansion plan: a comparative view of existing capabilities, an initial read on TikTok's integration surface, a prioritized and dependency-mapped requirement set, a phased MVP and a commercially aligned sequence for ~13 marketplaces.

The plan balanced getting higher-value brands live early against the technical uncertainty of a new API, and it defined success as incremental learning rather than shipping everything at once.

## What I'd do next

Set success criteria for each rollout phase (marketplace activation, listing-management efficiency, integration reliability and feedback from the marketing managers using it) and make expansion a readiness decision rather than a calendar one. Over time the capability inventory becomes a reusable marketplace-expansion framework, so the next channel is evaluated against a known template instead of discovered from scratch.

## Technical deep dive

### How every requirement was categorized

| Field | Why it mattered |
|---|---|
| User impact | Kept scope anchored to the marketing managers' daily work |
| Priority | Made the MVP boundary explicit and arguable |
| Dependencies | Exposed what engineering had to build before a feature could ship |

### Discovery sequence

```text
audit 4 live marketplaces ──► capability inventory
research TikTok dual-API  ──► feasibility map
inventory + feasibility   ──► candidate feature list
3 stakeholder workshops   ──► prioritized, dependency-mapped requirements
requirements + revenue    ──► phased MVP · ~13-marketplace sequence with buffers
```
