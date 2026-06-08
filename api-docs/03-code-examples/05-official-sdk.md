# Official SDK (mistralai)

> Mistral ships official `mistralai` SDKs for Python and TypeScript that wrap the REST API with auth, retries, streaming, and typed methods.

## Install

```bash
# Python
pip install mistralai

# Node / TypeScript
npm install @mistralai/mistralai
```

## Initialize

```python
# Python
import os
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])
```

```typescript
// TypeScript
import { Mistral } from "@mistralai/mistralai";

const client = new Mistral({ apiKey: process.env.MISTRAL_API_KEY });
```

## Method map

| Task | Python | TypeScript |
|------|--------|------------|
| Chat | `client.chat.complete(...)` | `client.chat.complete({...})` |
| Chat (stream) | `client.chat.stream(...)` | `client.chat.stream({...})` |
| FIM | `client.fim.complete(...)` | `client.fim.complete({...})` |
| Embeddings | `client.embeddings.create(...)` | `client.embeddings.create({...})` |
| Models | `client.models.list()` | `client.models.list()` |
| OCR | `client.ocr.process(...)` | `client.ocr.process({...})` |
| Moderation | `client.classifiers.moderate(...)` | `client.classifiers.moderate({...})` |
| Files | `client.files.upload(...)` | `client.files.upload({...})` |
| Batch | `client.batch.jobs.create(...)` | `client.batch.jobs.create({...})` |
| Fine-tune | `client.fine_tuning.jobs.create(...)` | `client.fineTuning.jobs.create({...})` |
| Agents (beta) | `client.beta.agents.create(...)` | `client.beta.agents.create({...})` |

> **Note:** Method/option names can vary slightly across SDK versions. The TypeScript SDK uses camelCase options (`maxTokens`, `responseFormat`); Python uses snake_case. Always check the installed version's typings.

## Chat

```python
resp = client.chat.complete(
    model="mistral-small-latest",
    messages=[{"role": "user", "content": "Hello!"}],
    max_tokens=200,
    temperature=0.3,
)
print(resp.choices[0].message.content)
print(resp.usage.total_tokens)
```

## Streaming

```python
stream = client.chat.stream(
    model="mistral-small-latest",
    messages=[{"role": "user", "content": "Stream a greeting."}],
)
for event in stream:
    piece = event.data.choices[0].delta.content
    if piece:
        print(piece, end="", flush=True)
```

## Built-in retries & timeout

The SDK retries transient errors. Configure where supported:

```python
from mistralai import Mistral
import os

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"], timeout_ms=60000)
```

## Why use the official SDK?

- **Full native coverage** — FIM, OCR, batch, agents, fine-tuning (not just chat).
- **Typed** request/response objects.
- **Auth, retries, streaming** handled for you.
- **Maintained** alongside API changes.

> For drop-in chat against existing OpenAI code, see [OpenAI SDK compatibility](06-openai-sdk-compatibility.md) — but prefer the official SDK for Mistral-specific endpoints.

## Related

- [Python examples](02-python-examples.md)
- [TypeScript examples](04-typescript-examples.md)
- [OpenAI SDK compatibility](06-openai-sdk-compatibility.md)
