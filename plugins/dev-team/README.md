# dev-team

A Claude Code plugin that includes a full software development team with dynamically orchestrated skill-focused agents.

## Scope

Current implementation is focused on **full-stack web applications** — frontend (React, Vue, etc.), backend (APIs, data layer). The tooling, agents, and build pipeline assume a web-centric workflow (npm, dev servers, browser-based prototypes). Extensions towards mobile and embedded software are planned for future.

Automated UI testing goes further: `/dev-team:ui-test` covers **web, iOS, and Android** apps, in any repository, including projects not built with this plugin.

## What It Does

`/dev-team:build` breaks work into specialized roles — each with deep domain expertise, structured outputs, and quality standards. The build command orchestrates a phased pipeline with user-selected approval gates, parallel agent execution, and iteration loops until all quality checks pass.

`/dev-team:prototype` allows to validate a design before building it. It generates a clickable interactive prototype so you can see and navigate the UI before investing (time and tokens) in a full implementation.

`/dev-team:ui-test` operates your running app like a user would, reports bugs with screenshots, and saves tests you can rerun without AI.

## Agents

| Agent | Slash Command | Role |
|-------|---------------|------|
| **Team Manager** | (used by `/dev-team:build`) | Routing advisor — assesses tasks and recommends agent sequence |
| **Product Manager** | `/dev-team:pm` | Requirements, user stories, acceptance criteria |
| **UX Researcher** | `/dev-team:ux` | User personas, journeys, information architecture |
| **UI Designer** | `/dev-team:design` | Component specs, design tokens, accessibility |
| **Architect** | `/dev-team:architect` | System design, API contracts, tech decisions |
| **Backend Developer** | `/dev-team:backend` | Server-side implementation, APIs, data layer |
| **Frontend Developer** | `/dev-team:frontend` | Client-side implementation, UI components |
| **QA Engineer** | `/dev-team:qa` | Orchestrates pr-review-toolkit agents, integration/regression review, E2E testing, traceability |
| **Security Engineer** | `/dev-team:security` | Threat modeling, vulnerability review, compliance |
| **UI Tester** | `/dev-team:ui-test` | UI testing of web, iOS, and Android apps in any repository |

Additional commands:

| Command | Purpose |
|---------|---------|
| `/dev-team:prototype` | Build a clickable interactive prototype — high visual fidelity with distinctive aesthetics, navigation flows, animations, and hover states. Uses the frontend agent to produce a working demo (standalone HTML/CSS/JS or project framework) in `prototypes/<feature>/`, skipping tests and production concerns. Reads existing UX/UI specs if available. |
| `/dev-team:review` | Run combined QA + Security review on existing code |

## Dependencies

| Plugin | Required | Purpose |
|--------|----------|---------|
| [pr-review-toolkit](https://github.com/anthropics/claude-code/tree/main/plugins/pr-review-toolkit) | Recommended | QA agent delegates specialized analysis (code review, error handling, test coverage, type design, comments, simplification) to toolkit agents. Without it, QA falls back to performing all analysis itself. |

UI testing also needs these tools, only for the platforms you test. **You do not have to install them first:** if something is missing, the command offers to install it. Only Xcode and Android Studio have to be installed by hand.

| Platform | Needs |
|----------|-------|
| Web | Node.js 20+, [Playwright](https://playwright.dev/) with its Chromium browser. Google Chrome is recommended for exploring. |
| iOS | macOS, Xcode with a simulator, Java 17+, [Maestro](https://docs.maestro.dev/) |
| Android | Android SDK with an emulator or device, Java 17+, [Maestro](https://docs.maestro.dev/) |

## Quick Start

### Install

In a Claude Code session, run:
```
/plugin marketplace add rustamfi/agentic-teams
/plugin install dev-team@rustamfi
```

### Usage

**Full pipeline** — build command orchestrates all needed agents through phased execution:
```
Examples:
/dev-team:build Add a user authentication system with email/password and OAuth2 Google login
/dev-team:build Create a fully functional 2048 game for browser
```

**Individual agents** — invoke a specific role directly:
```
Examples:
/dev-team:pm Define requirements for a notification preferences page
/dev-team:architect Design the API for a real-time chat feature
/dev-team:backend Implement the REST endpoints for user profile management
/dev-team:qa Review the authentication module for edge cases and vulnerabilities
/dev-team:review Run QA + Security review on the payment processing code
/dev-team:prototype Design a dashboard for real-time analytics
```

## UI Testing

Run it in any repository:

```
/dev-team:ui-test                      # asks which UIs to test: all, or e.g. only iOS
/dev-team:ui-test web                  # one platform
/dev-team:ui-test ios checkout         # one flow on one platform
```

First it asks which of the project's UIs to test, unless you name one in the command or there is only one. Then it:

1. **Understands the repo** — reads docs, CI config, build scripts, and existing tests to learn how to build, run, and test the app, then checks this by starting it. What it learns is saved to `.claude/ui-test.md`, without secrets, for later runs.
2. **Asks only what the repo cannot answer** — such as which flows matter or which test account to use. If a tool is missing, it offers to install it and then carries on.
3. **Explores the running app** — including empty, error, and invalid-input states.
4. **Saves and runs repeatable tests** — Playwright in `e2e/` for web, Maestro in `.maestro/` for iOS and Android. If you already use another framework, such as Cypress or Detox, it extends that instead.
5. **Reports** — bugs with steps and screenshots, in `test-results/ui/report.md` (or `specs/testing.md` in projects that use dev-team specs).

It does not edit your app code, and never reports a platform it could not test as passed.

**Limits:** physical iPhones are not supported, because Maestro only runs on iOS simulators. Physical Android devices work.

**MCP servers:** the plugin includes the [Playwright MCP](https://github.com/microsoft/playwright-mcp) server for exploring web apps, pinned to a tested version in `.mcp.json`. For mobile, connecting Maestro's own server is optional but makes exploring faster:

```
claude mcp add maestro -- maestro mcp
```

## How the Build Pipeline Works

The `/dev-team:build` command orchestrates a phased pipeline with user-selected approval gates:

1. **Setup** — Creates project structure (`specs/`, `tasks/`), asks the user which approval gates to enable (specs, UX/UI, prototype, implementation, QA/security) and whether to run UI tests
2. **Discovery & Specs** — Spawns `product-manager` for requirements (`specs/prd.md`), optionally `architect` for system design (`specs/architecture.md`)
3. **UX/UI Design** (if task has UI) — Spawns `ux-researcher` then `ui-designer` for design specs
4. **Prototype** (if task has UI) — Spawns `frontend` to build a clickable prototype in `prototypes/<feature>/`
5. **Implementation** — Spawns `backend` and/or `frontend`, in parallel when API contracts are defined. Verifies tests were created.
6. **Quality & Security** — Spawns `qa` and `security` in parallel. QA delegates to pr-review-toolkit agents for deep analysis. Cross-validates findings against project docs and architecture specs before applying fixes. Up to 3 fix iterations.
7. **Runtime Validation** — Starts the dev server and smoke-tests key routes (a passing build alone is not sufficient).
8. **UI Testing** (if selected in step 1) — Spawns `ui-tester` on the chosen platforms. App bugs go back to the implementing agents, up to 3 fix iterations.
9. **Completion** — Produces a final traceability summary mapping requirements → implementation → tests.

Each phase pauses for user approval if the corresponding gate was selected in step 1.

### Team Manager Role

The team manager agent is a **routing advisor**. When the build command encounters ambiguous routing decisions, it consults the team manager to assess the task and recommend which agents to invoke and in what order. The actual orchestration, gating, and iteration logic lives in the build command itself.

## Project Structure

```
dev-team/
├── .claude-plugin/
│   └── plugin.json          # Plugin manifest
├── agents/
│   ├── team-manager.md      # Routing advisor — recommends agent sequences
│   ├── product-manager.md   # Requirements and acceptance criteria
│   ├── ux-researcher.md     # UX research, personas, and journeys
│   ├── ui-designer.md       # UI component specs and visual design
│   ├── architect.md         # System design and API contracts
│   ├── backend.md           # Server-side implementation
│   ├── frontend.md          # Client-side implementation
│   ├── qa.md                # 3-phase QA: toolkit delegation → synthesis → polish
│   ├── security.md          # Threat modeling and vulnerability review
│   └── ui-tester.md         # UI testing of web, iOS, and Android apps
├── skills/
│   └── team-workflow/
│       └── SKILL.md         # Auto-invoked context for team collaboration
├── commands/
│   ├── build.md             # Full orchestrated pipeline
│   ├── pm.md                # Product Manager
│   ├── ux.md                # UX Researcher
│   ├── design.md            # UI Designer
│   ├── architect.md         # Architect
│   ├── backend.md           # Backend Developer
│   ├── frontend.md          # Frontend Developer
│   ├── qa.md                # QA Engineer
│   ├── security.md          # Security Engineer
│   ├── review.md            # Combined QA + Security review
│   └── ui-test.md           # UI testing in any repository
├── .mcp.json                # Playwright MCP server
└── README.md
```

## pr-review-toolkit Integration

**Optional dependency:** The QA agent leverages the [pr-review-toolkit](https://github.com/anthropics/claude-code/tree/main/plugins/pr-review-toolkit) plugin for deep specialized analysis. If pr-review-toolkit is installed, QA delegates specialized analysis to these agents:

| Toolkit Agent | Invoked When | Analysis Focus |
|---------------|-------------|----------------|
| `code-reviewer` | Always | Code quality, bug detection, guideline compliance (confidence ≥ 80) |
| `silent-failure-hunter` | Always | Silent failures, empty catches, broad error handling, unjustified fallbacks |
| `pr-test-analyzer` | Test files present | Behavioral test coverage gaps with criticality ratings |
| `type-design-analyzer` | New types introduced | Type invariants, encapsulation, enforcement quality |
| `comment-analyzer` | Docs/comments changed | Comment accuracy, rot detection, long-term value |
| `code-simplifier` | No critical issues found | Clarity and maintainability improvements (test-gated) |

QA synthesizes toolkit findings with its own integration/regression analysis into a unified report with attributed sources, enabling the build command's cross-validation step.

If [pr-review-toolkit] is not installed, QA gracefully falls back to performing the full review itself — no configuration needed.

## Customization

### Adjusting Agent Models

Model assignments are defined in the build command (`commands/build.md`) under the **Agent Model Assignment** section. The build command passes the `model` parameter when spawning each agent. To change which model an agent uses, update the table there.

### Adding Domain-Specific Context

Add skills in `skills/` for your specific domain. For example, if your team works on a fintech product, add `skills/fintech-context.md` with domain rules, compliance requirements, and architectural patterns.

### Extending with MCP Servers

Extend the `.mcp.json` at the plugin root to give agents access to external tools:

```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": { "GITHUB_PERSONAL_ACCESS_TOKEN": "<token>" }
    }
  }
}
```

## Roadmap

- **Mobile app support** — React Native / Expo as the first target (shared React knowledge, CLI-friendly tooling). Native iOS/Android is lower priority due to limited CLI build/preview capabilities.
- **Desktop app support** — Electron, Tauri
- **Additional agent roles** — DevOps/Infrastructure, Database specialist

## License

MIT
