---
description: Run the Researcher agent to collect raw Reddit data using a research brief.
argument-hint: "<research brief or topic>"
---

Use the `researcher` agent to search Reddit and collect raw post/comment data based on the provided research brief or topic.

If a research brief from the Strategist already exists (e.g., from a prior `/product-exploration-team:strategist` or `/product-exploration-team:dry-run` run), use it. Otherwise, tell the user to run the Strategist first or provide the brief as input.

Task: $ARGUMENTS
