# Models & Pricing

> The Mistral model catalog, how to discover it programmatically, and approximate token pricing.

> **Warning:** Prices and availability change. **Confirm at [mistral.ai/pricing](https://mistral.ai/pricing) and `GET /v1/models`.** Numbers below are approximate (2026).

## Discovering models

```bash
curl https://api.mistral.ai/v1/models \
  -H "Authorization: Bearer $MISTRAL_API_KEY"
```

Returns `{"object":"list","data":[{"id":"...","object":"model","capabilities":{...},"context_length":...}, ...]}`. See [Models endpoint](../02-api-reference/02-models.md).

## Text / chat models

| Model | Context | ~In / Out per 1M | Role |
|-------|---------|-------------------|------|
| `mistral-large-latest` | ~128K | ~$2 / $6 | Flagship reasoning. |
| `mistral-medium-latest` | ~128K | ~$0.40 / $2 | Balanced. |
| `mistral-small-latest` | ~128K | ~$0.20 / $0.60 | Cheap workhorse (default). |
| `ministral-8b-latest` | ~128K | ~$0.10 / $0.10 | Tiny/edge. |
| `ministral-3b-latest` | ~128K | ~$0.04 / $0.04 | Cheapest. |

## Specialized models

| Model | Context | ~In / Out per 1M | Role |
|-------|---------|-------------------|------|
| `codestral-latest` | ~32K | ~$0.30 / $0.90 | Code + FIM. |
| `pixtral-*` | varies | varies | Vision (text + image). |
| `mistral-embed` | — | embedding price | Embeddings. |
| `mistral-moderation-latest` | — | moderation price | Safety classification. |
| Mistral OCR | — | per-page price | Document OCR. |

## Pricing levers

| Lever | Effect |
|-------|--------|
| Pick a smaller model | Ministral/Small are far cheaper than Large. |
| Cap `max_tokens` | Bounds output cost. |
| Use Batch API | ~50% cheaper for async workloads. |
| Trim history | Don't resend ever-growing transcripts. |

See [Cost control](../05-production-patterns/01-cost-control.md).

## Free tier

La Plateforme offers a **free tier** with daily token quotas (no card required for experimentation), and Codestral has a separate free tier for IDE/coding-assistant integrations. Verify current limits in the console.

## Choosing a model

- **Default chat:** `mistral-small-latest`.
- **Hard reasoning:** `mistral-large-latest`.
- **Code:** `codestral-latest` (+ FIM).
- **Vision/docs:** `pixtral-*` or the OCR endpoint.
- **Embeddings:** `mistral-embed`.
- **Edge/budget:** `ministral-3b/8b-latest`.

## Next steps

- [Models endpoint](../02-api-reference/02-models.md)
- [Popular models](../07-reference/04-popular-models.md)
- [Cost & billing](../01-getting-started/05-cost-and-billing.md)
