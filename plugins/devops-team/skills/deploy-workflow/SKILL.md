---
name: deploy-workflow
description: >
  Auto-invoked when the user asks to deploy, ship, publish, go live, push to production,
  host a prototype, put something online, check deployment status, view logs, or manage
  Railway services and environment variables.
---

# DevOps Team Workflow

This project has a virtual DevOps team available via the `devops-team` plugin. It deploys applications and prototypes to Railway using the official Railway MCP server.

## When to Suggest Using the Team

If the user describes a task related to deployment, hosting, infrastructure, or monitoring, suggest the appropriate command. Common triggers:

- "Deploy this" / "Ship it" / "Go live" / "Put it online"
- "Host the prototype" / "Deploy the prototype to Railway"
- "Check if the deployment is working"
- "What's the status of our services?"
- "View the deployment logs"
- "Set an environment variable"
- "Are the env vars in sync?"

For tasks that are purely development (writing code, fixing bugs), suggest `/dev-team:build` instead.
For tasks that span exploration and development, suggest `/my-company:run` instead.

## Available Commands

- `/devops-team:deploy <target>` — Deploy an app or prototype to Railway. Auto-detects project type (static prototype vs full app) and adjusts workflow.
- `/devops-team:status [project]` — Check health and status of deployed Railway services
- `/devops-team:env <list|set|sync>` — Manage Railway environment variables
- `/devops-team:logs [service]` — View and analyze deployment logs with diagnosis

## How the Deploy Pipeline Works

The `/devops-team:deploy` command auto-detects what you're deploying:

### Prototype (lightweight)
For static HTML/CSS/JS in `prototypes/<feature>/`:
1. Creates minimal server config (`package.json` with `serve`)
2. Deploys to Railway
3. Verifies the site is live
4. Returns the public URL

### Full App (multi-phase)
For applications with `package.json`:
1. **Gate selection** — User chooses which phases need approval
2. **Infrastructure** — Infra Architect designs Railway topology (services, databases, env vars)
3. **Pre-deploy** — Release Manager runs checklist and writes deployment runbook
4. **Deploy** — Deploy Engineer pushes to Railway and configures domains
5. **Verify** — Site Reliability checks logs and health endpoints

## Prerequisites

- **Railway CLI** must be installed: `npm install -g @railway/cli`
- **Authentication**: Run `railway login` to authenticate

The plugin uses the official Railway MCP server (`@railway/mcp-server`) — no API tokens needed beyond CLI authentication.

## Available Agents

| Agent | Role | When Invoked |
|-------|------|--------------|
| `deploy-engineer` | Railway deployments, project creation, domain setup | Every deployment |
| `infra-architect` | Project topology, databases, env vars, environments | Full app deploys, env management |
| `release-manager` | Pre-deploy checklists, sequencing, rollback plans | Full app deploys |
| `site-reliability` | Health checks, log analysis, failure diagnosis | Every deployment, status checks, log viewing |

## Cross-Team Integration

The `my-company` orchestrator can chain DevOps after dev-team:
```
Product Exploration → Dev Team (build/prototype) → DevOps Team (deploy)
```
When used via `/my-company:run`, deployment is offered as an optional step after development completes.
