---
name: company-workflow
description: >
  Auto-invoked when the user asks to go from idea to product, run the full pipeline from
  exploration to build, explore and then build, create a product from scratch, or orchestrate
  multiple teams end-to-end. Provides context about the my-company orchestrator plugin.
---

# My Company Workflow

This project has a meta-orchestrator available via the `my-company` plugin. It chains agentic teams (product-exploration-team, dev-team, optionally devops-team) into end-to-end workflows with user approval gates between team handoffs.

## When to Suggest Using This

If the user describes a task that spans both product discovery AND development, suggest using the company pipeline. Common triggers:

- "I want to explore an idea and build it"
- "Take this from concept to code"
- "Find a product opportunity and prototype it"
- "Full pipeline from research to implementation"
- "What should I build and then build it"

For tasks that are purely exploration (no building), suggest `/product-exploration-team:explore` instead.
For tasks that are purely development (concept already defined), suggest `/dev-team:build` instead.

## Available Commands

- `/my-company:run <topic>` — Full pipeline: explore → approve → build/prototype → optionally deploy

## How the Pipeline Works

```
┌─────────────────────────────────┐
│   Product Exploration Team      │
│   (explore topic on Reddit)     │
└──────────────┬──────────────────┘
               │
         [User Approval]
         Choose concept + action
               │
       ┌───────┴───────┐
       │               │
  Build (full)    Prototype
       │               │
┌──────┴──────┐  ┌─────┴─────┐
│  Dev Team   │  │ Dev Team  │
│  (build)    │  │(prototype)│
└──────┬──────┘  └─────┬─────┘
       └───────┬───────┘
               │
         [User Approval]
         Deploy to Railway?
               │
       ┌───────┴───────┐
       │               │
    Deploy          Skip
       │
┌──────┴──────┐
│ DevOps Team │
│  (deploy)   │
└─────────────┘
```

### Approval Gate

After exploration completes, the user reviews product concepts and decides:
1. **Choose a concept to build** — triggers the full dev-team pipeline (PM → design → architecture → implementation → QA → optional functional tests)
2. **Choose a concept to prototype** — triggers a clickable prototype for fast validation
3. **Stop** — keep the exploration report, no development
4. **Re-explore** — try a different angle or deeper depth

### Cross-Team Handoff

When handing off from exploration to development, the orchestrator translates the product concept into a dev-team task description including:
- Product name and value proposition
- Target user persona
- Core features
- Pain evidence from Reddit
- Link to the full exploration report

## Available Teams

| Team | Plugin | Purpose | Required |
|------|--------|---------|----------|
| Product Exploration | `product-exploration-team` | Research user pains, validate hypotheses, frame product concepts | Yes |
| Software Development | `dev-team` | PM, UX/UI, Architecture, Backend, Frontend, QA, Security, functional testing | Yes |
| DevOps | `devops-team` | Deploy to Railway, infrastructure, monitoring | Optional |

All teams are independently usable via their own commands. The `my-company` plugin adds cross-team orchestration. For deployment-only tasks, suggest `/devops-team:deploy` directly.
