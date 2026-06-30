---
description: >
  Manage Railway environment variables. List current variables, set new ones, or sync
  documented variables against what's actually configured in Railway.
argument-hint: "<action: list | set | sync> [details]"
---

Manage Railway environment variables for deployed services.

## Step 0 — Pre-flight

Call `check-railway-status` to verify Railway CLI and authentication.

## Actions

Parse the first argument to determine the action: `list`, `set`, or `sync`.

### Action: `list`

Spawn `infra-architect` agent (model: `sonnet`) to:
1. Call `list-projects` and `list-services` to identify the target service.
2. Call `list-variables` for the target service and environment.
3. Present variables in a table format. Mask values that appear to be secrets (tokens, passwords, connection strings) — show only the variable name and a placeholder like `********`.

```
ENVIRONMENT VARIABLES
━━━━━━━━━━━━━━━━━━━━━
Project: <name>
Service: <name>
Environment: <name>

| Variable | Value |
|----------|-------|
| PORT | 3000 |
| DATABASE_URL | ******** |
| NODE_ENV | production |
```

### Action: `set`

1. Parse the variable name and value from the arguments (e.g., `set NODE_ENV=production` or `set NODE_ENV production`).
2. **Confirmation required** — Use `AskUserQuestion`:
   > Setting environment variable on Railway:
   >
   > Service: `<service-name>`
   > Environment: `<environment>`
   > Variable: `<KEY>=<value>`
   >
   > Confirm? (yes/no)

3. Spawn `infra-architect` agent (model: `sonnet`) to call `set-variables` with the specified key-value pair.
4. Confirm the variable was set.

### Action: `sync`

Spawn `infra-architect` agent (model: `sonnet`) to:
1. Read `specs/infrastructure.md` to get the documented environment variables.
2. Call `list-variables` to get the actual variables configured in Railway.
3. Compare and report discrepancies:

```
VARIABLE SYNC REPORT
━━━━━━━━━━━━━━━━━━━━

| Variable | Documented | In Railway | Status |
|----------|-----------|------------|--------|
| DATABASE_URL | Yes | Yes | In sync |
| REDIS_URL | Yes | No | Missing in Railway |
| LEGACY_KEY | No | Yes | Undocumented |
```

4. If there are missing variables, ask the user if they want to set them now.

## General Rules

- **Always mask sensitive values** when displaying variables. Show the full value only if the user explicitly asks.
- **Confirmation before modifying.** Never set or change variables without user approval.
- **If `specs/infrastructure.md` doesn't exist** and the user runs `sync`, explain that no infrastructure spec was found and suggest running `/devops-team:deploy` with full app mode to generate one.
- **If no Railway project is linked**, tell the user to deploy first or specify which project to manage.

Task: $ARGUMENTS
