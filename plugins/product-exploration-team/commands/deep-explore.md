---
description: >
  Run the full product exploration pipeline with deep search depth (10 subreddits, 100+ posts).
  Use this for saturated topics, broad domains, or when standard depth yielded low confidence.
argument-hint: "<topic or hypothesis>"
---

Run the full product exploration pipeline for the given topic at **deep depth** (10 subreddits, 100+ posts).

You orchestrate this workflow directly — do NOT delegate the entire pipeline to a single agent. Execute each phase sequentially, spawning the appropriate agent per phase.

## Step 0 — Setup

1. Create `reports/` directory if it doesn't exist.
2. Confirm the topic with the user:
   > I'll deep-explore **"<topic>"** (10 subreddits, 100+ posts). This is a thorough exploration — it will take longer and search more broadly.
   >
   > Ready to begin?

## Phase 1 — Research Planning

1. Spawn `strategist` agent (model: `sonnet`) with the topic and depth configuration:
   - Depth: **deep**
   - Target subreddits: 10
   - Target posts: 100
2. Present a brief summary of the research plan.

## Phase 2 — Data Collection

1. Spawn `researcher` agent (model: `sonnet`) with the Strategist's research brief.
2. The Researcher uses WebSearch and WebFetch to collect Reddit data. For deep depth, the Researcher should cast a wider net — more queries per subreddit, more subreddits, and deeper comment threads.
3. Present collection summary.

## Phase 3 — Pain Extraction

1. Spawn `pain-analyst` agent (model: `sonnet`) with the Researcher's data dump.
2. For deep depth, the Pain Analyst should identify more fine-grained pain themes (aim for 7-10 rather than 5-7).
3. Present summary of pain themes.

## Phase 4 — Critical Review

1. Spawn `critic` agent (model: `opus`) with the Pain Analyst's output AND the raw Reddit data.
2. **Check for rubber-stamping**: Same re-run logic as standard explore — if ALL pains are STRONG, re-run once with adversarial instruction.
3. **Check confidence score**: Warn if below 4.
4. Present verdicts and confidence score.

## Phase 5 — Product Synthesis

1. Filter pains to only STRONG and NEEDS-REFRAME verdicts.
2. Spawn `synthesiser` agent (model: `opus`) with the filtered pains and their evidence.
3. Present product concepts.

## Phase 6 — Report Assembly

1. Spawn `editor` agent (model: `sonnet`) with ALL prior agent outputs.
2. The Editor writes the final report to `reports/<slug>-<date>.md`.
3. Present the final summary:

```
DEEP EXPLORATION COMPLETE
━━━━━━━━━━━━━━━━━━━━━━━━━
Topic: <topic>
Depth: deep
Report: reports/<filename>.md
Confidence: <X>/10
Pain themes: <total> (<strong> STRONG, <reframe> NEEDS-REFRAME, <weak> WEAK)
Product concepts: <count>
Top concept: <name> — <one-sentence value prop>
```

## Agent Model Assignment

| Agent | Model | Reason |
|-------|-------|--------|
| `strategist` | `sonnet` | Structured planning |
| `researcher` | `sonnet` | Data collection (wider net for deep) |
| `pain-analyst` | `sonnet` | Pattern extraction (more fine-grained for deep) |
| `critic` | `opus` | Adversarial reasoning |
| `synthesiser` | `opus` | Creative product framing |
| `editor` | `sonnet` | Assembly and formatting |

Task: $ARGUMENTS
