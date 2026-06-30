---
description: >
  Run the full product exploration pipeline on a topic. Orchestrates Strategist, Researcher,
  Pain Analyst, Critic, Synthesiser, and Editor agents in sequence, with standard search depth.
argument-hint: "<topic or hypothesis>"
---

Run the full product exploration pipeline for the given topic at **standard depth** (5 subreddits, ~50 posts).

You orchestrate this workflow directly — do NOT delegate the entire pipeline to a single agent. Execute each phase sequentially, spawning the appropriate agent per phase.

## Step 0 — Setup

1. Create `reports/` directory if it doesn't exist.
2. Confirm the topic with the user:
   > I'll explore **"<topic>"** at standard depth (5 subreddits, ~50 posts). This will produce a structured report with pain analysis and product concepts.
   >
   > Ready to begin?

## Phase 1 — Research Planning

1. Spawn `strategist` agent (model: `sonnet`) with the topic and depth configuration:
   - Depth: **standard**
   - Target subreddits: 5
   - Target posts: 50
2. Present a brief summary of the research plan (refined hypothesis, target subreddits, query count).

## Phase 2 — Data Collection

1. Spawn `researcher` agent (model: `sonnet`) with the Strategist's research brief.
2. The Researcher uses WebSearch and WebFetch to collect Reddit data.
3. Present a brief summary: how many posts/comments were collected, which subreddits yielded the most signal.

## Phase 3 — Pain Extraction

1. Spawn `pain-analyst` agent (model: `sonnet`) with the Researcher's data dump.
2. Present a summary: how many pain themes identified, the top 3 by severity × frequency.

## Phase 4 — Critical Review

1. Spawn `critic` agent (model: `opus`) with the Pain Analyst's output AND the raw Reddit data.
2. **Check for rubber-stamping**: If ALL pains received a STRONG verdict, warn the user and re-run the Critic with this additional instruction:
   > "Your previous assessment rated every pain as STRONG. Re-examine each pain with a more adversarial lens. At least one pain should be WEAK or NEEDS-REFRAME unless the evidence is genuinely exceptional. Explain why if you still maintain all are STRONG."
   
   This re-run happens at most once.
3. **Check confidence score**: If the overall confidence is below 4, warn the user:
   > ⚠️ Low confidence score (<X>/10). The evidence base may be weak. Consider running a deep exploration or refining the topic.
4. Present a summary: verdicts per pain, confidence score, any warnings.

## Phase 5 — Product Synthesis

1. Filter pains to only STRONG and NEEDS-REFRAME verdicts.
2. Spawn `synthesiser` agent (model: `opus`) with the filtered pains and their evidence.
3. Present a summary: how many product concepts generated, brief one-liner for each.

## Phase 6 — Report Assembly

1. Spawn `editor` agent (model: `sonnet`) with ALL prior agent outputs:
   - Strategist output (research brief)
   - Researcher output (raw data + metadata)
   - Pain Analyst output (pain themes)
   - Critic output (verdicts + confidence)
   - Synthesiser output (product concepts)
   - Rejected pains (WEAK verdicts from Critic)
2. The Editor writes the final report to `reports/<slug>-<date>.md`.
3. Present the final summary:

```
EXPLORATION COMPLETE
━━━━━━━━━━━━━━━━━━━━
Topic: <topic>
Depth: standard
Report: reports/<filename>.md
Confidence: <X>/10
Pain themes: <total> (<strong> STRONG, <reframe> NEEDS-REFRAME, <weak> WEAK)
Product concepts: <count>
Top concept: <name> — <one-sentence value prop>
```

## Agent Model Assignment

| Agent | Model | Reason |
|-------|-------|--------|
| `strategist` | `sonnet` | Structured planning, straightforward task |
| `researcher` | `sonnet` | Data collection, WebSearch/WebFetch execution |
| `pain-analyst` | `sonnet` | Pattern extraction from structured data |
| `critic` | `opus` | Adversarial reasoning requires deep thinking |
| `synthesiser` | `opus` | Creative product framing with anti-generic filter |
| `editor` | `sonnet` | Assembly and formatting, no deep reasoning needed |

## General Rules

- **Pass full context between agents.** Each agent needs the prior agents' outputs to do its job.
- **Keep the user informed.** Print a status line when each agent starts and finishes.
- **Don't skip the Critic.** Even if the pains look obvious, the Critic's challenge is what makes this pipeline valuable.
- **Handle empty results gracefully.** If the Researcher finds very few posts, warn the user and suggest trying a different topic or deep depth — but continue the pipeline.

Task: $ARGUMENTS
