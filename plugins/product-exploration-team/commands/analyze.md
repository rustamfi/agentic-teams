---
description: Run the Pain Analyst agent to extract pain themes from collected Reddit data.
argument-hint: "<topic or context>"
---

Use the `pain-analyst` agent to read collected Reddit data and extract recurring user pains into distinct, ranked themes with severity and frequency scores.

The Pain Analyst needs the Researcher's data dump as input. If Reddit data has already been collected in this session, pass it along. Otherwise, tell the user to run the Researcher first.

Task: $ARGUMENTS
