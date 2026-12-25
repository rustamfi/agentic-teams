# My Company

Meta-orchestrator that chains agentic teams into end-to-end workflows with user approval gates between team handoffs.

## Pipeline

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

## Prerequisites

Required team plugins:

- `product-exploration-team` — product discovery and pain analysis
- `dev-team` — software development (PM, UX/UI, Architecture, Backend, Frontend, QA, Security, functional testing)

Optional:

- `devops-team` — deploy to Railway (if installed, deployment is offered after development completes)

## Commands

| Command | Description |
|---------|-------------|
| `/my-company:run <topic>` | Full pipeline: explore → approve → build or prototype |

## Usage

```
/my-company:run "developer tooling fatigue"
```

### What Happens

1. **Product Exploration** — Runs `/product-exploration-team:explore` on the topic. Produces a report with pain analysis and product concepts.

2. **Approval Gate** — Presents the product concepts and asks you to:
   - Choose a concept to **build** (full dev-team pipeline)
   - Choose a concept to **prototype** (clickable prototype)
   - **Stop** and keep the exploration report
   - **Re-explore** with a different angle

3. **Development** — Runs `/dev-team:build` or `/dev-team:prototype` with the selected concept. The dev-team's own approval gates apply. For a build, you can also choose automated functional tests (web, iOS, Android).

4. **Deploy Approval** (if `devops-team` installed) — Asks if you want to deploy to Railway. If yes, runs `/devops-team:deploy`.

### Cross-Team Handoff

When handing off from exploration to development, the orchestrator translates the product concept into a dev-team task description including:
- Product name and value proposition
- Target user persona
- Core features (from the Synthesiser)
- Pain evidence from Reddit
- Link to the full exploration report

## Available Teams

| Team | Plugin | Purpose | Required |
|------|--------|---------|----------|
| Product Exploration | `product-exploration-team` | Research pains, validate hypotheses, frame product concepts | Yes |
| Software Development | `dev-team` | PM, UX/UI, Architecture, Backend, Frontend, QA, Security, functional testing | Yes |
| DevOps | `devops-team` | Deploy to Railway, infrastructure, monitoring | Optional |

All teams are independently usable via their own commands. This plugin adds cross-team orchestration.

## License

MIT
