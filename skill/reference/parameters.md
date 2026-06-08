# Reference — Parameters

Parameters for the Mistral MCP tools, with recommended defaults. For full schemas and example I/O, see the MCP [Tools Reference](../../mcp/docs/03-tools-reference.md).

---

## `mistral_chat`

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | No | Default `mistral-small-latest` |
| `messages` | array | One of these | OpenAI chat messages; `content` may be a string or an array of `text`/`image_url` parts (vision) |
| `prompt` | string | One of these | Single user message (quick path) |
| `system` | string | No | System instruction |
| `max_tokens` | number | No (set it!) | Output cap. Default `1024`. Always set. |
| `temperature` | number | No | Sampling; lower = more deterministic |
| `top_p` | number | No | Nucleus sampling |
| `safe_prompt` | boolean | No | Prepend Mistral's safety system prompt |
| `tools` | array | No | OpenAI-style function definitions |
| `tool_choice` | string \| object | No | `auto` / `none` / `any` / specific tool |
| `response_format` | object | No | `{ "type": "json_object" }` or `{ "type": "json_schema", "json_schema": {...} }` |

Provide **either** `messages` **or** `prompt`. Vision requires `messages` with `image_url` parts and a vision model (`pixtral-12b-2409`).

---

## `mistral_fim`

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `prompt` | string | **Yes** | Code before the cursor |
| `suffix` | string | No | Code after the cursor |
| `model` | string | No | Default `codestral-latest` (must be a Codestral model) |
| `max_tokens` | number | No | Output cap. Default `256` |
| `temperature` | number | No | Low (`0.1`–`0.2`) for deterministic code |

---

## `mistral_embeddings`

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `input` | string \| string[] | **Yes** | One string or an array (batch in one call) |
| `model` | string | No | Default `mistral-embed` (1024-dim); `codestral-embed` for code |

---

## `mistral_ocr`

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `document` | object | One of these | Full Mistral document object |
| `document_url` | string | One of these | PDF/doc URL (shorthand) |
| `image_url` | string | One of these | Image URL (shorthand) |
| `model` | string | No | Default `mistral-ocr-latest` |

Provide exactly one of `document`, `document_url`, `image_url`.

---

## `mistral_moderations`

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `input` | string \| string[] | **Yes** | One string or an array |
| `model` | string | No | Default `mistral-moderation-latest` |

---

## `mistral_request`

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `method` | string | No | `GET` or `POST`. Default `GET` |
| `path` | string | **Yes** | Endpoint path, e.g. `/files`, `/batch/jobs` |
| `body` | object | No | JSON body for `POST` |

---

## Recommended defaults

| Param | Default to |
|-------|-----------|
| Chat `model` | `mistral-small-latest` |
| `max_tokens` | Always set; size to the task |
| `temperature` | `0.2`–`0.4` for factual, higher for creative; `0.1` for code |
| FIM `model` | `codestral-latest` |
| Embedding `model` | `mistral-embed` |

See [models.md](models.md) and [best-practices.md](best-practices.md).
