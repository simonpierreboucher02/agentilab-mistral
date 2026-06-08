# Reliability & Fallback

> Keep your app responsive when Mistral is slow, rate-limited, or unavailable: timeouts, retries, circuit breakers, model/provider fallback, and caching.

## Layered defenses

1. **Timeouts** — never block forever.
2. **Retries with backoff** — recover from 429/5xx ([details](02-rate-limits-and-retries.md)).
3. **Circuit breaker** — stop hammering a failing dependency.
4. **Fallback** — alternate model or provider.
5. **Caching** — serve known answers.
6. **Graceful degradation** — partial beats error.

## Timeouts

```python
from mistralai import Mistral
import os

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"], timeout_ms=60000)
```

## Model fallback (within Mistral)

```python
MODELS = ["mistral-large-latest", "mistral-small-latest"]

def chat_with_model_fallback(messages, **kwargs):
    last = None
    for model in MODELS:
        try:
            return client.chat.complete(model=model, messages=messages, **kwargs)
        except Exception as e:
            last = e
    raise last
```

## Provider fallback (Mistral ↔ OpenAI-compatible)

Because Mistral's chat shape is OpenAI-style, you can fail over via the OpenAI SDK:

```python
from openai import OpenAI
import os

primary = OpenAI(api_key=os.environ["MISTRAL_API_KEY"], base_url="https://api.mistral.ai/v1")
backup  = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))

def chat_failover(messages, **kwargs):
    try:
        return primary.chat.completions.create(model="mistral-small-latest", messages=messages, **kwargs)
    except Exception:
        return backup.chat.completions.create(model="gpt-4o", messages=messages, **kwargs)
```

> **Note:** Validate that fallback output meets your format/quality expectations.

## Circuit breaker

```python
import time

class CircuitBreaker:
    def __init__(self, threshold=5, cooldown=30):
        self.threshold, self.cooldown = threshold, cooldown
        self.failures, self.open_until = 0, 0.0

    def allow(self):
        return time.monotonic() >= self.open_until

    def record(self, ok):
        if ok:
            self.failures = 0
        else:
            self.failures += 1
            if self.failures >= self.threshold:
                self.open_until = time.monotonic() + self.cooldown
```

## Response caching

```python
import hashlib, json

cache = {}

def cache_key(model, messages, **kwargs):
    blob = json.dumps({"model": model, "messages": messages, **kwargs}, sort_keys=True)
    return hashlib.sha256(blob.encode()).hexdigest()

def cached_chat(messages, model="mistral-small-latest", **kwargs):
    key = cache_key(model, messages, **kwargs)
    if key in cache:
        return cache[key]
    resp = client.chat.complete(model=model, messages=messages, **kwargs)
    cache[key] = resp
    return resp
```

Use Redis/Memcached with a TTL in production.

## Graceful degradation

- Return a cached or canned answer.
- Drop optional vision/tools and retry text-only.
- Use a cheaper model with lower `max_tokens` for a best-effort reply.
- Queue for async processing and inform the user.

## Reliability checklist

- [ ] Timeouts on every call (incl. streaming).
- [ ] Backoff + jitter for 429/5xx.
- [ ] Circuit breaker around the dependency.
- [ ] Model and/or provider fallback.
- [ ] Caching for repeatable prompts.
- [ ] Degradation path that never 500s the user.

## Related

- [Rate limits & retries](02-rate-limits-and-retries.md)
- [Errors & rate limits](../02-api-reference/15-errors-and-rate-limits.md)
- [Comparison](../00-overview/05-comparison.md)
