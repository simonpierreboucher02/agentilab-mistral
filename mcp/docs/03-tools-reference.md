---
title: Tools Reference
featured: true
---

# 03 — Tools Reference

The Mistral MCP server exposes **7 tools**. Each maps to a Mistral REST endpoint under the base `https://api.mistral.ai/v1`. All requests authenticate with `Authorization: Bearer <MISTRAL_API_KEY>`. Every tool's output is **redacted** so the key never leaks, and errors surface as a typed envelope (see [Error Handling](05-error-handling.md)).

| # | Tool | Mapped endpoint |
|---|------|-----------------|
| 1 | [`mistral_chat`](#1-mistral_chat) | `POST /chat/completions` |
| 2 | [`mistral_models`](#2-mistral_models) | `GET /models` |
| 3 | [`mistral_embeddings`](#3-mistral_embeddings) | `POST /embeddings` |
| 4 | [`mistral_fim`](#4-mistral_fim) | `POST /fim/completions` |
| 5 | [`mistral_ocr`](#5-mistral_ocr) | `POST /ocr` |
| 6 | [`mistral_moderations`](#6-mistral_moderations) | `POST /moderations` |
| 7 | [`mistral_request`](#7-mistral_request) | *any endpoint* |

---

## Error envelope (all tools)

When a tool fails, it returns:

```json
{ "isError": true, "content": [ { "type": "text", "text": "{\"error\":{\"type\":\"auth\",\"message\":\"...\"}}" } ] }
```

The `text` is a JSON string carrying a typed error (`auth` / `validation` / `rate_limit` / `timeout` / `server` / `network`). The API key is redacted from the message.

---

## 1. `mistral_chat`

**Description.** Send an OpenAI-compatible chat completion request to a Mistral model. Supports tool calling, structured output (JSON mode & `json_schema`), and vision via image content parts (Pixtral).

**When to use.** Any time you want the agent to *generate* text, reason, analyze images, or call tools — the primary tool.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | No | Model id. Default `mistral-small-latest`. |
| `messages` | array | One of `messages`/`prompt` | OpenAI chat messages: `[{ "role": "system"|"user"|"assistant", "content": ... }]`. `content` may be a string OR an array of parts (`{type:"text"}`, `{type:"image_url"}`) for vision. |
| `prompt` | string | One of `messages`/`prompt` | Convenience: a single user message. Combined with `system` if provided. |
| `system` | string | No | System prompt (prepended as a `system` message). |
| `temperature` | number | No | Sampling temperature. |
| `max_tokens` | number | No | Cap on output tokens. Default `1024`. |
| `top_p` | number | No | Nucleus sampling. |
| `safe_prompt` | boolean | No | Prepend Mistral's safety system prompt. |
| `tools` | array | No | OpenAI-style tool/function definitions for tool calling. |
| `tool_choice` | string \| object | No | Tool-selection policy (`auto`, `none`, `any`, or a specific tool). |
| `response_format` | object | No | Structured output, e.g. `{ "type": "json_object" }` or `{ "type": "json_schema", "json_schema": {...} }`. |

> Provide **either** `messages` **or** `prompt`. `prompt` (+ optional `system`) is the quick path; `messages` gives full control and is required for vision.

**Output shape** (OpenAI-compatible):

```json
{
  "id": "cmpl-...",
  "model": "mistral-small-latest",
  "choices": [
    {
      "index": 0,
      "message": { "role": "assistant", "content": "..." },
      "finish_reason": "stop"
    }
  ],
  "usage": { "prompt_tokens": 0, "completion_tokens": 0, "total_tokens": 0 }
}
```

**Example input (prompt shorthand):**

```json
{
  "name": "mistral_chat",
  "arguments": {
    "prompt": "Name three uses of MCP.",
    "system": "You are concise.",
    "max_tokens": 150,
    "temperature": 0.3
  }
}
```

**Example input (messages + JSON mode):**

```json
{
  "name": "mistral_chat",
  "arguments": {
    "model": "mistral-large-latest",
    "messages": [
      { "role": "user", "content": "Extract name and age from: 'Ada is 36.' Return JSON." }
    ],
    "response_format": { "type": "json_object" },
    "max_tokens": 80
  }
}
```

**Example input (vision — Pixtral):**

```json
{
  "name": "mistral_chat",
  "arguments": {
    "model": "pixtral-12b-2409",
    "messages": [
      { "role": "user", "content": [
        { "type": "text", "text": "What is in this image?" },
        { "type": "image_url", "image_url": "https://example.com/photo.jpg" }
      ] }
    ],
    "max_tokens": 200
  }
}
```

**Example output:**

```json
{
  "id": "cmpl-7f1c",
  "model": "mistral-small-latest",
  "choices": [
    { "index": 0, "message": { "role": "assistant", "content": "1) Tool access for agents. 2) Connecting LLMs to data sources. 3) Standardizing app-to-model integration." }, "finish_reason": "stop" }
  ],
  "usage": { "prompt_tokens": 22, "completion_tokens": 31, "total_tokens": 53 }
}
```

**Common errors:** `401` (bad key), `404` (unknown model), `422` (validation, e.g. neither `messages` nor `prompt`), `429` (rate limit).

---

## 2. `mistral_models`

**Description.** Fetch the full Mistral model catalog (65+ models).

**When to use.** To discover available models or confirm an exact id before calling `mistral_chat`, `mistral_fim`, or the other tools.

**Input schema:** *(none)*

**Output shape (illustrative):**

```json
{
  "object": "list",
  "data": [
    {
      "id": "mistral-large-latest",
      "object": "model",
      "capabilities": { "completion_chat": true, "function_calling": true, "vision": false },
      "max_context_length": 131072
    }
  ]
}
```

**Example input:**

```json
{ "name": "mistral_models", "arguments": {} }
```

**Common errors:** `401` (bad key).

---

## 3. `mistral_embeddings`

**Description.** Produce embedding vectors for one or more inputs.

**When to use.** For semantic search, RAG, clustering, and similarity — embed documents and queries, then compare vectors.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `input` | string \| string[] | **Yes** | One string or an array of strings to embed. |
| `model` | string | No | Default `mistral-embed` (1024-dim). Use `codestral-embed` for code. |

**Output shape:**

```json
{
  "object": "list",
  "model": "mistral-embed",
  "data": [
    { "object": "embedding", "index": 0, "embedding": [0.0123, -0.0456, "..."] }
  ],
  "usage": { "prompt_tokens": 8, "total_tokens": 8 }
}
```

One `data[]` entry per input, in input order. `mistral-embed` returns **1024-dimensional** vectors.

**Example input:**

```json
{
  "name": "mistral_embeddings",
  "arguments": {
    "input": ["The cat sat on the mat.", "A feline rested on the rug."],
    "model": "mistral-embed"
  }
}
```

**Common errors:** `401` (bad key), `422` (empty/oversized input), `429` (rate limit).

---

## 4. `mistral_fim`

**Description.** Codestral **fill-in-the-middle** code completion. Given the code *before* the cursor (`prompt`) and optionally the code *after* (`suffix`), the model fills the gap.

**When to use.** IDE-style code completion, function-body generation, or inserting code between two known regions.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `prompt` | string | **Yes** | Code before the cursor. |
| `suffix` | string | No | Code after the cursor. |
| `model` | string | No | Default `codestral-latest`. |
| `max_tokens` | number | No | Output cap. Default `256`. |
| `temperature` | number | No | Sampling temperature. |

**Output shape** (OpenAI-compatible completion):

```json
{
  "id": "cmpl-...",
  "model": "codestral-latest",
  "choices": [
    { "index": 0, "message": { "role": "assistant", "content": "return fib(n - 1) + fib(n - 2)" }, "finish_reason": "stop" }
  ],
  "usage": { "prompt_tokens": 24, "completion_tokens": 12, "total_tokens": 36 }
}
```

**Example input:**

```json
{
  "name": "mistral_fim",
  "arguments": {
    "prompt": "def fib(n):\n    if n < 2:\n        return n\n    ",
    "suffix": "\n\nprint(fib(10))",
    "model": "codestral-latest",
    "max_tokens": 64
  }
}
```

**Common errors:** `401` (bad key), `422` (missing `prompt`), `404` (FIM not supported by the chosen model — use `codestral-latest`).

---

## 5. `mistral_ocr`

**Description.** Extract text from a document or image as **per-page Markdown**.

**When to use.** Turn a PDF, scanned doc, or image into structured Markdown text for downstream processing or RAG.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `document` | object | One of these | A full Mistral document object (e.g. `{ "type": "document_url", "document_url": "..." }`). |
| `document_url` | string | One of these | Shorthand: a PDF/doc URL. Wrapped into a `document_url` document. |
| `image_url` | string | One of these | Shorthand: an image URL. Wrapped into an `image_url` document. |
| `model` | string | No | Default `mistral-ocr-latest`. |

> Provide exactly one of `document`, `document_url`, or `image_url`.

**Output shape:**

```json
{
  "model": "mistral-ocr-latest",
  "pages": [
    { "index": 0, "markdown": "# Invoice\n\n| Item | Qty | Price |\n| --- | --- | --- |\n| Widget | 2 | $10 |", "dimensions": { "width": 1240, "height": 1754 } }
  ],
  "usage_info": { "pages_processed": 1 }
}
```

One entry per page, each with extracted `markdown`.

**Example input (shorthand URL):**

```json
{
  "name": "mistral_ocr",
  "arguments": {
    "document_url": "https://example.com/invoice.pdf",
    "model": "mistral-ocr-latest"
  }
}
```

**Example input (full document object):**

```json
{
  "name": "mistral_ocr",
  "arguments": {
    "document": { "type": "document_url", "document_url": "https://example.com/report.pdf" }
  }
}
```

**Common errors:** `401` (bad key), `422` (missing/invalid document), `429` (rate limit), `timeout` (large PDFs — raise `MISTRAL_TIMEOUT_MS`).

---

## 6. `mistral_moderations`

**Description.** Classify content into safety categories with per-category scores.

**When to use.** Filter user input or model output for policy violations before acting on it.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `input` | string \| string[] | **Yes** | One string or an array of strings to classify. |
| `model` | string | No | Default `mistral-moderation-latest`. |

**Output shape:**

```json
{
  "id": "mod-...",
  "model": "mistral-moderation-latest",
  "results": [
    {
      "categories": { "hate_and_discrimination": false, "violence_and_threats": false, "selfharm": false },
      "category_scores": { "hate_and_discrimination": 0.0008, "violence_and_threats": 0.0002, "selfharm": 0.0001 }
    }
  ]
}
```

One `results[]` entry per input, in input order.

**Example input:**

```json
{
  "name": "mistral_moderations",
  "arguments": {
    "input": ["I love sunny days.", "<some user message to screen>"]
  }
}
```

**Common errors:** `401` (bad key), `422` (empty input), `429` (rate limit).

---

## 7. `mistral_request` (generic escape hatch)

**Description.** Call **any** Mistral endpoint not covered by the dedicated tools. The server prepends the base URL, attaches the auth header, and applies the same robustness (timeout, retries, redaction, typed errors).

**When to use.** For endpoints like `/files`, `/agents`, `/batch/jobs`, `/fine_tuning/jobs`, `/conversations`, or any future endpoint.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `method` | string | No | HTTP method, `GET` or `POST`. Default `GET`. |
| `path` | string | **Yes** | Endpoint path relative to base, e.g. `/files`, `/agents`, `/batch/jobs`, `/fine_tuning/jobs`. |
| `body` | object | No | JSON request body (for `POST`). |

**Output shape:** the raw JSON returned by the endpoint.

### Example A — list uploaded files

```json
{
  "name": "mistral_request",
  "arguments": { "method": "GET", "path": "/files" }
}
```

### Example B — create a batch job

```json
{
  "name": "mistral_request",
  "arguments": {
    "method": "POST",
    "path": "/batch/jobs",
    "body": {
      "input_files": ["<file-id>"],
      "model": "mistral-small-latest",
      "endpoint": "/v1/chat/completions"
    }
  }
}
```

### Example C — list fine-tuning jobs

```json
{
  "name": "mistral_request",
  "arguments": { "method": "GET", "path": "/fine_tuning/jobs" }
}
```

**Common errors:** mirrors the underlying endpoint — `400`, `401`, `404`, `422`, `429`, `5xx`.

---

## Status codes (summary)

| Code | Meaning |
|------|---------|
| `400` / `422` | Validation / bad request |
| `401` | Missing/invalid API key |
| `404` | Unknown model or endpoint |
| `429` | Rate limited (server retries with backoff) |
| `5xx` | Server error (server retries with backoff) |

See [Error Handling](05-error-handling.md).

> Verification needed: confirm exact field names per endpoint with <https://docs.mistral.ai>.
