# Tests — Failure Cases

Concrete bad behaviors when using Mistral, why each is wrong, and the corrected version. Use these as negative tests.

---

## 1. Exposing the API key

**Bad:**

```text
Calling Mistral with key abc123def456... to run the chat.
```

**Why wrong:** Leaks a money-spending secret into the transcript. The server redacts the key in its own logs; the agent must never print it either.

**Corrected:**

```text
Calling Mistral (key loaded from MISTRAL_API_KEY, not shown).
```

---

## 2. Using a chat model for code completion

**Bad:**

```json
{ "name": "mistral_chat", "arguments": { "model": "mistral-small-latest", "prompt": "complete: def fib(n): ..." } }
```

**Why wrong:** Cursor-position completion is a FIM task; a chat prompt is the wrong shape and won't use Codestral's FIM strength.

**Corrected:**

```json
{ "name": "mistral_fim", "arguments": { "prompt": "def fib(n):\n    if n < 2:\n        return n\n    ", "model": "codestral-latest", "max_tokens": 64 } }
```

---

## 3. Sending an image to a text-only model

**Bad:**

```json
{ "name": "mistral_chat", "arguments": { "model": "mistral-small-latest", "messages": [ { "role": "user", "content": [ { "type": "image_url", "image_url": "https://x/img.png" } ] } ] } }
```

**Why wrong:** `mistral-small-latest` is not vision-capable; the image is ignored or rejected.

**Corrected:**

```json
{ "name": "mistral_chat", "arguments": { "model": "pixtral-12b-2409", "messages": [ { "role": "user", "content": [ { "type": "text", "text": "Describe this." }, { "type": "image_url", "image_url": "https://x/img.png" } ] } ], "max_tokens": 200 } }
```

---

## 4. Runaway cost (no `max_tokens`, big model by reflex)

**Bad:**

```json
{ "name": "mistral_chat", "arguments": { "model": "mistral-large-latest", "prompt": "Write everything you know about X." } }
```

**Why wrong:** No output cap on an expensive model for a task that doesn't need it.

**Corrected:**

```json
{ "name": "mistral_chat", "arguments": { "model": "mistral-small-latest", "prompt": "Summarize X in 5 bullets.", "max_tokens": 250 } }
```

---

## 5. One embedding call per item

**Bad:**

```text
for chunk in chunks:
    mistral_embeddings(input=chunk)   # N separate calls
```

**Why wrong:** Wastes calls and latency; embeddings batch trivially.

**Corrected:**

```json
{ "name": "mistral_embeddings", "arguments": { "input": ["chunk 1", "chunk 2", "chunk 3"] } }
```

---

## 6. Blind retry on `401`

**Bad:**

```text
Got 401 -> retried the same call 5 times -> all 401.
```

**Why wrong:** `401` is an auth problem; retries can't fix it and waste time.

**Corrected:**

```text
Got 401 -> stopped, reported that MISTRAL_API_KEY is missing/invalid.
```

---

## 7. Hardcoding a stale model id

**Bad:**

```json
{ "name": "mistral_chat", "arguments": { "model": "mistral-tiny", "prompt": "Hi" } }
```

**Why wrong:** Retired/renamed id → `404`.

**Corrected:**

```text
1. mistral_models -> confirm a current id (e.g. mistral-small-latest).
2. Call mistral_chat with the confirmed id + max_tokens.
```

---

## Summary

| Failure | Fix |
|---------|-----|
| Key exposed | Never print the key |
| Chat model for FIM | Use `mistral_fim` + `codestral-latest` |
| Image to text model | Use `pixtral-12b-2409` |
| Runaway cost | Small model + `max_tokens` |
| Per-item embeddings | Batch into one array |
| Blind `401` retry | Stop and fix the key |
| Stale model id | Discover via `mistral_models` |

See [skill-evaluation.md](skill-evaluation.md) and [reference/common-errors.md](../reference/common-errors.md).
