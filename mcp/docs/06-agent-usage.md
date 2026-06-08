# 06 — Agent Usage

How an autonomous agent (Claude, Cursor, etc.) should use the Mistral MCP server: pick the right model, run the right tool, control cost, and cite its work.

---

## Core loop

1. **Choose** — default to `mistral-small-latest` for chat. For code, `codestral-latest` (FIM); for embeddings, `mistral-embed`; for OCR, `mistral-ocr-latest`. Use `mistral_models` to confirm ids when unsure.
2. **Call** — `mistral_chat` (text/reasoning/vision/tools), `mistral_fim` (code), `mistral_embeddings`, `mistral_ocr`, `mistral_moderations`, or `mistral_request` (anything else).
3. **Verify** — read `usage` from responses; re-list with `mistral_models` if you hit a `404`.
4. **Cite** — report the **model id** used and the **usage tokens** consumed.

---

## Decision flow

```mermaid
flowchart TD
    A[Task arrives] --> B{What kind of work?}
    B -- Text / reasoning / vision --> C[mistral_chat]
    B -- Code completion --> D[mistral_fim: codestral-latest]
    B -- Semantic search / RAG --> E[mistral_embeddings]
    B -- PDF / image to text --> F[mistral_ocr]
    B -- Safety screening --> G[mistral_moderations]
    B -- Files / agents / batch / FT --> H[mistral_request]
    C --> I{vision needed?}
    I -- Yes --> J[use pixtral-12b-2409 + image_url part]
    I -- No --> K[default model]
    J --> L[Read usage tokens]
    K --> L
    D --> L
    L --> M{error?}
    M -- "auth/401" --> N[fix MISTRAL_API_KEY]
    M -- "429" --> O[let server retries run / slow down]
    M -- No --> P[Cite model id + tokens]
```

---

## Calling each tool

### `mistral_chat` — the workhorse

Use `prompt` for quick one-shots, `messages` for full control (and required for vision):

```json
{
  "name": "mistral_chat",
  "arguments": {
    "prompt": "Explain MCP to a backend engineer in 3 bullets.",
    "max_tokens": 200,
    "temperature": 0.3
  }
}
```

- **Always set `max_tokens`** to bound output cost (default is `1024`).
- For **reasoning**, use `magistral-medium-latest`.
- For **vision**, use `pixtral-12b-2409` and pass an `image_url` content part inside a message.
- For **tool calling**, pass `tools` + `tool_choice`; for **structured output**, pass `response_format` (`json_object` or `json_schema`).

### `mistral_fim` — code completion

```json
{ "name": "mistral_fim", "arguments": { "prompt": "def add(a, b):\n    return ", "max_tokens": 32 } }
```

Pass `suffix` when you know the code that follows the cursor.

### `mistral_embeddings` — vectors for search/RAG

```json
{ "name": "mistral_embeddings", "arguments": { "input": ["chunk 1", "chunk 2"] } }
```

`mistral-embed` returns 1024-dim vectors. Use `codestral-embed` for code.

### `mistral_ocr` — document to Markdown

```json
{ "name": "mistral_ocr", "arguments": { "document_url": "https://example.com/doc.pdf" } }
```

Returns per-page Markdown. Raise `MISTRAL_TIMEOUT_MS` for large PDFs.

### `mistral_moderations` — safety screening

```json
{ "name": "mistral_moderations", "arguments": { "input": "<text to screen>" } }
```

Read `category_scores` to decide whether to block.

### `mistral_models` — discover

```json
{ "name": "mistral_models", "arguments": {} }
```

### `mistral_request` — anything else

```json
{ "name": "mistral_request", "arguments": { "method": "GET", "path": "/files" } }
```

---

## Choosing a model

| Priority | Strategy |
|----------|----------|
| Default chat | `mistral-small-latest` — cheap, capable |
| Quality chat | `mistral-medium-latest` / `mistral-large-latest` |
| Reasoning | `magistral-medium-latest` |
| Vision | `pixtral-12b-2409` |
| Code completion | `codestral-latest` (via `mistral_fim`) |
| Embeddings | `mistral-embed` (text), `codestral-embed` (code) |
| OCR | `mistral-ocr-latest` |
| Moderation | `mistral-moderation-latest` |

Discover live ids with `mistral_models` rather than hardcoding — the catalog evolves (65+ models).

---

## Cost discipline

- **Always set `max_tokens`** — it bounds the most variable cost (output).
- **Right-size the model** — use `mistral-small-latest` for routine work; escalate to medium/large only when quality demands it.
- **Batch embeddings** — pass an array to `mistral_embeddings` instead of one call per item.
- **Reuse OCR output** — OCR is billed per page; cache extracted Markdown.

---

## Citing work

When the agent reports an answer, it should cite:

- The **model id** used (e.g. `mistral-small-latest`).
- The **usage tokens** (`prompt_tokens`, `completion_tokens`, `total_tokens`) from the response.

Example citation: *"Generated with `mistral-small-latest` (53 total tokens)."*

This makes runs auditable and cost-attributable.

---

## Anti-patterns

| Don't | Do |
|-------|----|
| Hardcode a stale model id and hope | Confirm via `mistral_models` |
| Omit `max_tokens` | Always cap output |
| Use `mistral-large-latest` for trivial tasks | Default to `mistral-small-latest` |
| Send images to a non-vision model | Use `pixtral-12b-2409` |
| Print the API key | Never expose it; the server redacts, you should too |
| Forget to report which model ran | Cite model id + tokens |

See [Tools Reference](03-tools-reference.md) and [Error Handling](05-error-handling.md).

> Verification needed: confirm model availability with <https://docs.mistral.ai>.
