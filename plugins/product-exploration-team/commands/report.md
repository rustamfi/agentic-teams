---
description: Run the Editor agent to assemble all exploration outputs into the final report.
argument-hint: "<topic or context>"
---

Use the `editor` agent to assemble all prior agent outputs (Strategist, Researcher, Pain Analyst, Critic, Synthesiser) into the final structured markdown report.

The Editor needs outputs from all five prior agents. If these exist from prior steps in this session, pass them along. Otherwise, tell the user to run the full pipeline (`/product-exploration-team:explore`) or the missing individual stages first.

Task: $ARGUMENTS
