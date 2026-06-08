# Popular Models

> Quick reference to the most-used Mistral models. Always verify availability and pricing against the live API.

> **Warning:** Names, context sizes, and prices change. Confirm with `GET /v1/models` and [mistral.ai/pricing](https://mistral.ai/pricing).

## Text / chat models

### `mistral-large-latest` — flagship
| Property | Value |
|----------|-------|
| Role | Best reasoning & instruction following |
| Context | ~128K |
| ~Price (in/out per 1M) | ~$2 / $6 |
| Features | function calling, structured outputs, vision (model-dependent) |

### `mistral-medium-latest` — balanced
Quality/cost middle ground (~$0.40 / $2). Good default when Small isn't enough but Large is overkill.

### `mistral-small-latest` — workhorse (recommended default)
Cheap and fast (~$0.20 / $0.60, ~128K). Great for most chat, extraction, and RAG.

### `ministral-8b-latest` / `ministral-3b-latest` — edge/budget
Tiny, very cheap (~$0.10/$0.10 and ~$0.04/$0.04). For high-volume, simple tasks and on-device-class use.

## Specialized models

| Model | Role | Context | ~Price in/out |
|-------|------|---------|---------------|
| `codestral-latest` | Code + FIM | ~32K | ~$0.30 / $0.90 |
| `pixtral-*` | Vision (text+image) | varies | varies |
| `mistral-embed` | Embeddings | — | embedding price |
| `mistral-moderation-latest` | Safety classification | — | moderation price |
| `mistral-ocr-latest` | Document OCR | — | per-page |

## Choosing a model

```
Code / completion?   → codestral-latest (+ FIM)
Images?              → pixtral-* (or OCR for documents)
Embeddings?          → mistral-embed
Hardest reasoning?   → mistral-large-latest
High volume / cheap? → ministral-3b/8b-latest
Everything else?     → mistral-small-latest  (default)
```

## Decision table

| Priority | Pick |
|----------|------|
| Best quality | `mistral-large-latest` |
| Balanced | `mistral-medium-latest` |
| Cost-efficient general | `mistral-small-latest` |
| Cheapest | `ministral-3b-latest` |
| Code | `codestral-latest` |
| Vision | `pixtral-*` |
| Documents | OCR endpoint |
| Embeddings | `mistral-embed` |

## Notes on aliases

`-latest` aliases track the current dated build (automatic upgrades). For reproducibility, pin a dated name (visible in `aliases` from `GET /v1/models`).

## Related

- [Models & pricing](../00-overview/04-models-and-pricing.md)
- [Models endpoint](../02-api-reference/02-models.md)
- [FIM / Codestral](../02-api-reference/03-fim-codestral.md)
