---
name: exploration-workflow
description: >
  Auto-invoked when the user asks for product discovery, market research, pain analysis,
  finding product ideas, validating a hypothesis, exploring a problem space, or
  researching what to build. Provides context about the product-exploration-team plugin's
  agents and workflow.
---

# Product Exploration Workflow

This project has a virtual product exploration team available via the `product-exploration-team` plugin. The team researches real user pains on Reddit and frames commercially viable product concepts grounded in evidence.

## When to Suggest Using the Team

If the user describes a task related to product discovery, market research, pain validation, or finding what to build, suggest using the appropriate command. Common triggers:

- "What should I build?"
- "Is there a market for...?"
- "I want to explore [topic] as a product idea"
- "Find real user pains around..."
- "Validate this hypothesis..."
- "What are people complaining about in [domain]?"

## Available Commands

- `/product-exploration-team:explore <topic>` — Full pipeline at standard depth (5 subreddits, ~50 posts)
- `/product-exploration-team:deep-explore <topic>` — Full pipeline at deep depth (10 subreddits, 100+ posts)
- `/product-exploration-team:dry-run <topic>` — Preview the research plan without collecting data
- `/product-exploration-team:strategist <topic>` — Refine a topic into a research plan
- `/product-exploration-team:research <brief>` — Collect raw Reddit data
- `/product-exploration-team:analyze <context>` — Extract pain themes from collected data
- `/product-exploration-team:critique <context>` — Adversarial review of pain analysis
- `/product-exploration-team:synthesize <context>` — Generate product concepts from validated pains
- `/product-exploration-team:report <context>` — Assemble final structured report

## Pipeline Overview

The exploration team runs a 6-agent pipeline:

```
Strategist → Researcher → Pain Analyst → Critic → Synthesiser → Editor
```

1. **Strategist** — Refines the topic into a focused hypothesis, selects target subreddits, builds search queries
2. **Researcher** — Searches Reddit via WebSearch/WebFetch, collects raw posts and comments
3. **Pain Analyst** — Extracts recurring pain themes, scores severity and frequency, cites evidence
4. **Critic** — Challenges every pain with 3 structured tests, produces STRONG/WEAK/NEEDS-REFRAME verdicts
5. **Synthesiser** — Generates product concepts for validated pains, rejects generic framing
6. **Editor** — Assembles the final 10-section markdown report

## Key Design Principles

- **Evidence-grounded.** Every finding must cite Reddit sources with URLs. No hand-waving.
- **Self-critical.** The Critic agent structurally prevents rubber-stamping — it challenges every pain and cannot rate all as STRONG without re-examination.
- **Anti-generic.** The Synthesiser explicitly rejects "AI-powered X" and "Notion for Y" patterns. Concepts must be incomprehensible without the specific pain evidence.
- **Transparent.** Rejected pains (WEAK verdicts) appear in the final report with reasoning — nothing is silently dropped.

## Output

Reports are written to `reports/<topic-slug>-<date>.md` with 10 sections:
1. Executive Summary
2. Research Brief
3. Subreddits Searched
4. Raw Signal Highlights
5. Pain Analysis
6. Critic's Assessment
7. Product Concepts
8. Rejected Pains
9. Confidence Score
10. Appendix: Source URLs

## Cross-Team Integration

The output of this team can feed into `/dev-team:build` if the user approves a product concept. Use `/my-company:run` to orchestrate the full explore-to-build pipeline with approval gates.
