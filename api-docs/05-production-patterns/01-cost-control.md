# Cost Control

> Keep Mistral spend predictable: pick the right model, cap output, batch, trim history, and track per-request tokens.

## Track cost from the response

Every chat response includes `usage`. Log it with context for attribution:

```python
resp = client.chat.complete(model="mistral-small-latest", messages=msgs)
log.info("usage", extra={
    "prompt": resp.usage.prompt_tokens,
    "completion": resp.usage.completion_tokens,
    "total": resp.usage.total_tokens,
    "user_id": current_user_id,
    "feature": "chat",
})
```

Convert tokens to dollars with current per-model prices ([Models & pricing](../00-overview/04-models-and-pricing.md)).

## Lever 1 — Pick the right model

Mistral's lineup spans a wide cost range. Default to the cheapest adequate model.

| Task | Model |
|------|-------|
| FAQ / classification | `ministral-3b/8b-latest` or `mistral-small-latest` |
| General chat | `mistral-small-latest` |
| Hard reasoning | `mistral-large-latest` |
| Code | `codestral-latest` |

## Lever 2 — Cap `max_tokens`

```python
client.chat.complete(model="mistral-small-latest", messages=msgs, max_tokens=400)
```

## Lever 3 — Batch API (~50% off)

Move bulk/async work (classification, embeddings, summarization, eval) to the [Batch API](../02-api-reference/07-files-and-batch.md) for roughly half the cost.

## Lever 4 — Trim conversation history

```python
def trim(messages, keep=10):
    system = [m for m in messages if m["role"] == "system"][:1]
    rest = [m for m in messages if m["role"] != "system"]
    return system + rest[-keep:]
```

## Lever 5 — Cache deterministic answers

For `temperature=0` prompts, cache by a hash of the request to skip repeat calls. See [Reliability & fallback](03-reliability-and-fallback.md).

## Lever 6 — Estimate before sending

Roughly ~4 chars/token for English; for accuracy, count tokens with a tokenizer matching the model. Reject or chunk oversized inputs.

## Budgets & guardrails

```python
DAILY_TOKEN_BUDGET = 5_000_000

def spend_guard(today_tokens):
    if today_tokens >= DAILY_TOKEN_BUDGET:
        raise RuntimeError("Daily token budget reached — pausing.")
```

- Track cumulative tokens per day/user/feature.
- Alert at 50/80/100%.
- Degrade gracefully (cheaper model, cached answer, queue) at the cap.

## Quick checklist

- [ ] Cheapest adequate model selected.
- [ ] `max_tokens` set on every call.
- [ ] Bulk work routed to Batch API.
- [ ] History trimmed/summarized.
- [ ] `usage.total_tokens` logged and budgeted.

## Related

- [Cost & billing](../01-getting-started/05-cost-and-billing.md)
- [Models & pricing](../00-overview/04-models-and-pricing.md)
- [Files & batch](../02-api-reference/07-files-and-batch.md)
