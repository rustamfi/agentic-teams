---
description: >
  Run the full company pipeline: explore a product idea, get user approval, then build or
  prototype it, and optionally deploy to Railway. Orchestrates agents from
  product-exploration-team, dev-team, and optionally devops-team.
argument-hint: "<topic or hypothesis to explore and build>"
---

Run the full end-to-end company pipeline. You orchestrate this workflow directly by spawning agents from the installed team plugins via the Task tool. You do NOT invoke other slash commands — slash commands cannot invoke other slash commands. Instead, you replicate each team's orchestration logic inline.

## Step 0 — Pre-flight & Plan Confirmation

**Agent naming convention**: All Task tool calls must use the **plugin-namespaced** subagent_type, e.g. `product-exploration-team:strategist`, `dev-team:product-manager`, `devops-team:deploy-engineer`. Bare names (e.g. `strategist`) may not resolve.

1. **Verify required plugins are installed**. The Task tool's available subagent types include `product-exploration-team:*` (required) and `dev-team:*` (required). If either is missing when you attempt to spawn, the corresponding plugin is not installed. Tell the user:
   > Missing required plugin: `<plugin-name>`. Install it with:
   > `/plugin install <plugin-name>@rustamfi`
   > Then retry `/my-company:run`.

2. **Detect optional devops-team**. Check if `devops-team:deploy-engineer` is in your available subagent types. If not, deployment will be offered as a manual step at the end.

3. **Create directories**: `reports/`, `specs/`, `tasks/active/`, `tasks/completed/` if missing.

4. **Confirm the plan** with the user:
   > I'll run the full company pipeline for **"<topic>"**:
   >
   > **Phase 1: Product Exploration** — Strategist → Researcher → Pain Analyst → Critic → Synthesiser → Editor
   > **Gate 1: Your Approval** — Choose a concept to build/prototype, or stop
   > **Phase 2: Development** — Full dev-team pipeline OR prototype, based on your choice
   > **Gate 2: Your Approval** — Deploy to Railway? (if devops-team installed)
   > **Phase 3: Deployment** — Optional, ships to Railway
   >
   > Ready to begin?

## Phase 1 — Product Exploration

Replicate the `/product-exploration-team:explore` pipeline by spawning these agents in sequence via the Task tool. Each agent's full instructions live in `plugins/product-exploration-team/agents/<name>.md` and are auto-loaded when you spawn them.

### Step 1.1 — Strategist
Spawn `product-exploration-team:strategist` agent (model: `sonnet`) with the topic and standard depth (5 subreddits, 50 posts). Capture the research brief (refined hypothesis, target subreddits, search queries).

### Step 1.2 — Researcher
Spawn `product-exploration-team:researcher` agent (model: `sonnet`) and pass the Strategist's research brief. The researcher uses the Reddit MCP tools (`search_reddit`, `get_post_comments`) provided by the product-exploration-team plugin to collect raw data. Capture the data dump.

### Step 1.3 — Pain Analyst
Spawn `product-exploration-team:pain-analyst` agent (model: `sonnet`) with the Researcher's data dump. Capture the pain themes (PAIN-001, PAIN-002, ...) with severity/frequency scores.

### Step 1.4 — Critic (with re-run rule)
Spawn `product-exploration-team:critic` agent (model: `opus`) with the Pain Analyst's output AND the raw Reddit data. Capture verdicts.

**Re-run rule**: If ALL pains received STRONG, spawn the Critic again with explicit instruction:
> "Your previous assessment rated every pain as STRONG. Re-examine each pain with a more adversarial lens. At least one pain should be WEAK or NEEDS-REFRAME unless evidence is genuinely exceptional."
Maximum one re-run.

**Confidence warning**: If overall confidence < 4, warn the user.

### Step 1.5 — Synthesiser
Filter to STRONG and NEEDS-REFRAME pains only. Spawn `product-exploration-team:synthesiser` agent (model: `opus`) with the filtered pains. Capture product concepts.

### Step 1.6 — Editor
Spawn `product-exploration-team:editor` agent (model: `sonnet`) with ALL prior outputs. The Editor assembles `reports/<slug>-<date>.md` with the 10-section structure.

### Summary
Present a concise summary: confidence score, pain count breakdown, concept list with one-liners.

## Gate 1 — Concept Approval

Use `AskUserQuestion` to ask:

> ## Exploration Complete — Choose Your Path
>
> **Product concepts identified**:
> 1. **<Product Name 1>** — <value prop>
> 2. **<Product Name 2>** — <value prop>
> 3. **<Product Name 3>** — <value prop>
>
> What would you like to do?

Provide 4 options:
1. **Build concept #N** (full dev pipeline)
2. **Prototype concept #N** (clickable prototype only)
3. **Stop here** (keep the report, no development)
4. **Re-explore** (different angle or deeper depth)

**If "Stop"**: End the pipeline. Report is saved.

**If "Re-explore"**: Ask for the new angle or depth. Re-run Phase 1 with the revised topic.

**If "Build" or "Prototype"**:
1. Extract the chosen product concept from the exploration report.
2. Format a structured task description containing:
   - Product name and one-sentence value proposition
   - Target user persona
   - Core features (3–5 bullets from the Synthesiser)
   - Monetisation hypothesis
   - 2–3 supporting Reddit quotes with URLs
   - Link to `reports/<filename>.md`
3. Proceed to Phase 2.

## Phase 2 — Development

Replicate the dev-team's command logic by spawning agents directly.

### If user chose "Build"

Replicate `/dev-team:build`:

1. **Ask the user which dev-team approval gates they want** via `AskUserQuestion`:
   > Which dev-team checkpoints need your approval?
   > 1. Specs (PRD + Architecture) — default
   > 2. UX/UI design
   > 3. Prototype
   > 4. Implementation
   > 5. QA/Security review

   In the same call, if the concept has a UI, ask a separate multi-select question:
   > Run automated functional tests on the finished app? They use each feature through the UI and check that it works as intended, but take extra time and tokens.
   > - No — default
   > - Web (Playwright)
   > - iOS simulator (Maestro)
   > - Android (Maestro)

   Offer only the platforms the concept targets. "No" overrides any other selection. If `dev-team:functional-tester` is not in your available subagent types, skip this question and tell the user that functional testing needs dev-team 1.1.0 or later.

2. Create `tasks/active/<task-slug>.md` tracking the task, selected gates, and functional test platforms.

3. **Discovery & Specs**:
   - Spawn `dev-team:product-manager` agent (model: `sonnet`) with the formatted task. Produces `specs/prd.md`.
   - Spawn `dev-team:architect` agent (model: `opus`) if complex. Produces `specs/architecture.md`.
   - If gate 1 selected: ask user to approve specs before continuing.

4. **UX/UI Design** (if task has UI):
   - Spawn `dev-team:ux-researcher` agent (model: `sonnet`) → `specs/ux-research.md`.
   - Spawn `dev-team:ui-designer` agent (model: `sonnet`) → `specs/ui-design.md`.
   - If gate 2 selected: ask for approval.

5. **Implementation**:
   - Spawn `dev-team:backend` and `dev-team:frontend` agents (model: `sonnet`) in parallel if API contracts exist.
   - Verify tests were written.
   - If gate 4 selected: ask for approval.

6. **Quality & Security**:
   - Spawn `dev-team:qa` agent (model: `opus`) and `dev-team:security` agent (model: `sonnet`) in parallel. If functional test platforms were selected, tell `qa` that functional tests will run later. Tell `qa` to write its review and traceability matrix to `specs/testing.md`.
   - If issues found, route back to implementing agents (max 3 iterations).
   - If gate 5 selected: ask for approval.

7. **Runtime smoke test** — start the dev server, curl key routes, check for errors. For a mobile app, build, install, and launch it on a simulator or emulator.

8. **Functional Testing** (only if selected):
   - Spawn `dev-team:functional-tester` agent (model: `sonnet`) in discovery mode, as a pipeline run, with the selected platforms, the features built in this task and the existing features they affect, with their intended behaviour from `specs/prd.md`, and how the app was started.
   - Ask the user about any open questions. If the tested app uses a Railway backend, also ask whether to read its logs, and confirm project, environment, and services. Pass the answer on in hands-on mode. Offer to install missing tools: show the exact commands, install only what the user approves, check each one works, then continue. For tools marked `manual`, give the user the steps. If declined, that platform is `SKIPPED`.
   - Spawn `dev-team:functional-tester` again in hands-on mode with the profile, features, and answers. It uses every feature step by step and returns a check log. If a feature is missing or a cell is empty, send it back. Then spawn it in automation mode with the check log and bugs. It saves and runs the tests, and returns a report. Save it yourself as the `## Functional Testing` section of `specs/testing.md`, replacing any earlier one, and add its rows to the Traceability Matrix. Leave the rest of the file as it is.
   - Then resolve every requirement marked `⏳ FUNCTIONAL TESTS`: replace the mark with its test and result, or, if no functional test covers it, with `🔴 MISSING` and the reason (for example, platform skipped). Do this even if every platform was skipped. List the missing ones in the final summary.
   - Route confirmed app bugs to the implementing agents and re-run the affected functional tests (max 3 iterations). Report bugs still open after that.
   - After any fix, re-run the unit tests. If a fix touches auth, user data, or APIs, re-run `dev-team:security` on that change.

9. Move task to `tasks/completed/`.

### If user chose "Prototype"

Replicate `/dev-team:prototype`:

1. Spawn `dev-team:ux-researcher` agent (model: `sonnet`) for personas and key flows.
2. Spawn `dev-team:ui-designer` agent (model: `sonnet`) for visual design.
3. Spawn `dev-team:frontend` agent (model: `sonnet`) to build a clickable prototype in `prototypes/<feature>/`.
4. Present the prototype to the user.

Ask:
> The prototype is ready. Would you like to:
> 1. **Proceed to full build** — run the full dev pipeline
> 2. **Iterate on the prototype** — refine before committing
> 3. **Stop here** — keep for demos or further research

If "proceed to full build": run the "Build" flow above with the prototype as additional context.

## Gate 2 — Deploy Approval

After Phase 2 completes, check if `devops-team:deploy-engineer` is in your available subagent types (signals devops-team installed).

### If devops-team is installed

Use `AskUserQuestion`:

> ## Development Complete — Deploy?
>
> The <build/prototype> is ready. Would you like to deploy it to Railway?
>
> 1. **Deploy to Railway** — ship it live with a public URL
> 2. **Skip deployment** — keep the code/prototype local

### If devops-team is NOT installed

Mention:
> Deployment is available via the `devops-team` plugin.
> Install with: `/plugin install devops-team@rustamfi`
> Then run `/devops-team:deploy <path>` separately.

Skip to completion.

## Phase 3 — Deployment (Optional)

If the user approved deployment, replicate `/devops-team:deploy`:

1. **Pre-flight**: Verify Railway CLI is installed and authenticated. If not, tell the user how to install/auth and stop.

2. **Detect mode**:
   - If the artifact is a prototype directory → Prototype Mode (fast, lightweight)
   - If the artifact is a full app → Full App Mode (with infrastructure planning)

3. **Prototype Mode**: Spawn `devops-team:deploy-engineer` agent (model: `sonnet`) to prepare, deploy, and generate a public domain. Spawn `devops-team:site-reliability` agent (model: `sonnet`) to verify the deployment.

4. **Full App Mode**:
   - Spawn `devops-team:infra-architect` agent (model: `opus`) → `specs/infrastructure.md`.
   - Spawn `devops-team:release-manager` agent (model: `sonnet`) → `specs/deployment-runbook.md`.
   - Spawn `devops-team:deploy-engineer` agent (model: `sonnet`) to deploy.
   - Spawn `devops-team:site-reliability` agent (model: `sonnet`) to verify.

5. Present deployment URL.

## Final Summary

```
COMPANY PIPELINE COMPLETE
━━━━━━━━━━━━━━━━━━━━━━━━━
Topic: <original topic>
Exploration report: reports/<filename>.md
Concept selected: <product name>
Action taken: <build / prototype>
functional tests: <per platform: PASS / FAIL / SKIPPED (reason), or not selected>
Requirements without a test: <list with reasons, or none>
Deployed: <yes (URL) / no / skipped>
Artifacts produced:
  - <list of key files>
```

## Critical Implementation Rules

- **Spawn agents directly via the Task tool. Never write "Run `/other-plugin:command`" in your reasoning — that doesn't execute.** The Task tool can spawn any agent registered in any installed plugin by its agent name (e.g., `strategist`, `product-manager`, `deploy-engineer`).
- **Pass full context between agents.** When spawning a downstream agent, include the outputs of upstream agents in the prompt so the agent has everything it needs.
- **Respect approval gates.** Never skip a user gate. If the user wants to stop, stop.
- **Preserve evidence linkage.** When dev-team agents work on a concept, ensure they reference the exploration report and the specific pain evidence.
- **Update the user between phases.** Print a status line as each phase starts and completes.

Task: $ARGUMENTS
