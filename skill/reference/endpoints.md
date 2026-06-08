# Reference — Endpoints (the 7 tools)

The Mistral MCP server exposes 7 tools, each mapping to a Mistral REST endpoint under `https://api.mistral.ai/v1`. For full schemas and example I/O, see the MCP [Tools Reference](../../mcp/docs/03-tools-reference.md).

---

| Tool | Args | Endpoint | Use |
|------|------|----------|-----|
| `mistral_chat` | `model?`, `messages` or `prompt`, `system?`, `temperature?`, `max_tokens?`, `top_p?`, `safe_prompt?`, `tools?`, `tool_choice?`, `response_format?` | `POST /chat/completions` | Generate text / reason / vision / tools (primary) |
| `mistral_models` | — | `GET /models` | List the catalog (65+ models) |
| `mistral_embeddings` | `input`, `model?` | `POST /embeddings` | Vectors for search / RAG |
| `mistral_fim` | `prompt`, `suffix?`, `model?`, `max_tokens?`, `temperature?` | `POST /fim/completions` | Codestral fill-in-the-middle |
| `mistral_ocr` | `document` or `document_url`/`image_url`, `model?` | `POST /ocr` | Per-page Markdown OCR |
| `mistral_moderations` | `input`, `model?` | `POST /moderations` | Content category scores |
| `mistral_request` | `method?`, `path`, `body?` | any endpoint | Generic escape hatch |

---

## `mistral_chat`

The workhorse. OpenAI-compatible. Pass `prompt` (quick) or `messages` (full control / vision), plus `max_tokens`. Supports `tools`/`tool_choice` and `response_format` (`json_object` / `json_schema`). Returns `id`, `model`, `choices[].message`, and `usage`.

## `mistral_models`

Discovery. Lists every model with capabilities and context length. Use it to confirm an exact id before calling another tool.

## `mistral_embeddings`

Embed one string or an array. `mistral-embed` → 1024-dim text vectors; `codestral-embed` → code. One `data[]` entry per input.

## `mistral_fim`

Codestral fill-in-the-middle. `prompt` = code before the cursor, `suffix` = code after. Requires a Codestral model (`codestral-latest`).

## `mistral_ocr`

Document/image → per-page Markdown. Provide exactly one of `document`, `document_url`, `image_url`. Returns `pages[].markdown` + `usage_info`.

## `mistral_moderations`

Classify one string or an array into safety categories. Returns per-input `categories` (booleans) + `category_scores`.

## `mistral_request` (generic)

Call any endpoint not covered above. Common uses:

- `GET /files` — list uploaded files.
- `POST /batch/jobs` — submit a batch job (~50% cheaper for bulk work).
- `GET /fine_tuning/jobs` — list fine-tuning jobs.
- `POST /agents` / `POST /conversations` — agents & conversations (beta).

```json
{ "name": "mistral_request", "arguments": { "method": "GET", "path": "/files" } }
```

---

## Pointer to API docs

For authoritative request/response shapes, parameters, and new endpoints, see the official API docs and the in-repo [API reference](../../api-docs/02-api-reference/16-all-endpoints.md).

> Verification needed: confirm endpoint paths and fields with <https://docs.mistral.ai>.
