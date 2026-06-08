# Your First Request

> Send a chat completion to Mistral in cURL, Python, JavaScript, and TypeScript — then read the response.

## Prerequisites

- `MISTRAL_API_KEY` exported ([create one](01-create-account-and-api-key.md)).
- Base URL: `https://api.mistral.ai/v1`.
- Model: `mistral-small-latest`.

## cURL

```bash
curl https://api.mistral.ai/v1/chat/completions \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "mistral-small-latest",
    "messages": [
      {"role": "system", "content": "You are a helpful, concise assistant."},
      {"role": "user", "content": "One fun fact about the ocean."}
    ]
  }'
```

## Python — official SDK

```python
import os
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

resp = client.chat.complete(
    model="mistral-small-latest",
    messages=[
        {"role": "system", "content": "You are a helpful, concise assistant."},
        {"role": "user", "content": "One fun fact about the ocean."},
    ],
)
print(resp.choices[0].message.content)
```

## Python — requests

```python
import os, requests

r = requests.post(
    "https://api.mistral.ai/v1/chat/completions",
    headers={"Authorization": f"Bearer {os.environ['MISTRAL_API_KEY']}"},
    json={
        "model": "mistral-small-latest",
        "messages": [{"role": "user", "content": "One fun fact about the ocean."}],
    },
)
r.raise_for_status()
print(r.json()["choices"][0]["message"]["content"])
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
    messages: [{ role: "user", content: "One fun fact about the ocean." }],
  }),
});
const data = await resp.json();
console.log(data.choices[0].message.content);
```

## TypeScript — official SDK

```typescript
import { Mistral } from "@mistralai/mistralai";

const client = new Mistral({ apiKey: process.env.MISTRAL_API_KEY });

const resp = await client.chat.complete({
  model: "mistral-small-latest",
  messages: [{ role: "user", content: "One fun fact about the ocean." }],
});
console.log(resp.choices[0].message.content);
```

## Reading the response

```json
{
  "id": "...",
  "object": "chat.completion",
  "model": "mistral-small-latest",
  "choices": [
    {"index": 0, "message": {"role": "assistant", "content": "..."}, "finish_reason": "stop"}
  ],
  "usage": {"prompt_tokens": 28, "completion_tokens": 18, "total_tokens": 46}
}
```

- `choices[0].message.content` — the answer.
- `finish_reason` — `stop` (done), `length` (hit cap), `tool_calls` (wants a tool).

## Multi-turn

The API is stateless — resend history each turn:

```python
messages = [{"role": "system", "content": "You are concise."}]

def ask(text):
    messages.append({"role": "user", "content": text})
    r = client.chat.complete(model="mistral-small-latest", messages=messages)
    reply = r.choices[0].message.content
    messages.append({"role": "assistant", "content": reply})
    return reply

print(ask("Capital of Japan?"))
print(ask("Its population?"))
```

## Next steps

- [Common parameters](../02-api-reference/14-common-parameters.md)
- [Streaming](../02-api-reference/10-streaming.md)
- [Chat completions](../02-api-reference/01-chat-completions.md)
