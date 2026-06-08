# Glossary

> Definitions of terms used throughout the Mistral API documentation.

## A

**Agent (beta)** — A reusable server-side configuration (model + instructions + tools) in the Agents API.

**Alias** — A friendly model name (e.g. `mistral-large-latest`) that resolves to a specific dated build.

## B

**Base URL** — `https://api.mistral.ai/v1`.

**Batch API** — Asynchronous bulk processing at ~50% lower cost.

**Bearer token** — The auth scheme: `Authorization: Bearer <key>`.

## C

**Codestral** — Mistral's code-specialist model, supporting fill-in-the-middle. ~32K context.

**Context length** — Max tokens per request. Large/Small ≈ 128K; Codestral ≈ 32K.

**Conversation (beta)** — A stateful session keyed by `conversation_id`.

## E

**Embeddings** — Vector representations from `mistral-embed` for search/RAG.

## F

**FIM (fill-in-the-middle)** — Code completion from a `prompt` (before) and `suffix` (after); `/v1/fim/completions`.

**`finish_reason`** — Why generation stopped: `stop`, `length`, `model_length`, `tool_calls`.

**Function calling** — You define `tools`; the model returns `tool_calls`; you execute and return results.

## J

**JSON mode** — `response_format: {"type":"json_object"}` — guarantees valid JSON.

**JSON Schema** — `response_format: {"type":"json_schema", ...}` — validates output against a schema.

## L

**La Plateforme** — Mistral's developer platform/console.

## M

**Ministral** — Tiny, low-cost edge models (3B/8B).

**Moderation** — Safety classification via `/v1/moderations`.

## O

**OCR** — Document understanding via `/v1/ocr`; outputs structured Markdown/JSON.

## P

**Pixtral** — Mistral's vision model family (text + image).

## R

**RPM / TPM** — Requests-per-minute / tokens-per-minute limits.

## S

**`safe_prompt`** — Optional flag that prepends a safety system prompt.

**SSE** — Server-Sent Events; the `data:`-line streaming format.

**Structured outputs** — Forcing typed JSON via `response_format`.

## T

**`tool_choice`** — Controls tool selection: `auto`, `none`, `any` (force), or a specific function. (Mistral uses `any`, not OpenAI's `required`.)

## U

**`usage`** — Token counts on the response: `prompt_tokens`, `completion_tokens`, `total_tokens`.

## Related

- [FAQ](02-faq.md)
- [All endpoints](../02-api-reference/16-all-endpoints.md)
