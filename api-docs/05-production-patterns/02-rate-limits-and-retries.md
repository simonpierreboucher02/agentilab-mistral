# Rate Limits & Retries

> Stay within Mistral's limits and retry transient failures with exponential backoff and jitter.

## The limits

Mistral enforces per-workspace/plan request and token limits; the free tier adds **daily token quotas**. Exceeding limits returns `429`. View your exact limits in the [console](https://console.mistral.ai).

> **Note:** Numbers vary by plan and change. Confirm in the console and [docs.mistral.ai](https://docs.mistral.ai).

## What to retry

| Status | Retry? | Strategy |
|--------|--------|----------|
| `429` | Yes | Respect `Retry-After`; else backoff + jitter. |
| `500/502/503/504` | Yes | Backoff + jitter. |
| timeout | Yes | Backoff; consider idempotency. |
| `400/401/403/404/422` | No | Fix the request/key. |

## Backoff with jitter (Python)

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

## Proactive throttling (token-bucket)

```python
import threading, time

class RateLimiter:
    def __init__(self, rpm):
        self.capacity = self.tokens = rpm
        self.refill_per_sec = rpm / 60.0
        self.last = time.monotonic()
        self.lock = threading.Lock()

    def acquire(self):
        while True:
            with self.lock:
                now = time.monotonic()
                self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.refill_per_sec)
                self.last = now
                if self.tokens >= 1:
                    self.tokens -= 1
                    return
            time.sleep(0.05)
```

Also bound concurrency with a semaphore and watch your **token-per-minute** budget for big requests.

## SDK built-in retries

The official SDK retries transient errors. Configure timeout/retries where supported:

```python
from mistralai import Mistral
import os

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"], timeout_ms=60000)
```

## Best practices

- **Always set timeouts.**
- **Cap total retries** and wall-clock time.
- **Add jitter** to avoid thundering herds.
- **Queue** bursty/background work; use the [Batch API](../02-api-reference/07-files-and-batch.md) for large volumes.
- **Monitor 429 rates**; throttle harder or upgrade plan if they rise.

## Related

- [Errors & rate limits](../02-api-reference/15-errors-and-rate-limits.md)
- [Reliability & fallback](03-reliability-and-fallback.md)
- [Cost control](01-cost-control.md)
