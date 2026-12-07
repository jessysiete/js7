---
slug: ai-ecosystem
order: 3
title: The AI-Powered Product Operations Ecosystem
short: AI Ops Ecosystem
subtitle: Applied AI and agent orchestration
type: System build
layers: ["Intelligence", "Systems"]
lenses: ["ai-pm", "tpm"]
tags: ["Applied AI", "Agents", "MCP", "Automation", "Governance"]
description: A catalog of narrow, evaluable AI agents for product operations, built on a structured-work foundation, with a human approval gate on anything consequential.
lede: A living system of focused AI agents that support product operations end to end (release documentation, knowledge upkeep, meeting prep and backlog analysis), built on the structured-work foundation from The Single Source of Truth. The point is leverage, not novelty. Every agent has a narrow job, and a person approves anything that ships.
status: finalizing
headline_metric: "9"
headline_label: agents in the catalog, each with one narrow job
context:
  role: Designed the agent catalog, oversight model and evaluation criteria; built the release-documentation and ticket-writing agents
  environment: Product operations across intake, delivery, documentation and meetings
  industry: High-volume e-commerce, health products, plus this portfolio
  scope: Agent design, scoping, governance and evaluation
  tools: Claude, Model Context Protocol, Jira, scheduled and event-triggered workflows
metrics:
  - value: "9"
    label: agents in the catalog, each with a defined trigger, inputs, outputs and oversight
  - value: "2"
    label: agents marked proposed, kept separate from what runs today
  - value: "1"
    label: shared human-approval gate before anything ships or changes a record
decisions:
  - title: A system of focused agents, not one do-everything bot
    body: Each agent owns a narrow job with clear inputs and outputs, so behavior stays predictable and easy to evaluate, and the catalog grows without a rewrite.
  - title: Human in the loop on consequential outputs
    body: Agents draft and propose; people approve. Judgment stays with the product team on anything that ships or changes a record.
  - title: Lowest-risk, highest-leverage agents first
    body: The first agents produce drafts for a person to approve, like release documentation, so value arrives early without handing judgment calls to a model.
related: ["source-of-truth", "inbox-insight"]
disclosure: Based on professional work within a high-volume e-commerce health-products organization, plus this portfolio's own build. Agent status labels reflect implementation state at the time of writing; agents without a confirmed label are shown as being verified rather than as running.
---

## The problem

Structured work records unlocked a set of repetitive, interpretation-heavy tasks that still consumed product time: drafting release notes, keeping documentation current, preparing meetings and making sense of the backlog.

This picks up where [The Single Source of Truth](source-of-truth) leaves off. That work built the structured foundation and drew the line between deterministic rules and AI. This is the layer of agents that operates on it, and it is about scaling the AI side responsibly: many narrow agents instead of one, each with its own guardrails.

## The approach

I designed a catalog of custom AI agents, each specified with the same fields: trigger, inputs, context, processing, outputs, permissions, human oversight and evaluation. They connect to product operations through Model Context Protocol integrations.

Scope was a deliberate decision for every agent: what it may decide, what it must escalate and what it is never allowed to touch. I started with agents whose output is a draft for a person to approve, so value arrived early without putting judgment calls in a model's hands.

The ticket-writing agent proved the method is portable. I re-pointed it from work Jira to this portfolio by swapping only its domain context, and it drafted the site's backlog.

## The artifact

The ecosystem itself: a catalog of agents across documentation, maintenance, task management, meetings, requirements quality and backlog intelligence, sharing one oversight model. Status labels are the point; they separate what runs from what is planned.

::diagram agent-catalog

## The outcome

The catalog gives product operations a structured way to add AI without losing control: each agent has a bounded job, a known input set and a review step, and new agents slot in without reworking the rest. The release-documentation workflow drafts notes from completed work that a person approves, and the ticket-writing agent produced this portfolio's backlog after a context swap.

Time-saved and correction-rate figures are being measured and will be added once they can be stated with a method behind them.

## What I'd do next

Expand toward reconciliation agents that flag drift between requirements, implementation and documentation; tighten the evaluation harness so every agent is scored the same way; and close the loop from approved release notes into the public changelog, the thread that ties this whole portfolio together.

## Technical deep dive

### The agent specification every entry follows

| Field | Question it answers |
|---|---|
| Trigger | Schedule, event or request that starts a run |
| Inputs and access | Which sources it reads, with what permissions |
| Boundaries | What it may decide, escalate or never touch |
| Outputs | The artifact it drafts, and where it lands |
| Oversight | Who approves, and what happens on rejection |
| Evaluation | Traceability, completeness, factual accuracy |
| Failure handling | Retries, fallbacks, and how a person is told |

### When a deterministic rule beats an agent

Use a rule when the input is structured and the correct output is unambiguous: routing, transitions, field validation. Use an agent only when the task needs interpretation or synthesis, and only where a person reviews the result before it has consequences. A strong system combines both.
