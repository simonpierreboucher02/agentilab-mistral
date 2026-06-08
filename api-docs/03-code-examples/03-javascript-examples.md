# JavaScript Examples

> Runnable JavaScript (Node.js, ESM) recipes using built-in `fetch`. All read `process.env.MISTRAL_API_KEY`.

## Setup

```bash
export MISTRAL_API_KEY="your-key"
```

Node 18+ has global `fetch`. Use `"type": "module"` in `package.json` (or `.mjs`).

## Basic chat

```javascript
const resp = await fetch("https://api.mistral.ai/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "mistral-small-latest",
    messages: [{ role: "user", content: "Explain closures in one sentence." }],
  }),
});
const data = await resp.json();
console.log(data.choices[0].message.content);
```

## Reusable helper

```javascript
async function mistral(messages, options = {}) {
  const resp = await fetch("https://api.mistral.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model: "mistral-small-latest", messages, ...options }),
  });
  if (!resp.ok) throw new Error(`Mistral ${resp.status}: ${await resp.text()}`);
  return resp.json();
}

const out = await mistral([{ role: "user", content: "Hi!" }], { temperature: 0.5 });
console.log(out.choices[0].message.content);
```

## Streaming

```javascript
const resp = await fetch("https://api.mistral.ai/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "mistral-small-latest",
    messages: [{ role: "user", content: "Stream a haiku." }],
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
    const payload = line.slice(6);
    if (payload === "[DONE]") continue;
    const delta = JSON.parse(payload).choices[0].delta;
    if (delta.content) process.stdout.write(delta.content);
  }
}
console.log();
```

## Codestral FIM

```javascript
const r = await fetch("https://api.mistral.ai/v1/fim/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "codestral-latest",
    prompt: "function add(a, b) {\n  return ",
    suffix: "\n}",
  }),
});
console.log((await r.json()).choices[0].message.content);
```

## Vision

```javascript
const data = await mistral([{
  role: "user",
  content: [
    { type: "text", text: "Describe this image." },
    { type: "image_url", image_url: "https://example.com/photo.jpg" },
  ],
}], { model: "pixtral-12b-latest" });
console.log(data.choices[0].message.content);
```

## Embeddings

```javascript
const r = await fetch("https://api.mistral.ai/v1/embeddings", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ model: "mistral-embed", input: ["hello", "world"] }),
});
const { data } = await r.json();
console.log(data.length, "vectors of dim", data[0].embedding.length);
```

## Using the official SDK

```bash
npm install @mistralai/mistralai
```

```javascript
import { Mistral } from "@mistralai/mistralai";

const client = new Mistral({ apiKey: process.env.MISTRAL_API_KEY });
const resp = await client.chat.complete({
  model: "mistral-small-latest",
  messages: [{ role: "user", content: "Hello from the SDK!" }],
});
console.log(resp.choices[0].message.content);
```

## Related

- [TypeScript examples](04-typescript-examples.md)
- [Official SDK](05-official-sdk.md)
- [Node + Express backend](07-node-express-backend.md)
