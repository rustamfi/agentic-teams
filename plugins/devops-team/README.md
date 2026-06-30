# DevOps Team

A virtual DevOps team that deploys applications and prototypes to Railway using the official Railway MCP server.

## Pipeline

```
┌─────────────────────────────────┐
│   Detect Project Type           │
│   (prototype vs full app)       │
└──────────────┬──────────────────┘
               │
       ┌───────┴───────┐
       │               │
  Prototype        Full App
  (lightweight)    (multi-phase)
       │               │
       │         ┌─────┴─────┐
       │         │ Infra     │
       │         │ Architect │
       │         └─────┬─────┘
       │               │
       │         ┌─────┴─────┐
       │         │ Release   │
       │         │ Manager   │
       │         └─────┬─────┘
       │               │
  ┌────┴────┐    ┌─────┴─────┐
  │ Deploy  │    │ Deploy    │
  │Engineer │    │ Engineer  │
  └────┬────┘    └─────┬─────┘
       │               │
       └───────┬───────┘
               │
         ┌─────┴─────┐
         │   Site     │
         │Reliability │
         └────────────┘
```

## Prerequisites

- **Railway CLI**: `npm install -g @railway/cli`
- **Authentication**: `railway login`

The plugin uses the [official Railway MCP server](https://github.com/railwayapp/railway-mcp-server) (`@railway/mcp-server`) — no separate API tokens needed.

## Commands

| Command | Description |
|---------|-------------|
| `/devops-team:deploy <target>` | Deploy an app or prototype to Railway (auto-detects type) |
| `/devops-team:status [project]` | Check health and status of deployed services |
| `/devops-team:env <list\|set\|sync>` | Manage Railway environment variables |
| `/devops-team:logs [service]` | View and analyze deployment logs |

## Agents

| Agent | Role | Model |
|-------|------|-------|
| Deploy Engineer | Railway deployments, project creation, domain setup | sonnet |
| Infra Architect | Project topology, databases, env vars, environments | opus |
| Release Manager | Pre-deploy checklists, sequencing, rollback plans | sonnet |
| Site Reliability | Health checks, log analysis, failure diagnosis | sonnet |

## Usage

### Deploy a prototype

```
/devops-team:deploy prototypes/dashboard/
```

Deploys the HTML prototype as a static site on Railway and returns the live URL.

### Deploy a full application

```
/devops-team:deploy "Deploy the CRM app to Railway with PostgreSQL"
```

Runs the full pipeline: infrastructure planning, pre-deploy checklist, deployment, and verification.

### Check service status

```
/devops-team:status
```

### Manage environment variables

```
/devops-team:env list
/devops-team:env set NODE_ENV=production
/devops-team:env sync
```

### View deployment logs

```
/devops-team:logs web-app
```

## Cross-Team Integration

The DevOps team integrates with the `my-company` orchestrator as an optional deployment step:

```
Product Exploration → [Approval] → Dev Team → [Approval] → DevOps Team
```

When used via `/my-company:run`, deployment to Railway is offered after development completes.

## License

MIT
