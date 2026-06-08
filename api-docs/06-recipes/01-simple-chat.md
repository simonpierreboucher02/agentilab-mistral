# Recipe: Simple Chat

> A complete CLI chatbot with conversation memory and streaming, in Python and JavaScript.

## Python (official SDK)

```python
import os
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])
messages = [{"role": "system", "content": "You are a friendly, concise assistant."}]

print("Chat with Mistral (Ctrl-C to quit)\n")
while True:
    try:
        user = input("you> ").strip()
    except (EOFError, KeyboardInterrupt):
        break
    if not user:
        continue
    messages.append({"role": "user", "content": user})

    print("mistral> ", end="", flush=True)
    reply = ""
    for event in client.chat.stream(model="mistral-small-latest", messages=messages):
        piece = event.data.choices[0].delta.content
        if piece:
            reply += piece
            print(piece, end="", flush=True)
    print("\n")
    messages.append({"role": "assistant", "content": reply})
```

## JavaScript (Node, fetch)

```javascript
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const rl = readline.createInterface({ input, output });
const messages = [{ role: "system", content: "You are a friendly, concise assistant." }];

console.log("Chat with Mistral (Ctrl-C to quit)\n");

while (true) {
  const user = (await rl.question("you> ")).trim();
  if (!user) continue;
  messages.push({ role: "user", content: user });

  const resp = await fetch("https://api.mistral.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model: "mistral-small-latest", messages, stream: true }),
  });

  process.stdout.write("mistral> ");
  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "", reply = "";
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
      const delta = JSON.parse(data).choices[0].delta.content;
      if (delta) { reply += delta; process.stdout.write(delta); }
    }
  }
  console.log("\n");
  messages.push({ role: "assistant", content: reply });
}
```

## Enhancements

- **Trim history** to control cost ([Cost control](../05-production-patterns/01-cost-control.md)).
- **System persona:** edit the system prompt.
- **Retries:** wrap calls for resilience ([Rate limits & retries](../05-production-patterns/02-rate-limits-and-retries.md)).
- **Quality:** switch to `mistral-large-latest` for harder questions.

## Related

- [Your first request](../01-getting-started/03-first-request.md)
- [Streaming](../02-api-reference/10-streaming.md)
- [Code completion recipe](02-code-completion.md)
