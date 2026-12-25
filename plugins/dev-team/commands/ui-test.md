---
description: >
  Test the UI of any web, iOS, or Android project. Works out how to build and run the app,
  explores it, reports bugs with evidence, and saves repeatable tests.
argument-hint: "[web|ios|android|all] [flow or feature]"
---

Run automated UI testing on the current repository. The repository may have no connection to this plugin: do not expect `specs/`, `tasks/`, or `AGENTS.md` to exist, and do not create `specs/` or `tasks/`.

You handle all communication with the user. The `dev-team:ui-tester` agent cannot ask questions, so it returns them to you.

## Step 1 — Choose the Platforms

Both arguments are optional. If the first word is `web`, `ios`, `android`, or `all`, that is the platform. Everything else is the flow or feature to test (e.g. `checkout`).

**If no platform was given, ask before doing anything else:**

1. Take a quick look at the file tree to see which UIs the repository has: web, iOS, Android. Include monorepo packages and cross-platform projects (Expo, React Native, Flutter). Do not start full discovery yet.
2. Use `AskUserQuestion` with a multi-select question:

   > This project has <platforms found> UIs. Which should I test?
   >
   > - **All of them**
   > - **Web**
   > - **iOS** (simulator)
   > - **Android**

   Offer only the platforms found. "All of them" overrides any other selection. If you are unsure about a platform, offer it and say so in its description.

Skip the question if a platform was given as an argument, or if the repository has only one UI; in that case, tell the user which one you will test. If you find no UI, tell the user and stop.

Work only on the chosen platforms from here on. Do not build, start, or check tools for the others.

## Step 2 — Discovery

Spawn the `dev-team:ui-tester` agent (model: `sonnet`) in **discovery mode**. Pass it the chosen platforms and the flow, and state that this is a standalone run.

It returns the project profile, preflight results per platform, proposed flows, and open questions.

Check that `.claude/ui-test.md` now exists. If it does not, write the returned profile there yourself, without secrets.

## Step 3 — Confirm

Tell the user briefly what was found: apps, platforms, how the app runs, the existing test framework, and any platform that cannot be tested yet, with the reason.

Then use `AskUserQuestion` only for what is still open:

- **Flows** — if the user did not name a flow, ask which of the proposed flows to test. Recommend the most important ones.
- **Open questions** from the agent, such as which app to test or which test account to use. Ask for the *names* of environment variables that hold credentials, never for the secrets themselves.
- **Missing tools** — offer to install them, as described below.

If the user named a flow and nothing is open or missing, continue without asking.

### Offer to Install Missing Tools

If the agent returned missing tools, do not just list them. Offer to install them:

> To test <platforms>, these tools are missing: <tool — what it is for, and size if large>. Should I install them?
>
> - **Install all** (recommended)
> - **Let me choose** — only if there is more than one
> - **I'll install them myself** — show the commands, then wait
> - **Skip <platform>**

Show the exact commands with the question, so that the user knows what will run and what it changes. Then:

1. **Approved** — run the commands yourself, one tool at a time, with a long timeout or in the background for large downloads. Install only what was approved.
2. **Check** each tool with its version command. If it was installed but is not found, look for its folder and use the full path for this run. Tell the user if they need to change their `PATH`.
3. **If an install fails**, show the error and offer to retry, let the user do it, or skip the platform. Do not try other sources without asking.
4. **Manual tools** (Xcode, Android Studio, anything that needs `sudo` or a license to be accepted) — give the user the steps, and ask them to say when it is done or to skip the platform.
5. **Then continue** with the same flows. The user does not need to run the command again. If something could not be checked during discovery because a tool was missing, tell the agent to check it first.

A platform the user skips is `SKIPPED`. If no platform is left to test, stop here and explain what is needed. Never uninstall or upgrade tools the user already has without asking.

## Step 4 — Testing

Spawn the `dev-team:ui-tester` agent (model: `sonnet`) in **testing mode**. Pass it the full profile, the confirmed flows and platforms, the user's answers, which installs were approved, and that this is a standalone run.

If it returns a new blocking question, ask the user and spawn it again with the answer.

## Step 5 — Report

The agent returns the full report as text. Save it yourself:

- **If `specs/prd.md` exists**, as the `## UI Testing` section of `specs/testing.md`, replacing any earlier one. Add its rows to the Traceability Matrix and leave the rest of the file as it is.
- **Otherwise**, to `test-results/ui/report.md`, replacing any earlier one.

Then present the results:

1. Status per chosen platform: `PASS`, `FAIL`, or `SKIPPED (reason)`. A platform with a 🔴 or 🟡 bug is `FAIL`. List platforms the user did not choose as "not selected". Never present a skipped platform as passed.
2. App bugs found, most severe first, each with steps to reproduce and a screenshot path.
3. Behaviour that may or may not be intended, as questions for the user.
4. Test files added or changed, and the exact command to run them again.
5. The path of the full report.

Do not fix app bugs in this command. If bugs were found, offer to fix them as a next step.

Task: $ARGUMENTS
