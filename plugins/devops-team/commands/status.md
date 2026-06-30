---
description: >
  Check the health and status of deployed Railway services. Shows project info, service status,
  deployment URLs, and recent errors.
argument-hint: "[project name or 'all']"
---

Check the health and status of deployed Railway services.

## Step 0 — Pre-flight

Call `check-railway-status` to verify Railway CLI and authentication. If not authenticated, instruct the user to run `railway login`.

## Step 1 — Gather Status

Spawn `site-reliability` agent (model: `sonnet`) to:

1. Call `list-projects` to get all Railway projects (or filter to the specified project).
2. For each project, call `list-services` to get services and their status.
3. For each running service, curl its public URL to verify health (if a domain exists).
4. Call `get-logs` for any services showing errors or recent deployment activity.

## Step 2 — Report

Present the status dashboard:

```
SERVICE STATUS
━━━━━━━━━━━━━━
Project: <project-name>

| Service | Status | URL | Health |
|---------|--------|-----|--------|
| <name>  | Running / Failed / Deploying | <url> | 200 OK / Error / No domain |
```

If errors are found in logs, include a summary:
```
RECENT ERRORS
━━━━━━━━━━━━━
Service: <name>
Error: <brief description from logs>
```

## General Rules

- This is a **read-only** command. No modifications, no deployments, no approval gates needed.
- If no Railway projects exist, tell the user: "No Railway projects found. Use `/devops-team:deploy` to create your first deployment."
- If a service has no public domain, note it as "No domain" in the Health column.
- Keep the output concise. For detailed logs, suggest the user run `/devops-team:logs <service>`.

Task: $ARGUMENTS
