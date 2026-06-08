# Common Parameters

> Reference for request parameters shared across Mistral chat calls — what each does and when to use it.

## Required

| Parameter | Type | Description |
|-----------|------|-------------|
| `model` | string | Model name, e.g. `mistral-small-latest`. Verify via `GET /v1/models`. |
| `messages` | array | Conversation turns (`system`/`user`/`assistant`/`tool`). |

## Sampling & length

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `temperature` | number | model-dependent | Randomness. Lower = more deterministic. |
| `top_p` | number | 1.0 | Nucleus sampling. Tune `temperature` OR `top_p`. |
| `max_tokens` | int | — | Cap on output tokens. |
| `stop` | string/array | — | Stop sequence(s). |
| `random_seed` | int | — | Best-effort reproducibility. |
| `presence_penalty` | number | 0 | Penalize repeated topics. |
| `frequency_penalty` | number | 0 | Penalize repeated tokens. |

## Structured output

| Parameter | Type | Description |
|-----------|------|-------------|
| `response_format` | object | `{"type":"json_object"}` or `{"type":"json_schema", "json_schema":{...}}`. See [Structured outputs](09-structured-outputs.md). |

## Tools

| Parameter | Type | Description |
|-----------|------|-------------|
| `tools` | array | Function tools (`type:"function"`). |
| `tool_choice` | string/object | `auto` (default), `none`, `any` (force a tool), or a specific function. |

> **Note:** Mistral uses `"any"` to force a tool call (OpenAI's equivalent is `"required"`).

## Safety

| Parameter | Type | Description |
|-----------|------|-------------|
| `safe_prompt` | bool | Prepend a safety system prompt to guard outputs. |

## Streaming

| Parameter | Type | Description |
|-----------|------|-------------|
| `stream` | bool | Stream SSE chunks. See [Streaming](10-streaming.md). |

## FIM-specific (`/v1/fim/completions`)

| Parameter | Type | Description |
|-----------|------|-------------|
| `prompt` | string | Code before the gap. |
| `suffix` | string | Code after the gap. |

## Quick guidance

- **Deterministic extraction:** `temperature: 0` + JSON Schema.
- **Creative writing:** higher `temperature` (0.7–1.0).
- **Bound cost/latency:** always set `max_tokens`.
- **Force a tool:** `tool_choice: "any"` or a specific function.
- **Tune one of** `temperature` or `top_p`, not both.

## Related

- [Chat completions](01-chat-completions.md)
- [Structured outputs](09-structured-outputs.md) · [Streaming](10-streaming.md) · [Tool use](08-tool-use-and-function-calling.md)
