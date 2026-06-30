#!/usr/bin/env node

/**
 * Reddit MCP Server — zero dependencies
 *
 * Implements MCP protocol over stdio using only Node.js built-ins.
 * No npm install required — runs with just `node server.js`.
 *
 * Provides Reddit search and comment retrieval tools.
 * Supports two access tiers:
 *   1. OAuth API (oauth.reddit.com) — richer data, 60 req/min, requires credentials
 *   2. Public JSON (www.reddit.com *.json) — no auth, ~1 req/sec, always available
 *
 * Environment variables:
 *   REDDIT_CLIENT_ID     — Reddit OAuth app client ID (optional)
 *   REDDIT_CLIENT_SECRET — Reddit OAuth app client secret (optional)
 *   REDDIT_USER_AGENT    — Custom User-Agent (optional)
 */

import { createInterface } from "node:readline";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const OAUTH_BASE = "https://oauth.reddit.com";
const PUBLIC_BASE = "https://www.reddit.com";
const TOKEN_URL = "https://www.reddit.com/api/v1/access_token";
const USER_AGENT =
  process.env.REDDIT_USER_AGENT ?? "ProductExplorer/1.0 (research tool)";

const RETRY_BASE_DELAY_MS = 2000;
const MAX_RETRIES = 3;
const COMMENT_BODY_MAX_CHARS = 1000;
const POST_BODY_MAX_CHARS = 2000;

// ---------------------------------------------------------------------------
// MCP Protocol (minimal stdio implementation)
// ---------------------------------------------------------------------------

const TOOLS = [
  {
    name: "search_reddit",
    description:
      "Search a subreddit for posts matching a query. Returns posts with titles, bodies, scores, comment counts, and URLs.",
    inputSchema: {
      type: "object",
      properties: {
        subreddit: {
          type: "string",
          description: "Subreddit name without the r/ prefix (e.g. 'sysadmin', 'Entrepreneur')",
        },
        query: {
          type: "string",
          description: "Search query — use pain-oriented phrases like 'frustrated with', 'hate that', 'wish there was'",
        },
        sort: {
          type: "string",
          enum: ["relevance", "hot", "top", "new"],
          default: "relevance",
          description: "Sort order for results",
        },
        timeRange: {
          type: "string",
          enum: ["day", "week", "month", "year", "all"],
          default: "year",
          description: "Time range to search within",
        },
        limit: {
          type: "number",
          minimum: 1,
          maximum: 100,
          default: 25,
          description: "Maximum number of posts to return (max 100)",
        },
      },
      required: ["subreddit", "query"],
    },
  },
  {
    name: "get_post_comments",
    description:
      "Fetch top comments for a Reddit post by its ID. Returns comment text, scores, and author info. Use on high-engagement posts from search_reddit.",
    inputSchema: {
      type: "object",
      properties: {
        postId: {
          type: "string",
          description: "Reddit post ID (the 'id' field from search_reddit results)",
        },
        limit: {
          type: "number",
          minimum: 1,
          maximum: 100,
          default: 10,
          description: "Maximum number of comments to return",
        },
      },
      required: ["postId"],
    },
  },
  {
    name: "reddit_status",
    description:
      "Check the current Reddit API access method (OAuth or public JSON) and connection status.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
];

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

function handleInitialize(id) {
  send({
    jsonrpc: "2.0",
    id,
    result: {
      protocolVersion: "2024-11-05",
      capabilities: { tools: {} },
      serverInfo: { name: "reddit", version: "1.0.0" },
    },
  });
}

function handleToolsList(id) {
  send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
}

async function handleToolsCall(id, params) {
  const { name, arguments: args } = params;
  try {
    let result;
    switch (name) {
      case "search_reddit":
        result = await toolSearchReddit(args);
        break;
      case "get_post_comments":
        result = await toolGetPostComments(args);
        break;
      case "reddit_status":
        result = await toolRedditStatus();
        break;
      default:
        send({
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Unknown tool: ${name}` },
        });
        return;
    }
    send({ jsonrpc: "2.0", id, result });
  } catch (err) {
    send({
      jsonrpc: "2.0",
      id,
      result: {
        content: [{ type: "text", text: `Error: ${err.message}` }],
        isError: true,
      },
    });
  }
}

async function handleMessage(line) {
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    return;
  }

  const { id, method, params } = msg;

  // Notifications (no id) — acknowledge silently
  if (id === undefined || id === null) return;

  switch (method) {
    case "initialize":
      handleInitialize(id);
      break;
    case "notifications/initialized":
      // Client acknowledgement, no response needed
      break;
    case "tools/list":
      handleToolsList(id);
      break;
    case "tools/call":
      await handleToolsCall(id, params);
      break;
    case "ping":
      send({ jsonrpc: "2.0", id, result: {} });
      break;
    default:
      send({
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
      });
  }
}

// ---------------------------------------------------------------------------
// Tool implementations
// ---------------------------------------------------------------------------

async function toolSearchReddit(args) {
  const subreddit = args.subreddit;
  const query = args.query;
  const sort = args.sort || "relevance";
  const timeRange = args.timeRange || "year";
  const limit = Math.min(args.limit || 25, 100);

  const posts = await reddit.search({ subreddit, query, sort, timeRange, limit });

  const result = {
    subreddit,
    query,
    postsFound: posts.length,
    accessMethod: reddit.getAccessMethod(),
    posts: posts.map((p) => ({
      id: p.id,
      subreddit: p.subreddit,
      title: p.title,
      body: p.body,
      url: p.url,
      score: p.score,
      numComments: p.numComments,
      date: new Date(p.createdUtc * 1000).toISOString().slice(0, 10),
      author: p.author,
    })),
  };

  return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
}

async function toolGetPostComments(args) {
  const postId = args.postId;
  const limit = Math.min(args.limit || 10, 100);

  const comments = await reddit.getComments(postId, limit);

  const result = {
    postId,
    commentsFound: comments.length,
    accessMethod: reddit.getAccessMethod(),
    comments: comments.map((c) => ({
      id: c.id,
      body: c.body,
      score: c.score,
      author: c.author,
      isOp: c.isOp,
      depth: c.depth,
    })),
  };

  return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
}

async function toolRedditStatus() {
  const status = {
    accessMethod: reddit.getAccessMethod(),
    hasOAuthCredentials: credentials !== null,
    rateLimits:
      reddit.getAccessMethod() === "oauth"
        ? "60 requests/min (burst of 10)"
        : "1 request/sec (no burst)",
  };

  return { content: [{ type: "text", text: JSON.stringify(status, null, 2) }] };
}

// ---------------------------------------------------------------------------
// Rate Limiter (token bucket)
// ---------------------------------------------------------------------------

class RateLimiter {
  constructor(maxTokens, refillRate) {
    this.maxTokens = maxTokens;
    this.refillRate = refillRate;
    this.tokens = maxTokens;
    this.lastRefill = Date.now();
  }

  async acquire() {
    this.refill();
    if (this.tokens < 1) {
      const deficit = 1 - this.tokens;
      const waitMs = (deficit / this.refillRate) * 1000;
      await sleep(waitMs);
      this.refill();
    }
    this.tokens -= 1;
  }

  refill() {
    const now = Date.now();
    const elapsedSeconds = (now - this.lastRefill) / 1000;
    this.tokens = Math.min(
      this.maxTokens,
      this.tokens + elapsedSeconds * this.refillRate
    );
    this.lastRefill = now;
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---------------------------------------------------------------------------
// Reddit Client
// ---------------------------------------------------------------------------

class RedditClient {
  constructor(credentials) {
    this.credentials = credentials;
    this.accessToken = null;
    this.tokenExpiresAt = 0;
    this.degradedToPublic = credentials === null;
    this.oauthLimiter = new RateLimiter(10, 1.0);
    this.publicLimiter = new RateLimiter(1, 1.0);
  }

  async search(options) {
    const safeSubreddit = sanitiseSubredditName(options.subreddit);
    const params = new URLSearchParams({
      q: options.query,
      sort: options.sort || "relevance",
      t: options.timeRange || "year",
      limit: String(Math.min(options.limit || 25, 100)),
      type: "link",
      restrict_sr: "true",
    });

    const path = `/r/${safeSubreddit}/search?${params.toString()}`;
    const data = await this.fetchWithFailover(path);

    if (!data?.data?.children || !Array.isArray(data.data.children)) {
      return [];
    }

    return data.data.children
      .filter((child) => child?.kind === "t3" && child?.data)
      .map((child) => normalisePost(child.data));
  }

  async getComments(postId, limit = 10) {
    const params = new URLSearchParams({
      limit: String(Math.min(limit, 100)),
      depth: "2",
      sort: "top",
    });

    const path = `/r/all/comments/${postId}?${params.toString()}`;
    const response = await this.fetchWithFailover(path);

    if (!Array.isArray(response) || response.length < 2) {
      return [];
    }

    const commentListing = response[1];
    if (!commentListing?.data?.children) {
      return [];
    }

    const comments = [];
    flattenComments(commentListing, comments, "", 0);
    return comments.slice(0, limit);
  }

  getAccessMethod() {
    return this.degradedToPublic ? "public-json" : "oauth";
  }

  async ensureAccessToken() {
    if (this.accessToken && Date.now() < this.tokenExpiresAt - 60_000) {
      return this.accessToken;
    }
    return this.refreshToken();
  }

  async refreshToken() {
    if (!this.credentials) {
      throw new Error("Cannot refresh OAuth token: no credentials");
    }

    const body = new URLSearchParams({ grant_type: "client_credentials" });
    const basicAuth = Buffer.from(
      `${this.credentials.clientId}:${this.credentials.clientSecret}`
    ).toString("base64");

    const response = await fetch(TOKEN_URL, {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": USER_AGENT,
      },
      body: body.toString(),
    });

    if (!response.ok) {
      throw new Error(
        `Reddit OAuth token request failed: ${response.status} ${response.statusText}`
      );
    }

    const tokenData = await response.json();
    this.accessToken = tokenData.access_token;
    this.tokenExpiresAt = Date.now() + tokenData.expires_in * 1000;
    return this.accessToken;
  }

  async fetchWithFailover(path) {
    if (!this.degradedToPublic) {
      try {
        return await this.fetchOAuth(path);
      } catch (err) {
        if (err.statusCode === 403) {
          this.degradedToPublic = true;
        } else {
          throw err;
        }
      }
    }
    return this.fetchPublicJson(path);
  }

  async fetchOAuth(path) {
    await this.oauthLimiter.acquire();
    const token = await this.ensureAccessToken();
    return this.fetchWithRetry(`${OAUTH_BASE}${path}`, {
      Authorization: `Bearer ${token}`,
      "User-Agent": USER_AGENT,
    });
  }

  async fetchPublicJson(path) {
    await this.publicLimiter.acquire();
    const [pathname, queryString] = path.split("?");
    const jsonPath = `${pathname}.json${queryString ? "?" + queryString : ""}`;
    return this.fetchWithRetry(`${PUBLIC_BASE}${jsonPath}`, {
      "User-Agent": USER_AGENT,
    });
  }

  async fetchWithRetry(url, headers, attempt = 0) {
    const response = await fetch(url, { headers });

    if (response.ok) {
      return response.json();
    }

    const status = response.status;

    if (status === 401 || status === 403) {
      const err = new Error(`Reddit API returned ${status} for ${url}`);
      err.statusCode = status;
      throw err;
    }

    if (
      (status === 429 || status === 500 || status === 503) &&
      attempt < MAX_RETRIES
    ) {
      const retryAfterHeader = response.headers.get("Retry-After");
      const retryAfterMs = retryAfterHeader
        ? Math.max(parseInt(retryAfterHeader, 10) * 1000, RETRY_BASE_DELAY_MS)
        : RETRY_BASE_DELAY_MS * Math.pow(2, attempt);
      const delayMs = Number.isNaN(retryAfterMs)
        ? RETRY_BASE_DELAY_MS * Math.pow(2, attempt)
        : retryAfterMs;
      await sleep(delayMs);
      return this.fetchWithRetry(url, headers, attempt + 1);
    }

    let errorBody = "";
    try {
      errorBody = await response.text();
    } catch {
      // ignore
    }

    throw new Error(
      `Reddit API error ${status} for ${url}${errorBody ? `: ${errorBody.slice(0, 200)}` : ""}`
    );
  }
}

// ---------------------------------------------------------------------------
// Normalisation helpers
// ---------------------------------------------------------------------------

function normalisePost(data) {
  return {
    id: data.id ?? "",
    subreddit: data.subreddit ?? "",
    title: data.title ?? "(no title)",
    body: (data.selftext ?? "").slice(0, POST_BODY_MAX_CHARS),
    url: `https://www.reddit.com${data.permalink ?? ""}`,
    score: data.score ?? 0,
    numComments: data.num_comments ?? 0,
    createdUtc: data.created_utc ?? 0,
    author: data.author ?? "[deleted]",
  };
}

function flattenComments(listing, out, opAuthor, currentDepth) {
  if (!listing?.data?.children) return;
  for (const child of listing.data.children) {
    if (child.kind !== "t1") continue;
    const body = child.data.body;
    if (!body || body === "[deleted]" || body === "[removed]") continue;

    out.push({
      id: child.data.id ?? "",
      body: body.slice(0, COMMENT_BODY_MAX_CHARS),
      score: child.data.score ?? 0,
      author: child.data.author ?? "[deleted]",
      isOp: opAuthor !== "" && (child.data.author ?? "") === opAuthor,
      depth: currentDepth,
    });

    if (
      currentDepth < 1 &&
      child.data.replies &&
      typeof child.data.replies !== "string" &&
      child.data.replies.data
    ) {
      flattenComments(child.data.replies, out, opAuthor, currentDepth + 1);
    }
  }
}

function sanitiseSubredditName(name) {
  const SUBREDDIT_RE = /^[A-Za-z0-9_]{1,50}$/;
  if (!SUBREDDIT_RE.test(name)) {
    throw new Error(
      `Invalid subreddit name "${name.slice(0, 100)}" — must match [A-Za-z0-9_] (1-50 chars).`
    );
  }
  return name;
}

// ---------------------------------------------------------------------------
// Init and start
// ---------------------------------------------------------------------------

const credentials =
  process.env.REDDIT_CLIENT_ID && process.env.REDDIT_CLIENT_SECRET
    ? {
        clientId: process.env.REDDIT_CLIENT_ID,
        clientSecret: process.env.REDDIT_CLIENT_SECRET,
      }
    : null;

const reddit = new RedditClient(credentials);

// Track in-flight async tool calls so we don't exit mid-request
let pending = 0;
let stdinClosed = false;

function maybeExit() {
  if (stdinClosed && pending === 0) process.exit(0);
}

const rl = createInterface({ input: process.stdin, terminal: false });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  // Check if this might be an async tool call — track it
  pending++;
  Promise.resolve(handleMessage(trimmed)).finally(() => {
    pending--;
    maybeExit();
  });
});
rl.on("close", () => {
  stdinClosed = true;
  maybeExit();
});
