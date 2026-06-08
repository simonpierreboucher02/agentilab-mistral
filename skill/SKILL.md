---
name: mistral
description: "Use the Mistral AI API for chat, vision (Pixtral), Codestral code completion (FIM), embeddings, OCR, and moderation via an OpenAI-compatible endpoint and the mistral-mcp server."
---

# Mistral Skill

A playbook for using Mistral AI well: pick the right model, run chat / vision / code-FIM / embeddings / OCR / moderation, control cost, and handle errors. Use imperative voice; follow these steps exactly.

---

## 1. Name

`mistral` — skill for the Mistral AI API and the `mistral-mcp` server (one key; chat, vision, code FIM, embeddings, OCR, moderation; OpenAI-compatible).

## 2. Purpose

Enable an agent to reach the **full Mistral stack** through **one API key** and an **OpenAI-compatible interface**: generate and reason (Mistral Large/Medium/Small, Magistral), see images (Pixtral), complete code (Codestral FIM), embed text, OCR documents, and moderate content.

## 3. When to use Mistral

Use Mistral when you need:

- **Strong open-weight-family models** with an OpenAI-compatible chat API.
- **Best-in-class code completion** via Codestral fill-in-the-middle.
- **Vision** with Pixtral, **OCR** of PDFs/images, **embeddings** for RAG, and **moderation** — all under one key.
- **EU-based** model provider for data-locality preferences.

## 4. When NOT to use Mistral

Use a different provider when:

- You need a capability Mistral doesn't offer (e.g. image generation, audio).
- A contractual / data-residency requirement mandates another vendor.

## 5. Install (curl, no git clone)

The `mistral-mcp` server is a standalone Node.js package (Node ≥ 18, stdio).

```bash
# Prebuilt single-file bundle (recommended)
curl -fsSL https://www.agentilab.ai/prebuilt/mistral.mjs -o mistral-mcp.mjs
MISTRAL_API_KEY=your-mistral-api-key node mistral-mcp.mjs

# Or one-command installer
curl -fsSL https://www.agentilab.ai/fetch/mistral/install.sh | bash
```

MCP client config:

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

## 6. Environment

| Variable | Required | Purpose |
|----------|----------|---------|
| `MISTRAL_API_KEY` | **Yes** | Key from <https://console.mistral.ai> |
| `MISTRAL_API_BASE_URL` | No | Base URL override (default `https://api.mistral.ai/v1`) |
| `MISTRAL_TIMEOUT_MS` | No | Per-request timeout (default `60000`) |
| `MISTRAL_MAX_RETRIES` | No | Retries on `429`/`5xx`/timeout/network (default `3`) |

Never put the real key in tracked files; use `your-mistral-api-key`.

## 7. Operations (7 tools)

| Tool | Use it to |
|------|-----------|
| `mistral_chat` | Generate text / reason / vision / tool calls (primary tool) |
| `mistral_models` | List the model catalog (65+) |
| `mistral_embeddings` | Embed text for search / RAG |
| `mistral_fim` | Codestral fill-in-the-middle code completion |
| `mistral_ocr` | Extract per-page Markdown from PDFs/images |
| `mistral_moderations` | Score content against safety categories |
| `mistral_request` | Call any other endpoint (`/files`, `/agents`, `/batch/jobs`, `/fine_tuning/jobs`) |

## 8. Model selection

- **Default chat:** `mistral-small-latest` (cheap, capable).
- **Quality:** `mistral-medium-latest` / `mistral-large-latest`.
- **Reasoning:** `magistral-medium-latest`.
- **Vision:** `pixtral-12b-2409`.
- **Code FIM:** `codestral-latest`.
- **Embeddings:** `mistral-embed` (text, 1024-dim) / `codestral-embed` (code).
- **OCR:** `mistral-ocr-latest`. **Moderation:** `mistral-moderation-latest`.
- **Discover** with `mistral_models`; don't hardcode stale ids.

## 9. Chat workflow

- Use `prompt` (+ optional `system`) for quick one-shots; `messages` for full control and vision.
- **Always set `max_tokens`** to cap output cost (default is `1024`).
- For structured output, pass `response_format` (`json_object` or `json_schema`).
- For tools, pass `tools` + `tool_choice`.
- Read `model` and `usage` from the response.

## 10. Cost control (CRITICAL)

- **Default to `mistral-small-latest`**; escalate to medium/large only when needed.
- **Always set `max_tokens`.**
- **Batch embeddings** — one call with an array, not N calls.
- **Cache** OCR Markdown and embeddings; don't recompute.
- For high-volume offline work, use the **Batch API** via `mistral_request` (`/batch/jobs`) — ~50% cheaper.

## 11. Reliability

- Let the server **retry** `429`/`5xx`/timeout/network with backoff.
- Raise `MISTRAL_TIMEOUT_MS` for large outputs and multi-page OCR.
- Verify ids with `mistral_models` on `404`.

## 12. Error handling

| Code / case | Reaction |
|-------------|----------|
| `401` | Fix `MISTRAL_API_KEY`; do not retry blindly |
| `404` | Verify model id via `mistral_models`; use a Codestral model for FIM |
| `422` / `400` | Fix arguments (missing `prompt`/`messages`, bad OCR input) |
| `429` rate limit | Back off; let server retries run |
| `timeout` | Raise `MISTRAL_TIMEOUT_MS`; retry once |

## 13. Security

- **Never expose the API key** in output, logs, or files. The server redacts it; you must too.
- Use a per-app key; keep secret-bearing config out of version control.

## 14. Agent checklist

- [ ] Chose a model by task (small default, escalate deliberately).
- [ ] Confirmed id via `mistral_models` when unsure.
- [ ] Set `max_tokens`.
- [ ] Used the right tool (chat / fim / embeddings / ocr / moderations).
- [ ] Handled `401`/`404`/`422`/`429`.
- [ ] Did not expose the key.
- [ ] Cited model id + usage tokens.

## 15. Example workflows

- **Simple chat:** [recipes/simple-chat.md](recipes/simple-chat.md)
- **Vision understanding:** [recipes/vision-understanding.md](recipes/vision-understanding.md)
- **Embeddings & RAG:** [recipes/embeddings-and-rag.md](recipes/embeddings-and-rag.md)
- **OCR a document:** [recipes/ocr-a-document.md](recipes/ocr-a-document.md)

## 16. Common mistakes

| Mistake | Fix |
|---------|-----|
| Wrong/stale model id | Discover via `mistral_models` |
| Using a chat model for FIM | Use `codestral-latest` with `mistral_fim` |
| Sending images to a text model | Use `pixtral-12b-2409` |
| No `max_tokens` | Always cap output |
| One embedding call per item | Batch into one array |
| Exposing the key | Never print it |

## 17. Maintenance

- The catalog changes; re-discover models rather than hardcoding ids.
- Rotate the key if it may have leaked.
- Re-read [reference/best-practices.md](reference/best-practices.md) when behavior drifts.

> Verification needed: confirm current model ids and pricing with <https://docs.mistral.ai>.
