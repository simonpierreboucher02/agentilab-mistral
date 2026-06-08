# Models Endpoint

> `GET /v1/models` — discover the models available to your API key, with capabilities and context length.

## List models

```bash
curl https://api.mistral.ai/v1/models \
  -H "Authorization: Bearer $MISTRAL_API_KEY"
```

```json
{
  "object": "list",
  "data": [
    {
      "id": "mistral-large-latest",
      "object": "model",
      "created": 1730000000,
      "owned_by": "mistralai",
      "capabilities": {
        "completion_chat": true,
        "function_calling": true,
        "vision": false,
        "fine_tuning": true
      },
      "context_length": 131072,
      "aliases": ["mistral-large-2411"]
    }
  ]
}
```

| Field | Meaning |
|-------|---------|
| `id` | Model name to pass as `model`. |
| `capabilities` | Booleans: chat, function calling, vision, fine-tuning, etc. |
| `context_length` | Max context window in tokens. |
| `aliases` | Alternative/dated names. |

> **Note:** Exact field names may evolve; treat `GET /v1/models` as the source of truth for what your key can use.

## Retrieve one model

```bash
curl https://api.mistral.ai/v1/models/mistral-small-latest \
  -H "Authorization: Bearer $MISTRAL_API_KEY"
```

## List model IDs in code

### Python (official SDK)

```python
import os
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])
for m in client.models.list().data:
    print(m.id)
```

### JavaScript (fetch)

```javascript
const r = await fetch("https://api.mistral.ai/v1/models", {
  headers: { Authorization: `Bearer ${process.env.MISTRAL_API_KEY}` },
});
const { data } = await r.json();
data.forEach((m) => console.log(m.id));
```

## Filtering by capability

```python
chat_models = [m.id for m in client.models.list().data
               if getattr(m.capabilities, "completion_chat", False)]
vision_models = [m.id for m in client.models.list().data
                 if getattr(m.capabilities, "vision", False)]
print("chat:", chat_models)
print("vision:", vision_models)
```

## Best practices

- **Verify before hard-coding** — names/aliases change.
- **Pin dated names** in production; use `-latest` for automatic upgrades.
- **Check `capabilities`** to route (e.g. only vision models for image input).

## Related

- [Models & pricing](../00-overview/04-models-and-pricing.md)
- [Popular models](../07-reference/04-popular-models.md)
- [Vision & multimodal](11-vision-and-multimodal.md)
