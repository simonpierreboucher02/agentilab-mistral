# Comparison: Mistral vs OpenAI vs Anthropic vs xAI

> Where the Mistral API sits among major providers — and how its OpenAI-style chat shape eases migration.

## Platform types

| Platform | Type | Models | Notable |
|----------|------|--------|---------|
| **Mistral** | First-party provider | Mistral/Codestral/Pixtral/Ministral | EU hosting, open weights, FIM, OCR |
| **OpenAI** | First-party provider | GPT family | Largest ecosystem |
| **Anthropic** | First-party provider | Claude family | Long context, safety focus |
| **xAI** | First-party provider | Grok family | Real-time X knowledge |

## Feature matrix

| Feature | Mistral | OpenAI | Anthropic | xAI |
|---------|---------|--------|-----------|-----|
| OpenAI-style chat shape | ✅ | ✅ native | ❌ | ✅ |
| Function calling | ✅ | ✅ | ✅ | ✅ |
| Structured outputs / JSON | ✅ | ✅ | ✅ | ✅ |
| Streaming | ✅ | ✅ | ✅ | ✅ |
| Vision | ✅ Pixtral | ✅ | ✅ | ✅ |
| Code FIM | ✅ Codestral | partial | ❌ | ✅ |
| OCR endpoint | ✅ dedicated | ❌ | ❌ | ❌ |
| Open-weight models | ✅ | ❌ | ❌ | partial |
| EU data residency | ✅ | regional | regional | regional |
| Batch API | ✅ | ✅ | ✅ | varies |

## Migrating to Mistral from OpenAI

Mistral's chat shape is OpenAI-style. Many OpenAI-compatible tools accept a custom base URL; with the OpenAI SDK:

```python
from openai import OpenAI
import os

client = OpenAI(
    api_key=os.environ["MISTRAL_API_KEY"],
    base_url="https://api.mistral.ai/v1",
)
resp = client.chat.completions.create(
    model="mistral-small-latest",
    messages=[{"role": "user", "content": "Hi"}],
)
print(resp.choices[0].message.content)
```

> **Note:** Prefer the official `mistralai` SDK for full native feature coverage (FIM, OCR, agents). The OpenAI SDK route is convenient for drop-in chat but may not cover Mistral-specific endpoints. See [OpenAI SDK compatibility](../03-code-examples/06-openai-sdk-compatibility.md).

## When to choose Mistral

- You want **EU-hosted**, GDPR-friendly inference.
- You need **Codestral / FIM** for code tooling.
- You need a **dedicated OCR** pipeline.
- You value **open-weight** options and competitive pricing.
- You want a strong, cost-efficient general model (`mistral-small-latest`).

## Next steps

- [Official SDK](../03-code-examples/05-official-sdk.md)
- [OpenAI SDK compatibility](../03-code-examples/06-openai-sdk-compatibility.md)
- [Models & pricing](04-models-and-pricing.md)
