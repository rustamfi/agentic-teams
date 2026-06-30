---
description: >
  View and analyze Railway deployment logs. Retrieves build and deploy logs, highlights errors
  and warnings, and provides diagnosis for common issues.
argument-hint: "[service name or 'all']"
---

View and analyze deployment logs for Railway services.

## Step 0 — Pre-flight

Call `check-railway-status` to verify Railway CLI and authentication.

## Step 1 — Retrieve Logs

Spawn `site-reliability` agent (model: `sonnet`) to:

1. If a specific service is named, call `get-logs` for that service.
2. If "all" or no argument, call `list-services` to get all services, then `get-logs` for each.
3. Parse the logs and categorise entries:
   - **Errors** — crash messages, unhandled exceptions, non-zero exit codes
   - **Warnings** — deprecation notices, high memory usage, slow responses
   - **Info** — successful build steps, startup messages, health check passes

## Step 2 — Report

Present formatted log output:

```
DEPLOYMENT LOGS
━━━━━━━━━━━━━━━
Service: <name>
Latest deployment: <timestamp>

ERRORS (if any):
  - <error message with context>
  - <error message with context>

WARNINGS (if any):
  - <warning message>

DIAGNOSIS (if errors found):
  <Root cause analysis and suggested fix>
```

If no errors or warnings are found:
```
Service: <name>
Status: Healthy — no errors or warnings in recent logs.
```

## General Rules

- This is a **read-only** command. No modifications, no approval gates.
- **Diagnose, don't just dump.** Don't paste raw logs. Parse them, highlight the important parts, and provide a diagnosis if errors are found.
- **Common issues to look for:**
  - Build failures (missing dependencies, incompatible Node version)
  - Runtime crashes (uncaught exceptions, missing env vars)
  - Port binding errors (hardcoded port instead of `$PORT`)
  - Memory issues (OOM kills)
  - Health check failures
- **If logs are clean**, say so clearly. Don't manufacture concerns.
- **For detailed raw logs**, tell the user they can run `railway logs` directly in their terminal.

Task: $ARGUMENTS
