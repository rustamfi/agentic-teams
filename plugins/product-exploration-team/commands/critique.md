---
description: Run the Critic agent to challenge pain analysis with adversarial review.
argument-hint: "<topic or context>"
---

Use the `critic` agent to adversarially review the Pain Analyst's findings. The Critic applies three structured challenges to each pain theme and produces STRONG/WEAK/NEEDS-REFRAME verdicts.

The Critic needs both the Pain Analyst's output and the raw Reddit data as input. If these exist from prior steps in this session, pass them along. Otherwise, tell the user to run the earlier pipeline stages first.

Task: $ARGUMENTS
