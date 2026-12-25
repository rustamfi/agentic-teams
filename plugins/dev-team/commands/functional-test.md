---
description: >
  Functional testing of any web, iOS, or Android app through its UI. Runs the app, uses every
  feature by really clicking, typing, and navigating, checks that each works as intended,
  reports what is broken, and saves repeatable tests.
argument-hint: "[web|ios|android|all] [feature]"
---

Run functional testing on the app in the current repository: use it through its UI, and check whether all features work as intended. This is not a review of how the UI looks.

The repository may have no connection to this plugin: do not expect `specs/`, `tasks/`, or `AGENTS.md` to exist, and do not create `specs/` or `tasks/`.

You handle all communication with the user. The `dev-team:functional-tester` agent cannot ask questions, so it returns them to you.

## Step 1 — Choose the Platforms

Both arguments are optional. If the first word is `web`, `ios`, `android`, or `all`, that is the platform. Everything else is the feature to test (e.g. `checkout`). Without it, the goal is to test all features.

**If no platform was given, ask before doing anything else:**

1. Take a quick look at the file tree to see which apps the repository has: web, iOS, Android. Include monorepo packages and cross-platform projects (Expo, React Native, Flutter). Do not start full discovery yet.
2. Use `AskUserQuestion` with a multi-select question:

   > This project has <platforms found> apps. Which should I test?
   >
   > - **All of them**
   > - **Web**
   > - **iOS** (simulator)
   > - **Android**

   Offer only the platforms found. "All of them" overrides any other selection. If you are unsure about a platform, offer it and say so in its description.

Skip the question if a platform was given as an argument, or if the repository has only one app; in that case, tell the user which one you will test. If you find no app with a UI, tell the user and stop.

Work only on the chosen platforms from here on. Do not build, start, or check tools for the others.

## Step 2 — Discovery

Spawn the `dev-team:functional-tester` agent (model: `sonnet`) in **discovery mode**. Pass it the chosen platforms and the feature, if one was named, and state that this is a standalone run.

It returns the project profile, the feature list with the intended behaviour of each, preflight results per platform, and open questions.

Check that `.claude/functional-test.md` now exists. If it does not, write the returned profile there yourself, without secrets.

## Step 3 — Confirm

Tell the user briefly what was found: apps, platforms, how the app runs, the existing test framework, and any platform that cannot be tested yet, with the reason.

Then use `AskUserQuestion` only for what is still open:

- **Features** — if the user did not name a feature, show the feature list and ask what to test: **All features** (recommended), or a selection by area. Say how many features there are, and that all of them can take long in a large app. Ask whether anything is missing from the list.
- **Intended behaviour** — ask about features marked `unclear`. Without an answer, they are tested, but doubts are reported as questions, not bugs.
- **Shared backend** — if the app uses a deployed backend, say that testing will create and delete data there, and ask whether that is fine. Never restart or repair that backend yourself.
- **Open questions** from the agent, such as which app to test or which test account to use. Ask for the *names* of environment variables that hold credentials, never for the secrets themselves.
- **Backend logs** — if the tested app uses a Railway backend and the profile does not say the target is confirmed, ask: "Should I also read the Railway logs while testing? I found project <name>, environment <name>, services <names>. I only read them." Offer that target, other matching ones, and "No logs". Say it clearly if the environment is production. Write the answer to the profile.
- **Missing tools** — offer to install them, as described below.

If the user named a feature and nothing is open or missing, continue without asking.

**Never answer these questions for the user.** If `AskUserQuestion` is not available, write the questions in your message and end your turn there, before any testing. Skip only what the user already answered, in the command or earlier. Three things always need a clear yes from the user, and a README, a config file, or a non-interactive session is not a yes:

- **Reading Railway logs.** Without a yes, test without them and report "not checked: not confirmed by the user".
- **Creating data on a deployed backend.** Without a yes, do not test against it.
- **Installing anything.**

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
5. **Then continue** with the same features. The user does not need to run the command again. If something could not be checked during discovery because a tool was missing, tell the agent to check it first.

The Railway CLI and its login are optional: without them, testing goes on and the report says the logs were not checked. `railway login` opens a browser, so the user runs it.

A platform the user skips is `SKIPPED`. If no platform is left to test, stop here and explain what is needed. Never uninstall or upgrade tools the user already has without asking.

## Step 4 — Testing

Using the app and writing tests are two separate stages, so that the app is really used and not only checked by scripts.

The agent has its own instructions for how to test, where tests go, and what to return. Pass it facts and the user's decisions, and **do not add instructions that change its method**: no shorter list of checks, no other test folder, and no marking of tests as expected failures.

**Stage 1 — Hands-on.** Spawn the `dev-team:functional-tester` agent (model: `sonnet`) in **hands-on mode**. Pass it the full profile, the confirmed features and platforms, the user's answers, which installs were approved, the confirmed log source (or that logs are not to be read), and that this is a standalone run. For web, tell it to load the Playwright browser tools with `ToolSearch` first. Screenshots go in `test-results/functional/screenshots/`; do not give it another folder. It uses every feature step by step and returns a check log and the bugs it found.

Ask for the complete check log table, and check it before going on. If a feature is missing, the backend logs were neither checked nor explained, a cell is empty, or test files were written instead, send it back for what is missing. Then tell the user which features work and which are broken.

**Stage 2 — Automation.** Spawn the agent again in **automation mode** with the profile, the check log, and the bugs. It saves a repeatable test for every feature, runs them, and returns the full report. A test that shows a bug must fail. If the suite passes although a feature is `BROKEN`, or bugs are hidden with `test.fail()`, `skip`, or similar, send it back.

If there are more than about 10 features, split them by area and run Stage 1 once per area, one after the other, because they share the same app and device. Tell the user the results after each area. Then run Stage 2 for all areas, and run all saved tests together once at the end.

If it returns a new blocking question, ask the user and spawn it again with the answer.

## Step 5 — Report

The agent returns the full report as text. Save it yourself:

- **If `specs/prd.md` exists**, as the `## Functional Testing` section of `specs/testing.md`, replacing any earlier one. Add its rows to the Traceability Matrix and leave the rest of the file as it is.
- **Otherwise**, to `test-results/functional/report.md`, replacing any earlier one.

Check that every screenshot named in the report exists. If one is missing, remove the reference or have it taken again.

Then present the results:

1. **The feature table**: every feature in scope with `WORKS`, `BROKEN`, or `NOT TESTED (reason)`, and the totals. Never leave out a feature that was not tested.
2. Status per chosen platform: `PASS`, `FAIL`, or `SKIPPED (reason)`. A platform with a 🔴 or 🟡 bug is `FAIL`. List platforms the user did not choose as "not selected". Never present a skipped platform as passed.
3. App bugs found, most severe first, each with steps to reproduce and a screenshot path.
4. Behaviour that may or may not be intended, as questions for the user.
5. Backend log findings: what was checked, and errors that did not show on screen. If logs were not checked, say why.
6. Test files added or changed, and the exact command to run them again.
7. The path of the full report.

Do not fix app bugs in this command. If bugs were found, offer to fix them as a next step.

Task: $ARGUMENTS
