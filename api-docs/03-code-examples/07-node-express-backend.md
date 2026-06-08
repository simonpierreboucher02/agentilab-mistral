# Node + Express Backend

> A production-style Express backend that proxies Mistral — keeping your key server-side and exposing chat and streaming endpoints.

## Why a backend proxy?

- **Keep the key secret** (never ship it to the browser).
- **Control & observe** (auth, rate limiting, logging, cost tracking).
- **Shape the API** to your app's needs.

## Install

```bash
npm install express @mistralai/mistralai
export MISTRAL_API_KEY="your-key"
```

## Server (JavaScript, ESM)

```javascript
// server.mjs
import express from "express";
import { Mistral } from "@mistralai/mistralai";

const app = express();
app.use(express.json());

const client = new Mistral({ apiKey: process.env.MISTRAL_API_KEY });

// --- Non-streaming chat ---
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, model = "mistral-small-latest", temperature } = req.body;
    if (!Array.isArray(messages)) {
      return res.status(400).json({ error: "messages must be an array" });
    }
    const resp = await client.chat.complete({ model, messages, temperature });
    res.json({
      content: resp.choices[0].message.content,
      usage: resp.usage,
    });
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: "upstream error" });
  }
});

// --- Streaming chat (SSE to the browser) ---
app.post("/api/chat/stream", async (req, res) => {
  const { messages, model = "mistral-small-latest" } = req.body;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const stream = await client.chat.stream({ model, messages });
    for await (const event of stream) {
      const piece = event.data.choices[0]?.delta?.content;
      if (piece) res.write(`data: ${JSON.stringify({ delta: piece })}\n\n`);
    }
    res.write("data: [DONE]\n\n");
  } catch (err) {
    console.error(err);
    res.write(`data: ${JSON.stringify({ error: "upstream error" })}\n\n`);
  } finally {
    res.end();
  }
});

app.listen(3000, () => console.log("Listening on http://localhost:3000"));
```

## Test it

```bash
curl http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Hello!"}]}'

curl -N http://localhost:3000/api/chat/stream \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Count to five."}]}'
```

## Browser client (consume the stream)

```javascript
const resp = await fetch("/api/chat/stream", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ messages: [{ role: "user", content: "Tell me a joke." }] }),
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
    const { delta } = JSON.parse(data);
    if (delta) document.getElementById("out").textContent += delta;
  }
}
```

## Production hardening

| Concern | Add |
|---------|-----|
| Auth | Require your own session/API token before proxying. |
| Rate limiting | `express-rate-limit` per user/IP. |
| Validation | Validate `messages` and cap `max_tokens`. |
| Cost tracking | Log `usage.total_tokens` per request/user. |
| Retries | Backoff for 429/5xx. |
| Timeouts | Set timeouts; handle client disconnects. |
| CORS | Restrict to your frontend origin. |
| Moderation | Optionally gate inputs with `/v1/moderations`. |

See [Cost control](../05-production-patterns/01-cost-control.md), [Rate limits & retries](../05-production-patterns/02-rate-limits-and-retries.md), [Security & keys](../05-production-patterns/04-security-and-keys.md).

## Related

- [Streaming](../02-api-reference/10-streaming.md)
- [TypeScript examples](04-typescript-examples.md)
- [Streaming agents](../04-agent-integrations/03-streaming-agents.md)
