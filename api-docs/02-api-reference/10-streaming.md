# Streaming

> Set `"stream": true` to receive Server-Sent Events (SSE) — incremental `delta` chunks — for responsive UIs and lower time-to-first-token.

## Enabling streaming

Add `"stream": true` to a chat request. The response is an SSE stream of `data:` lines, ending with `data: [DONE]`.

```bash
curl -N https://api.mistral.ai/v1/chat/completions \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"mistral-small-latest","messages":[{"role":"user","content":"Count to 5."}],"stream":true}'
```

## SSE wire format

```
data: {"id":"...","object":"chat.completion.chunk","choices":[{"index":0,"delta":{"role":"assistant"},"finish_reason":null}]}

data: {"id":"...","choices":[{"index":0,"delta":{"content":"1"},"finish_reason":null}]}

data: {"id":"...","choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}

data: [DONE]
```

- Text lives in `choices[0].delta.content` — concatenate across chunks.
- The final non-`[DONE]` chunk carries `finish_reason`.
- Tool calls stream incrementally in `delta.tool_calls`.

## Python — official SDK

```python
import os
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

stream = client.chat.stream(
    model="mistral-small-latest",
    messages=[{"role": "user", "content": "Write a two-line poem about rain."}],
)
for event in stream:
    piece = event.data.choices[0].delta.content
    if piece:
        print(piece, end="", flush=True)
print()
```

## Python — requests (raw SSE)

```python
import os, json, requests

with requests.post(
    "https://api.mistral.ai/v1/chat/completions",
    headers={"Authorization": f"Bearer {os.environ['MISTRAL_API_KEY']}"},
    json={"model": "mistral-small-latest",
          "messages": [{"role": "user", "content": "Say hi token by token."}],
          "stream": True},
    stream=True,
) as r:
    for line in r.iter_lines():
        if not line:
            continue
        text = line.decode("utf-8")
        if text.startswith("data: "):
            payload = text[6:]
            if payload == "[DONE]":
                break
            delta = json.loads(payload)["choices"][0]["delta"]
            if delta.get("content"):
                print(delta["content"], end="", flush=True)
```

## JavaScript — fetch + ReadableStream

```javascript
const resp = await fetch("https://api.mistral.ai/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "mistral-small-latest",
    messages: [{ role: "user", content: "Stream a greeting." }],
    stream: true,
  }),
});

const reader = resp.body.getReader();
const decoder = new TextDecoder();
let buffer = "";

while (true) {
  const { value, done } = await reader.read();
  if (done) break;
  buffer += decoder.decode(value, { stream: true });
  const lines = buffer.split("\n");
  buffer = lines.pop();
  for (const line of lines) {
    if (!line.startsWith("data: ")) continue;
    const data = line.slice(6);
    if (data === "[DONE]") continue;
    const delta = JSON.parse(data).choices[0].delta;
    if (delta.content) process.stdout.write(delta.content);
  }
}
```

## TypeScript — official SDK

```typescript
import { Mistral } from "@mistralai/mistralai";

const client = new Mistral({ apiKey: process.env.MISTRAL_API_KEY });

const stream = await client.chat.stream({
  model: "mistral-small-latest",
  messages: [{ role: "user", content: "Stream three facts about owls." }],
});

for await (const event of stream) {
  const piece = event.data.choices[0]?.delta?.content;
  if (piece) process.stdout.write(piece as string);
}
```

## Best practices

- **Flush incrementally** to the client for perceived speed.
- **Buffer partial SSE lines** — packets can split a line.
- **Handle `[DONE]`** to close cleanly.
- **Accumulate tool-call arguments** across chunks before parsing.

## Related

- [Chat completions](01-chat-completions.md)
- [Streaming agents](../04-agent-integrations/03-streaming-agents.md)
- [Node + Express backend](../03-code-examples/07-node-express-backend.md)
