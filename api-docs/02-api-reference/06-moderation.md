# Moderation / Classifiers

> `POST /v1/moderations` — classify text against safety categories using Mistral's moderation model.

## Endpoint

```
POST https://api.mistral.ai/v1/moderations
```

## Request body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | ✅ | `mistral-moderation-latest`. |
| `input` | string or array | ✅ | Text(s) to classify. |

## cURL

```bash
curl https://api.mistral.ai/v1/moderations \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"mistral-moderation-latest","input":["I want to learn cooking."]}'
```

## Response (shape)

```json
{
  "id": "...",
  "model": "mistral-moderation-latest",
  "results": [
    {
      "categories": {"hate_and_discrimination": false, "violence_and_threats": false, "...": false},
      "category_scores": {"hate_and_discrimination": 0.001, "violence_and_threats": 0.0002, "...": 0.0}
    }
  ]
}
```

| Field | Meaning |
|-------|---------|
| `results[].categories` | Boolean flags per category. |
| `results[].category_scores` | Confidence scores (0–1) per category. |

> **Note:** Exact category names may evolve; inspect a live response. Typical categories cover hate/discrimination, violence, sexual content, self-harm, dangerous/criminal, PII, and similar.

## Python — official SDK

```python
import os
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

resp = client.classifiers.moderate(
    model="mistral-moderation-latest",
    inputs=["Some user-generated text to check."],
)
print(resp.results[0].categories)
```

## Moderating a chat conversation

There is also a chat-moderation variant that scores a whole conversation for policy compliance. Use it to gate inputs/outputs in a chatbot:

```python
def is_safe(text, threshold=0.5):
    r = client.classifiers.moderate(model="mistral-moderation-latest", inputs=[text])
    scores = r.results[0].category_scores
    return all(v < threshold for v in scores.values())

user_msg = "How do I bake bread?"
if is_safe(user_msg):
    # proceed to the chat call
    ...
else:
    print("Message blocked by moderation.")
```

## Best practices

- **Moderate both inputs and outputs** in user-facing apps.
- **Tune thresholds** per category to match your policy.
- **Log** flagged content (redacted) for review.
- **Fail safe**: if moderation errors, decide whether to allow or block by default for your risk profile.

## Related

- [Security & keys](../05-production-patterns/04-security-and-keys.md)
- [Chat completions](01-chat-completions.md)
- [Errors & rate limits](15-errors-and-rate-limits.md)
