# Product Exploration Team

A virtual product exploration team that researches real user pains on Reddit and frames commercially viable product concepts grounded in evidence.

## Pipeline

```
Strategist → Researcher → Pain Analyst → Critic → Synthesiser → Editor
```

| Agent | Role | Model |
|-------|------|-------|
| Strategist | Refines hypothesis, selects subreddits, builds search queries | sonnet |
| Researcher | Collects raw Reddit posts/comments via Reddit MCP server | sonnet |
| Pain Analyst | Extracts and ranks pain themes with severity/frequency scores | sonnet |
| Critic | Challenges every pain with 3 structured tests, produces verdicts | opus |
| Synthesiser | Generates product concepts, rejects generic framing | opus |
| Editor | Assembles the final 10-section markdown report | sonnet |

## Commands

| Command | Description |
|---------|-------------|
| `/product-exploration-team:explore <topic>` | Full pipeline at standard depth (5 subreddits, ~50 posts) |
| `/product-exploration-team:deep-explore <topic>` | Full pipeline at deep depth (10 subreddits, 100+ posts) |
| `/product-exploration-team:dry-run <topic>` | Preview the research plan without collecting data |
| `/product-exploration-team:strategist <topic>` | Run only the Strategist agent |
| `/product-exploration-team:research <brief>` | Run only the Researcher agent |
| `/product-exploration-team:analyze <context>` | Run only the Pain Analyst agent |
| `/product-exploration-team:critique <context>` | Run only the Critic agent |
| `/product-exploration-team:synthesize <context>` | Run only the Synthesiser agent |
| `/product-exploration-team:report <context>` | Run only the Editor agent |

## Usage

```
/product-exploration-team:explore "remote work burnout"
```

This runs the full pipeline and produces a structured report at `reports/remote-work-burnout-YYYY-MM-DD.md`.

### Workflow

1. **Strategist** refines "remote work burnout" into a focused hypothesis, selects 5 subreddits, builds search queries
2. **Researcher** searches Reddit via MCP server (`search_reddit`, `get_post_comments`), collects ~50 posts with comments
3. **Pain Analyst** clusters the data into 5-7 ranked pain themes with evidence
4. **Critic** challenges each pain (already well-served? symptom or root cause? representative signal?) and produces STRONG/WEAK/NEEDS-REFRAME verdicts
5. **Synthesiser** generates product concepts for validated pains with anti-generic filter
6. **Editor** assembles the final report with 10 sections

### Report Output

Reports follow a fixed 10-section structure:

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

## Key Design Principles

- **Evidence-grounded** — Every finding cites Reddit sources with URLs
- **Self-critical** — The Critic cannot rubber-stamp all pains as STRONG without re-examination
- **Anti-generic** — The Synthesiser rejects "AI-powered X" and "Notion for Y" patterns
- **Transparent** — Rejected pains appear in the report with reasoning

## Reddit API Setup

The plugin includes a bundled MCP server for Reddit access. **Zero dependencies** — requires only Node.js 20+ (no `npm install` needed).

### Without credentials (works out of the box)

The server uses Reddit's public JSON API — no credentials needed. Rate limited to ~1 request/sec.

### With OAuth credentials (recommended)

For richer data and 60 req/min rate limits, set up a Reddit app:

1. Go to https://www.reddit.com/prefs/apps
2. Create a "script" type app
3. Set environment variables:

```bash
export REDDIT_CLIENT_ID="your-client-id"
export REDDIT_CLIENT_SECRET="your-client-secret"
```

The server auto-detects credentials and upgrades to OAuth. Falls back to public JSON if credentials are missing or invalid.

### MCP Tools

| Tool | Description |
|------|-------------|
| `search_reddit` | Search a subreddit for posts matching a query |
| `get_post_comments` | Fetch top comments for a post by ID |
| `reddit_status` | Check current access method and rate limits |

## Cross-Team Integration

The output of this team can feed into `dev-team:build` to build the selected product concept. Use `/my-company:run` to orchestrate the full explore-to-build pipeline with approval gates.

## Disclaimer

This team is part of a **technological experiment** demonstrating the potential of an agentic company — AI agents collaborating to explore product ideas. It is provided for research and educational purposes, "as is" and without warranty.

Reddit is a trademark of Reddit, Inc.; this project is not affiliated with, endorsed by, or sponsored by Reddit. The bundled MCP server accesses Reddit through your own connection and credentials. **You are responsible for complying with [Reddit's API Terms](https://www.redditinc.com/policies/data-api-terms), [Developer Terms](https://www.redditinc.com/policies/developer-terms), and User Agreement**, including any restrictions on commercial use, redistribution, and rate limits. Supply your own OAuth app credentials (see [Reddit API Setup](#reddit-api-setup)) and set a descriptive `REDDIT_USER_AGENT` that identifies your app. Research output is generated by AI from public posts and should be independently validated before any business decision.

## License

MIT
