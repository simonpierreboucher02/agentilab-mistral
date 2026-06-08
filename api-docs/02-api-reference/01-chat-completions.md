# Chat Completions

> `POST /v1/chat/completions` — the primary endpoint for generating text with Mistral models.

## Endpoint

```
POST https://api.mistral.ai/v1/chat/completions
```

Headers: `Authorization: Bearer $MISTRAL_API_KEY`, `Content-Type: application/json`.

## Minimal request

```bash
curl https://api.mistral.ai/v1/chat/completions \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"mistral-small-latest","messages":[{"role":"user","content":"Hello!"}]}'
```

## Request body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | ✅ | e.g. `mistral-small-latest`. |
| `messages` | array | ✅ | Conversation turns. |
| `max_tokens` | int | — | Max output tokens. |
| `temperature` | number | — | Randomness (often 0–1; default model-dependent). |
| `top_p` | number | — | Nucleus sampling. |
| `stream` | bool | — | Stream SSE chunks. |
| `stop` | string/array | — | Stop sequence(s). |
| `random_seed` | int | — | Best-effort determinism. |
| `response_format` | object | — | JSON mode / JSON Schema. |
| `tools` | array | — | Function tools. |
| `tool_choice` | string/object | — | Tool selection (`auto`/`none`/`any`/specific). |
| `safe_prompt` | bool | — | Prepend a safety system prompt. |

Full descriptions: [Common parameters](14-common-parameters.md).

### Messages

| Role | Purpose |
|------|---------|
| `system` | Instructions / persona. |
| `user` | End-user input. |
| `assistant` | Prior replies (and `tool_calls`). |
| `tool` | Tool result (paired with `tool_call_id`). |

`content` is a string or an array of typed parts (text / image_url for Pixtral).

## Response body

```json
{
  "id": "...",
  "object": "chat.completion",
  "model": "mistral-small-latest",
  "choices": [
    {"index": 0, "message": {"role": "assistant", "content": "Hello!"}, "finish_reason": "stop"}
  ],
  "usage": {"prompt_tokens": 10, "completion_tokens": 3, "total_tokens": 13}
}
```

| Field | Description |
|-------|-------------|
| `choices[].message.content` | Generated text. |
| `choices[].message.tool_calls` | Tool calls (when present). |
| `choices[].finish_reason` | `stop`, `length`, `model_length`, `tool_calls`. |
| `usage.*` | Token counts. |

## Examples

### System prompt + sampling

```python
import os
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

resp = client.chat.complete(
    model="mistral-small-latest",
    messages=[
        {"role": "system", "content": "Answer in <=2 sentences."},
        {"role": "user", "content": "What is an LLM?"},
    ],
    temperature=0.3,
    max_tokens=120,
)
print(resp.choices[0].message.content)
```

### Streaming

```python
stream = client.chat.stream(
    model="mistral-small-latest",
    messages=[{"role": "user", "content": "Write a haiku about the sea."}],
)
for event in stream:
    delta = event.data.choices[0].delta.content
    if delta:
        print(delta, end="", flush=True)
```

See [Streaming](10-streaming.md).

## Related

- [Common parameters](14-common-parameters.md)
- [Streaming](10-streaming.md) · [Tool use](08-tool-use-and-function-calling.md) · [Structured outputs](09-structured-outputs.md)
- [Vision & multimodal](11-vision-and-multimodal.md)
- [Errors & rate limits](15-errors-and-rate-limits.md)
