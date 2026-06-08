# Authentication

> Authenticate every Mistral API call with a bearer token, in four languages.

## The one rule

```
Authorization: Bearer $MISTRAL_API_KEY
```

Header-only. No query-param or cookie auth.

## cURL

```bash
curl https://api.mistral.ai/v1/chat/completions \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"mistral-small-latest","messages":[{"role":"user","content":"Hi"}]}'
```

## Python — official SDK

```python
import os
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])
```

## Python — requests

```python
import os, requests

resp = requests.post(
    "https://api.mistral.ai/v1/chat/completions",
    headers={"Authorization": f"Bearer {os.environ['MISTRAL_API_KEY']}",
             "Content-Type": "application/json"},
    json={"model": "mistral-small-latest", "messages": [{"role": "user", "content": "Hi"}]},
)
print(resp.json())
```

## JavaScript — official SDK

```javascript
import { Mistral } from "@mistralai/mistralai";

const client = new Mistral({ apiKey: process.env.MISTRAL_API_KEY });
```

## JavaScript — fetch

```javascript
const resp = await fetch("https://api.mistral.ai/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "mistral-small-latest",
    messages: [{ role: "user", content: "Hi" }],
  }),
});
console.log(await resp.json());
```

## Verifying auth

```bash
curl https://api.mistral.ai/v1/models -H "Authorization: Bearer $MISTRAL_API_KEY"
```

## Auth errors

| Status | Cause | Fix |
|--------|-------|-----|
| `401` | Missing/invalid key | Check the header and value. |
| `403` | Forbidden | Check plan/permissions. |

## Pitfalls checklist

- ✅ `Bearer ` prefix with one space.
- ✅ No leaked quotes/whitespace in the value.
- ✅ Correct base URL with `/v1`.
- ❌ Never put the key in a URL or browser bundle.

## Next steps

- [Your first request](03-first-request.md)
- [Environment variables](04-environment-variables.md)
- [Security & keys](../05-production-patterns/04-security-and-keys.md)
