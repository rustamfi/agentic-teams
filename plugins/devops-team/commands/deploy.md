---
description: >
  Deploy an application or prototype to Railway. Auto-detects project type (static prototype
  vs full app) and adjusts workflow accordingly. Orchestrates Deploy Engineer, Infra Architect,
  Release Manager, and Site Reliability agents.
argument-hint: "<path to deploy or description of what to deploy>"
---

Deploy the specified target to Railway. You orchestrate this workflow directly — do NOT delegate the entire pipeline to a single agent.

## Step 0 — Pre-flight & Detection

1. **Verify Railway access** — Call `check-railway-status` via the Railway MCP. If the CLI is not installed or user is not authenticated, stop and tell the user:
   > Railway CLI is not installed or you're not authenticated.
   > Install: `npm install -g @railway/cli`
   > Authenticate: `railway login`

2. **Detect project type** by examining the target path:

   **Prototype** (lightweight deploy):
   - Path matches `prototypes/<feature>/`
   - Contains `index.html`
   - Has no `package.json` (or a minimal one)
   → Use **Prototype Mode**

   **Full App** (multi-phase deploy):
   - Has `package.json` with `build` and/or `start` scripts
   - May have framework config (next.config.js, vite.config.ts, etc.)
   → Use **Full App Mode**

   If the target path is ambiguous or doesn't exist, ask the user to clarify.

3. **Confirm** the deployment plan with the user before proceeding.

---

## Prototype Mode

For static HTML/CSS/JS prototypes. Fast, lightweight, no infrastructure planning.

### Step 1 — Prepare

Spawn `deploy-engineer` agent (model: `sonnet`) to:
1. Inspect the prototype directory contents.
2. If no `package.json` exists, create a minimal one:
   ```json
   {
     "name": "<feature>-prototype",
     "private": true,
     "scripts": {
       "start": "npx serve -s . -l ${PORT:-3000}"
     }
   }
   ```
3. Do NOT create a Dockerfile — Nixpacks handles this automatically.

### Step 2 — Deploy

Spawn `deploy-engineer` agent (model: `sonnet`) to:
1. Call `create-project-and-link` to create a new Railway project (or `link-service` if deploying to an existing project).
2. Call `deploy` to push the prototype to Railway.
3. Call `generate-domain` to create a public URL.

### Step 3 — Verify

Spawn `site-reliability` agent (model: `sonnet`) to:
1. Call `get-logs` to check for build or deployment errors.
2. Curl the live URL and verify a 200 response.
3. Report deployment status.

### Step 4 — Summary

Present the final result:

```
DEPLOYMENT COMPLETE
━━━━━━━━━━━━━━━━━━━
Type: Prototype
Source: prototypes/<feature>/
URL: <railway-url>
Status: Live / Failed
Railway project: <project-name>
```

---

## Full App Mode

For applications with build systems, databases, and multiple services.

### Step 1 — Gate Selection

Use `AskUserQuestion` to ask:

> Which checkpoints do you want to review before I continue?
>
> 1. **Infrastructure plan** (Railway services, databases, env vars) ← selected by default
> 2. Pre-deployment checklist (tests, security, readiness)
> 3. Post-deployment verification
>
> Reply with numbers (e.g. "1,3"), "all", or "none".

Default: gate 1 only.

### Phase 1 — Infrastructure Planning

Spawn `infra-architect` agent (model: `opus`) to:
1. Read `specs/architecture.md` and `specs/prd.md` for context.
2. Check existing Railway state via `list-projects` and `list-services`.
3. Design Railway project topology (services, databases, environments, env vars).
4. Write `specs/infrastructure.md` with `INFRA-xxx` component IDs.

Present the infrastructure plan summary.

**If gate 1 is selected:** Use `AskUserQuestion` for approval. Iterate if needed.

### Phase 2 — Pre-Deployment Checklist

Spawn `release-manager` agent (model: `sonnet`) to:
1. Verify `specs/testing.md` exists and shows PASS results.
2. Check if security review was completed.
3. Verify all environment variables are documented in `specs/infrastructure.md`.
4. Write `specs/deployment-runbook.md` with deployment sequence and rollback plan.

Present the checklist results.

**If gate 2 is selected:** Use `AskUserQuestion` for approval.

### Phase 3 — Deploy

Spawn `deploy-engineer` agent (model: `sonnet`) to:
1. Set environment variables via `set-variables` per `specs/infrastructure.md`.
2. Deploy the application via `deploy`.
3. Generate public domain via `generate-domain`.

### Phase 4 — Verify

Spawn `site-reliability` agent (model: `sonnet`) to:
1. Call `get-logs` to check for build/deploy errors.
2. Curl health endpoints and key routes.
3. Verify services are running and responding.

Present verification results.

**If gate 3 is selected:** Use `AskUserQuestion` for approval.

### Phase 5 — Summary

Present the final result:

```
DEPLOYMENT COMPLETE
━━━━━━━━━━━━━━━━━━━
Type: Full App
Services deployed: <count>
URLs:
  - <service-1>: <url-1>
  - <service-2>: <url-2>
Infrastructure: specs/infrastructure.md
Runbook: specs/deployment-runbook.md
Rollback: <see runbook>
```

---

## General Rules

- **Pre-flight is mandatory.** Never skip the Railway CLI and auth check.
- **Confirm before deploying.** Always get user confirmation before pushing to Railway.
- **Prototype mode is fast.** Don't run infrastructure planning or checklists for prototypes — they're meant for quick validation.
- **Full app mode is thorough.** For production-grade deployments, run the full pipeline with infrastructure planning and verification.
- **Never hardcode ports.** Every start script must use `$PORT` or `${PORT:-3000}`.
- **If deployment fails**, have site-reliability diagnose from logs before retrying. Don't retry blindly.
- **Preserve context.** When spawning agents, include relevant outputs from prior agents (e.g., pass infrastructure plan to deploy-engineer).

## Agent Model Assignment

| Agent | Model | Reason |
|-------|-------|--------|
| `deploy-engineer` | `sonnet` | Procedural CLI execution, file generation |
| `infra-architect` | `opus` | Cross-service topology reasoning, trade-off analysis |
| `release-manager` | `sonnet` | Checklist-driven, structured output |
| `site-reliability` | `sonnet` | Log analysis, health checking |

Task: $ARGUMENTS
