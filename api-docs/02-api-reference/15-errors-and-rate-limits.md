# Errors & Rate Limits

> HTTP statuses the Mistral API returns, error body shape, rate-limit behavior, and how to retry correctly.

## Error response shape

Non-2xx responses return a JSON error, typically:

```json
{ "message": "...", "type": "...", "code": "...", "param": null }
```

Some errors nest under `detail`. Handle both defensively.

## HTTP status codes

| Status | Meaning | Typical cause | Retry? |
|--------|---------|---------------|--------|
| `200` | OK | — | — |
| `400` | Bad request | Malformed JSON, invalid params | No — fix request |
| `401` | Unauthorized | Missing/invalid key | No — fix key |
| `403` | Forbidden | Plan/permission issue | No |
| `404` | Not found | Unknown endpoint/model | No — verify |
| `422` | Unprocessable entity | Param validation failed | No — fix params |
| `429` | Too many requests | Rate/quota limit | **Yes** — backoff |
| `500` | Server error | Mistral-side issue | **Yes** — backoff |
| `502/503/504` | Gateway/unavailable/timeout | Transient | **Yes** — backoff |

## Common 400/422 causes

- Missing `model` or `messages`.
- Invalid `response_format` JSON Schema.
- `tool` message without a matching prior `tool_calls`.
- Exceeding the model's context window.
- Out-of-range parameter.

## Rate limits

Mistral enforces request/token limits per workspace and plan; the free tier has **daily token quotas**. Exceeding limits returns `429`. View your limits in the [console](https://console.mistral.ai).

> **Note:** Exact RPM/TPM numbers depend on your plan and change over time — check the console and [docs.mistral.ai](https://docs.mistral.ai). Free-tier daily caps are separate from per-minute limits.

## Handling 429 — backoff with jitter (Python)

```python
import os, time, random, requests

RETRYABLE = {429, 500, 502, 503, 504}

def post_with_retry(payload, max_retries=6, base=0.5, cap=30):
    url = "https://api.mistral.ai/v1/chat/completions"
    headers = {"Authorization": f"Bearer {os.environ['MISTRAL_API_KEY']}"}
    for attempt in range(max_retries):
        r = requests.post(url, headers=headers, json=payload, timeout=60)
        if r.status_code == 200:
            return r.json()
        if r.status_code in RETRYABLE:
            ra = r.headers.get("Retry-After")
            delay = float(ra) if ra else min(cap, base * (2 ** attempt)) + random.random()
            time.sleep(delay)
            continue
        r.raise_for_status()
    raise RuntimeError("retries exhausted")
```

## TypeScript

```typescript
const RETRYABLE = new Set([429, 500, 502, 503, 504]);

async function postWithRetry(payload: unknown, maxRetries = 6): Promise<any> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const r = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (r.ok) return r.json();
    if (RETRYABLE.has(r.status)) {
      const ra = r.headers.get("Retry-After");
      const delay = ra ? Number(ra) * 1000 : Math.min(30000, 500 * 2 ** attempt) + Math.random() * 1000;
      await new Promise((res) => setTimeout(res, delay));
      continue;
    }
    throw new Error(`Mistral ${r.status}: ${await r.text()}`);
  }
  throw new Error("retries exhausted");
}
```

## Avoiding rate limits

- **Throttle** concurrent requests below your limits.
- **Batch** bursty/large workloads via the [Batch API](07-files-and-batch.md).
- **Cache** repeated prompts.
- **Upgrade plan** for higher quotas.

See [Rate limits & retries](../05-production-patterns/02-rate-limits-and-retries.md).

## Related

- [Reliability & fallback](../05-production-patterns/03-reliability-and-fallback.md)
- [Troubleshooting](../07-reference/03-troubleshooting.md)
- [Cost & billing](../01-getting-started/05-cost-and-billing.md)
