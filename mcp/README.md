---
title: Mistral AI MCP Server
featured: true
---

# Mistral AI MCP Server

> **One key. One protocol. The full Mistral stack.**
> The Mistral MCP server lets any MCP-capable agent (Claude Desktop, Claude Code, Cursor, and other clients) call **Mistral AI** — chat, vision (Pixtral), Codestral code completion (FIM), embeddings, OCR, and moderation — through a single OpenAI-compatible interface, with typed errors, automatic retries, and strict key redaction.

This server speaks the **Model Context Protocol (MCP)** over **stdio**. It is a standalone **Node.js** package (`mistral-mcp`, Node ≥ 18, built on `@modelcontextprotocol/sdk` + `zod`) that wraps the Mistral REST API (`https://api.mistral.ai/v1`) and exposes **7 tools** an agent can call directly.

---

## What it does

Mistral's API is **OpenAI-compatible** for chat and exposes dedicated endpoints for code completion, embeddings, OCR, and moderation. Instead of wiring up an HTTP client, auth, retries, and redaction yourself, the MCP server brings the whole surface *inside your agent*:

- **Chat & reason** — `mistral-large-latest`, `mistral-medium-latest`, `mistral-small-latest`, `magistral-medium-latest` (reasoning), and more via an OpenAI-style Chat Completions call, with tool calling and JSON / `json_schema` structured output.
- **See images** — vision with **Pixtral** (`pixtral-12b-2409`) by passing `image_url` content parts.
- **Complete code** — Codestral **fill-in-the-middle** (`mistral_fim`) for IDE-style completions.
- **Embed text** — `mistral-embed` (1024-dim) or `codestral-embed` for code.
- **OCR documents** — extract per-page Markdown from PDFs and images with `mistral-ocr-latest`.
- **Moderate content** — category scores via `mistral-moderation-latest`.
- **Discover models** — list the full catalog (65+ models).
- **Reach anything** — a generic passthrough to *any* Mistral endpoint (`/files`, `/agents`, `/batch/jobs`, `/fine_tuning/jobs`, …).

### Key feature

> **The full Mistral stack — chat, vision, code FIM, embeddings, OCR, moderation — behind ONE OpenAI-compatible key, with typed errors and key redaction.**

---

## MCP vs. Skill

This package ships in two complementary forms. Use both together.

| Aspect | **MCP Server** (this doc) | **Agent Skill** |
|--------|---------------------------|-----------------|
| What it is | A running process exposing 7 callable tools over stdio | A markdown knowledge file teaching an agent *how* to use Mistral well |
| Provides | Live API access (chat, models, embeddings, FIM, OCR, moderation, generic) | Workflows, model-selection strategy, cost guidance, error recipes |
| Runtime | Node.js process launched by the MCP client | No process — read by the agent as guidance |
| When | You need the agent to actually call Mistral | You want the agent to reason about *which* model, *how*, *what to do on error* |
| Location | `content/mistral/mcp/` | `content/mistral/skill/` |

The MCP server is the **hands**; the skill is the **playbook**.

---

## The 7 tools

| # | Tool | Arguments | Mapped endpoint | Purpose |
|---|------|-----------|-----------------|---------|
| 1 | `mistral_chat` | `model?`, `messages` or `prompt`, `system?`, `temperature?`, `max_tokens?`, `top_p?`, `safe_prompt?`, `tools?`, `tool_choice?`, `response_format?` | `POST /chat/completions` | OpenAI-compatible chat / reasoning / vision |
| 2 | `mistral_models` | *(none)* | `GET /models` | Full model catalog |
| 3 | `mistral_embeddings` | `input`, `model?` | `POST /embeddings` | Vector embeddings (one per input) |
| 4 | `mistral_fim` | `prompt`, `suffix?`, `model?`, `max_tokens?`, `temperature?` | `POST /fim/completions` | Codestral fill-in-the-middle code completion |
| 5 | `mistral_ocr` | `document` or `document_url`/`image_url`, `model?` | `POST /ocr` | Per-page Markdown OCR of PDFs/images |
| 6 | `mistral_moderations` | `input`, `model?` | `POST /moderations` | Per-input content category scores |
| 7 | `mistral_request` | `method?`, `path`, `body?` | *any endpoint* | Generic escape hatch (`/files`, `/agents`, `/batch/jobs`, …) |

See [Tools Reference](docs/03-tools-reference.md) for full schemas, output shapes, and example I/O.

---

## Install

Install directly from AgentiLab. **No `git clone` required.**

### Option A — Prebuilt single-file bundle (Node only, recommended)

The fastest path. Downloads one self-contained ES module that needs only Node.js 18+.

```bash
curl -fsSL https://www.agentilab.ai/prebuilt/mistral.mjs -o mistral-mcp.mjs
# Run with:
MISTRAL_API_KEY=your-mistral-api-key node mistral-mcp.mjs
```

### Option B — One-command installer

```bash
curl -fsSL https://www.agentilab.ai/fetch/mistral/install.sh | bash
```

The installer fetches the package, installs dependencies if needed, and prints the path to run. Full walkthrough in [Installation](docs/01-installation.md).

---

## Environment variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `MISTRAL_API_KEY` | **Yes** | — | Your Mistral key. Get one at <https://console.mistral.ai> |
| `MISTRAL_API_BASE_URL` | No | `https://api.mistral.ai/v1` | API base URL (proxy / gateway override) |
| `MISTRAL_TIMEOUT_MS` | No | `60000` | Per-request timeout in milliseconds |
| `MISTRAL_MAX_RETRIES` | No | `3` | Retry attempts for `429`/`5xx`/timeout/network |
| `LOG_LEVEL` | No | `info` | Logging verbosity (`debug`, `info`, `warn`, `error`) |

> Never hardcode your key in source or config that lands in version control. Use the placeholder `your-mistral-api-key` and inject the real value via your client's secret store. See [Security](docs/04-security.md).

---

## Claude Desktop config

Add this to your `claude_desktop_config.json` (macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "mistral": {
      "command": "node",
      "args": ["/absolute/path/to/mistral-mcp.mjs"],
      "env": { "MISTRAL_API_KEY": "your-mistral-api-key" }
    }
  }
}
```

A ready-to-edit copy lives at [`examples/claude-desktop-config.json`](examples/claude-desktop-config.json).

---

## Example tool calls

### Chat (default model `mistral-small-latest`)

```json
{
  "name": "mistral_chat",
  "arguments": {
    "prompt": "Summarize the Model Context Protocol in one sentence.",
    "max_tokens": 120
  }
}
```

**Output (shape):**

```json
{
  "id": "cmpl-abc123",
  "model": "mistral-small-latest",
  "choices": [
    {
      "index": 0,
      "message": { "role": "assistant", "content": "The Model Context Protocol is an open standard that lets AI applications connect to external tools and data sources through a uniform interface." },
      "finish_reason": "stop"
    }
  ],
  "usage": { "prompt_tokens": 16, "completion_tokens": 26, "total_tokens": 42 }
}
```

### Fill-in-the-middle (Codestral)

```json
{
  "name": "mistral_fim",
  "arguments": {
    "prompt": "def fib(n):\n    if n < 2:\n        return n\n    ",
    "suffix": "\n\nprint(fib(10))",
    "max_tokens": 64
  }
}
```

See the [examples folder](examples/) for chat, code FIM, embeddings, and OCR walkthroughs.

---

## Default models & model ids

- The default chat model is **`mistral-small-latest`**. Override per call with the `model` argument.
- FIM defaults to **`codestral-latest`**; embeddings default to **`mistral-embed`** (use `codestral-embed` for code); OCR defaults to **`mistral-ocr-latest`**; moderation defaults to **`mistral-moderation-latest`**.
- Use `mistral_models` to fetch the **live catalog** (65+ models) rather than hardcoding ids — the catalog evolves.

---

## Security — key redaction

The server treats your `MISTRAL_API_KEY` as a secret:

- It **redacts** the key from logs and error messages, so it never leaks into transcripts.
- The key is read only from the `MISTRAL_API_KEY` environment variable — never accepted as a tool argument.
- **All** tool output passes through redaction, so even a generic `mistral_request` response cannot echo the key.

Details in [Security](docs/04-security.md).

---

## Troubleshooting (quick)

| Symptom | Likely cause | Fix |
|---------|-------------|-----|
| `401` unauthorized | Missing/invalid `MISTRAL_API_KEY` | Set a valid key from <https://console.mistral.ai> |
| `404` model not found | Wrong/stale model id | Verify with `mistral_models` |
| `422` validation | Bad arguments | Check the schema in [Tools Reference](docs/03-tools-reference.md) |
| `429` rate limited | Too many requests | Server retries with backoff; slow down |
| Timeout | Slow/large completion or OCR | Raise `MISTRAL_TIMEOUT_MS` |

Full guide: [Troubleshooting](docs/08-troubleshooting.md).

---

## Documentation map

- [01 — Installation](docs/01-installation.md)
- [02 — Configuration](docs/02-configuration.md)
- [03 — Tools Reference](docs/03-tools-reference.md) *(featured)*
- [04 — Security](docs/04-security.md)
- [05 — Error Handling](docs/05-error-handling.md)
- [06 — Agent Usage](docs/06-agent-usage.md)
- [07 — Production Deployment](docs/07-production-deployment.md)
- [08 — Troubleshooting](docs/08-troubleshooting.md)
- Examples: [chat](examples/chat-example.md) · [code FIM](examples/code-fim-example.md) · [embeddings](examples/embeddings-example.md) · [OCR](examples/ocr-example.md)

> Verification needed: confirm current model ids, pricing, and endpoint fields with <https://docs.mistral.ai>.
