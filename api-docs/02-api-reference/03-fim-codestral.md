# FIM / Codestral

> `POST /v1/fim/completions` — fill-in-the-middle code completion with Codestral. Give the code before (`prompt`) and after (`suffix`); the model fills the gap.

## Why FIM?

Fill-in-the-middle is the core primitive for IDE autocomplete: you have code before the cursor and code after it, and want the model to generate the middle. Codestral is tuned for this (≈32K context, repository-level completion).

## Endpoint

```
POST https://api.mistral.ai/v1/fim/completions
```

## Request body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | ✅ | `codestral-latest`. |
| `prompt` | string | ✅ | Code **before** the gap. |
| `suffix` | string | — | Code **after** the gap. |
| `max_tokens` | int | — | Max tokens to generate. |
| `temperature` | number | — | Sampling. |
| `stop` | string/array | — | Stop sequence(s). |
| `stream` | bool | — | Stream chunks. |

## cURL

```bash
curl https://api.mistral.ai/v1/fim/completions \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "codestral-latest",
    "prompt": "def fibonacci(n):\n    ",
    "suffix": "\n\nprint(fibonacci(10))"
  }'
```

## Response

```json
{
  "id": "...",
  "object": "chat.completion",
  "model": "codestral-latest",
  "choices": [
    {"index": 0, "message": {"role": "assistant", "content": "if n < 2:\n        return n\n    return fibonacci(n-1) + fibonacci(n-2)"}, "finish_reason": "stop"}
  ],
  "usage": {"prompt_tokens": 20, "completion_tokens": 25, "total_tokens": 45}
}
```

The completed middle is in `choices[0].message.content`.

## Python — official SDK

```python
import os
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

resp = client.fim.complete(
    model="codestral-latest",
    prompt="def is_prime(n):\n    ",
    suffix="\n\nassert is_prime(7)",
    max_tokens=128,
)
print(resp.choices[0].message.content)
```

## JavaScript — fetch

```javascript
const r = await fetch("https://api.mistral.ai/v1/fim/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "codestral-latest",
    prompt: "function add(a, b) {\n  return ",
    suffix: "\n}",
  }),
});
console.log((await r.json()).choices[0].message.content);
```

## Codestral for regular chat/code generation

Codestral also works through the normal chat endpoint for instruction-style code tasks:

```python
resp = client.chat.complete(
    model="codestral-latest",
    messages=[{"role": "user", "content": "Write a Python function to reverse a linked list."}],
)
print(resp.choices[0].message.content)
```

## Tips

- **Always pass `suffix`** when you have trailing code — it dramatically improves relevance.
- **Use `stop`** to prevent the model from generating past the gap.
- **Stream** for editor responsiveness.
- Codestral has a **separate free tier / endpoint option** for IDE integrations — check the console.

## Related

- [Code completion recipe](../06-recipes/02-code-completion.md)
- [Streaming](10-streaming.md)
- [Popular models](../07-reference/04-popular-models.md)
