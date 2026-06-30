---
description: >
  Run only the Strategist agent to preview the research plan without collecting data.
  Useful for validating the research direction before committing to a full exploration.
argument-hint: "<topic or hypothesis>"
---

Run only the Strategist agent to produce a research plan. No data collection, no analysis, no report.

1. Spawn `strategist` agent (model: `sonnet`) with the topic and standard depth configuration:
   - Depth: **standard**
   - Target subreddits: 5
   - Target posts: 50

2. Present the full research brief to the user:
   - Refined hypothesis
   - Assumptions
   - Target subreddits with justifications
   - Search queries with rationale

3. Ask the user:
   > This is the research plan. You can:
   > - Run `/product-exploration-team:explore <topic>` to execute it at standard depth
   > - Run `/product-exploration-team:deep-explore <topic>` for deep depth (10 subreddits, 100+ posts)
   > - Adjust the topic and run `/product-exploration-team:dry-run` again

Task: $ARGUMENTS
