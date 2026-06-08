# TypeScript Examples

> Typed Mistral recipes using the official `@mistralai/mistralai` SDK and `fetch`.

## Setup

```bash
npm install @mistralai/mistralai
npm install -D typescript @types/node
```

```typescript
import { Mistral } from "@mistralai/mistralai";

const client = new Mistral({ apiKey: process.env.MISTRAL_API_KEY });
```

## Basic chat

```typescript
const resp = await client.chat.complete({
  model: "mistral-small-latest",
  messages: [{ role: "user", content: "Explain generics in one sentence." }],
});
console.log(resp.choices?.[0]?.message?.content);
```

## Typed helper

```typescript
async function mistral(prompt: string, model = "mistral-small-latest"): Promise<string> {
  const resp = await client.chat.complete({
    model,
    messages: [{ role: "user", content: prompt }],
  });
  const content = resp.choices?.[0]?.message?.content;
  return typeof content === "string" ? content : "";
}

console.log(await mistral("Hi!"));
```

## Streaming

```typescript
const stream = await client.chat.stream({
  model: "mistral-small-latest",
  messages: [{ role: "user", content: "Stream three facts." }],
});

for await (const event of stream) {
  const piece = event.data.choices[0]?.delta?.content;
  if (piece) process.stdout.write(piece as string);
}
console.log();
```

## Structured output with type safety

```typescript
interface Person {
  name: string;
  age: number;
  email: string;
}

const resp = await client.chat.complete({
  model: "mistral-small-latest",
  temperature: 0,
  messages: [{ role: "user", content: "Extract: Carol, 35, carol@example.com" }],
  responseFormat: {
    type: "json_schema",
    jsonSchema: {
      name: "person",
      strict: true,
      schema: {
        type: "object",
        properties: {
          name: { type: "string" },
          age: { type: "integer" },
          email: { type: "string" },
        },
        required: ["name", "age", "email"],
        additionalProperties: false,
      },
    },
  },
});

const raw = resp.choices?.[0]?.message?.content;
const person: Person = JSON.parse(typeof raw === "string" ? raw : "{}");
console.log(person);
```

> **Note:** The official SDK uses camelCase option names (`responseFormat`, `jsonSchema`, `maxTokens`). The raw REST API uses snake_case (`response_format`, `json_schema`, `max_tokens`).

## Codestral FIM

```typescript
const resp = await client.fim.complete({
  model: "codestral-latest",
  prompt: "def fib(n):\n    ",
  suffix: "\n\nprint(fib(10))",
});
console.log(resp.choices?.[0]?.message?.content);
```

## Raw fetch with typed response

```typescript
interface ChatResponse {
  choices: { message: { content: string } }[];
  usage: { total_tokens: number };
}

async function rawChat(prompt: string): Promise<ChatResponse> {
  const r = await fetch("https://api.mistral.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model: "mistral-small-latest", messages: [{ role: "user", content: prompt }] }),
  });
  if (!r.ok) throw new Error(`Mistral ${r.status}: ${await r.text()}`);
  return r.json() as Promise<ChatResponse>;
}

const data = await rawChat("Hello!");
console.log(data.choices[0].message.content, "tokens:", data.usage.total_tokens);
```

## Related

- [JavaScript examples](03-javascript-examples.md)
- [Official SDK](05-official-sdk.md)
- [Node + Express backend](07-node-express-backend.md)
