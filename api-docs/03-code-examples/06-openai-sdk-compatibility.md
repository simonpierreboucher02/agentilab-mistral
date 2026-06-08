# OpenAI SDK Compatibility

> Mistral's chat API uses an OpenAI-style shape, so you can use the OpenAI SDK for chat by pointing it at the Mistral base URL and swapping the model name.

## The two changes

1. **Base URL:** `https://api.mistral.ai/v1`
2. **Model:** a Mistral model, e.g. `mistral-small-latest`

```python
from openai import OpenAI
import os

client = OpenAI(
    api_key=os.environ["MISTRAL_API_KEY"],
    base_url="https://api.mistral.ai/v1",
)

resp = client.chat.completions.create(
    model="mistral-small-latest",
    messages=[{"role": "user", "content": "Hello!"}],
)
print(resp.choices[0].message.content)
```

## TypeScript

```typescript
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.MISTRAL_API_KEY,
  baseURL: "https://api.mistral.ai/v1",
});

const resp = await client.chat.completions.create({
  model: "mistral-small-latest",
  messages: [{ role: "user", content: "Hello!" }],
});
console.log(resp.choices[0].message.content);
```

## What works via the OpenAI SDK

| Feature | Works |
|---------|-------|
| `chat.completions.create` | ✅ |
| Streaming (`stream=True`) | ✅ |
| `tools` / `tool_choice` / `tool_calls` | ✅ (note `tool_choice: "any"` to force) |
| `response_format` (JSON) | ✅ |
| Vision (`image_url` parts) | ✅ (vision model) |
| `models.list()` | ✅ |

## What the OpenAI SDK does NOT cover

Mistral-specific endpoints are **not** on the OpenAI SDK surface:

- FIM (`/v1/fim/completions`)
- OCR (`/v1/ocr`)
- Moderation (`/v1/moderations`)
- Embeddings shape differences
- Batch, fine-tuning, agents/conversations

For those, use the [official `mistralai` SDK](05-official-sdk.md) or raw HTTP.

## Configurable-provider pattern

```python
import os
from openai import OpenAI

PROVIDERS = {
    "openai":  {"key": "OPENAI_API_KEY",  "base": None,                       "model": "gpt-4o"},
    "mistral": {"key": "MISTRAL_API_KEY", "base": "https://api.mistral.ai/v1", "model": "mistral-small-latest"},
}

cfg = PROVIDERS[os.environ.get("LLM_PROVIDER", "mistral")]
client = OpenAI(api_key=os.environ[cfg["key"]], base_url=cfg["base"])
resp = client.chat.completions.create(model=cfg["model"], messages=[{"role": "user", "content": "Hi"}])
print(resp.choices[0].message.content)
```

## Gotchas

- **Base URL must include `/v1`.**
- **Model names** are `mistral-*` / `codestral-*` / `pixtral-*`.
- **Force a tool** with `tool_choice: "any"` (Mistral) rather than `"required"`.
- **Non-chat features** require the official SDK.

## Related

- [Official SDK](05-official-sdk.md)
- [Comparison](../00-overview/05-comparison.md)
- [Python examples](02-python-examples.md)
