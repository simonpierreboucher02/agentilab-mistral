# Cost & Billing

> How Mistral charges, how to estimate cost, and how to keep spend predictable.

## How billing works

- Billed **per token** for text (separate input/output rates).
- **Embeddings** and **OCR** have their own pricing (per token / per page).
- **Batch API** is ~50% cheaper for async workloads.
- A **free tier** with daily quotas is available for experimentation.

> **Warning:** Prices change. Confirm at [mistral.ai/pricing](https://mistral.ai/pricing). See [Models & pricing](../00-overview/04-models-and-pricing.md).

## Approximate token pricing (per 1M, 2026)

| Model | Input | Output |
|-------|-------|--------|
| `mistral-large-latest` | ~$2 | ~$6 |
| `mistral-medium-latest` | ~$0.40 | ~$2 |
| `mistral-small-latest` | ~$0.20 | ~$0.60 |
| `codestral-latest` | ~$0.30 | ~$0.90 |
| `ministral-8b-latest` | ~$0.10 | ~$0.10 |
| `ministral-3b-latest` | ~$0.04 | ~$0.04 |

## Estimating cost

```
cost ≈ input_tokens × input_price + output_tokens × output_price
```

| Scenario (small) | Input | Output | Approx cost |
|------------------|-------|--------|-------------|
| Short Q&A | 500 | 200 | ~$0.00022 |
| RAG answer | 8,000 | 600 | ~$0.0019 |

Track `usage` (`prompt_tokens`, `completion_tokens`, `total_tokens`) on each response and log it per user/feature.

## Levers to cut cost

| Lever | Effect |
|-------|--------|
| Pick a smaller model | Small/Ministral ≪ Large. |
| Cap `max_tokens` | Bounds output. |
| Batch API | ~50% off async. |
| Trim history | Less input each turn. |
| Cache deterministic answers | Skip repeat calls. |

See [Cost control](../05-production-patterns/01-cost-control.md).

## Monitoring

- **Console:** usage and invoices at [console.mistral.ai](https://console.mistral.ai).
- **App-side:** sum `usage.total_tokens` and convert with current prices.
- **Alerts:** set budget alerts where available; add app-side daily caps.

## Next steps

- [Models & pricing](../00-overview/04-models-and-pricing.md)
- [Cost control](../05-production-patterns/01-cost-control.md)
- [Files & batch](../02-api-reference/07-files-and-batch.md)
