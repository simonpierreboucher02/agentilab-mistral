# Python Examples

> Runnable Python recipes using both `requests` and the official `mistralai` SDK.

## Install

```bash
pip install mistralai requests python-dotenv numpy
```

```python
import os
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])
```

## Basic chat (SDK)

```python
resp = client.chat.complete(
    model="mistral-small-latest",
    messages=[{"role": "user", "content": "Explain recursion in one sentence."}],
)
print(resp.choices[0].message.content)
```

## Basic chat (requests)

```python
import os, requests

r = requests.post(
    "https://api.mistral.ai/v1/chat/completions",
    headers={"Authorization": f"Bearer {os.environ['MISTRAL_API_KEY']}"},
    json={"model": "mistral-small-latest", "messages": [{"role": "user", "content": "Hi"}]},
)
r.raise_for_status()
print(r.json()["choices"][0]["message"]["content"])
```

## Multi-turn

```python
messages = [{"role": "system", "content": "You are a helpful tutor."}]

def ask(text):
    messages.append({"role": "user", "content": text})
    r = client.chat.complete(model="mistral-small-latest", messages=messages)
    reply = r.choices[0].message.content
    messages.append({"role": "assistant", "content": reply})
    return reply

print(ask("What is a derivative?"))
print(ask("Give an example."))
```

## Streaming

```python
stream = client.chat.stream(
    model="mistral-small-latest",
    messages=[{"role": "user", "content": "Write a short story opening."}],
)
for event in stream:
    piece = event.data.choices[0].delta.content
    if piece:
        print(piece, end="", flush=True)
print()
```

## Codestral FIM

```python
resp = client.fim.complete(
    model="codestral-latest",
    prompt="def is_prime(n):\n    ",
    suffix="\n\nassert is_prime(7)",
)
print(resp.choices[0].message.content)
```

## Vision (Pixtral)

```python
import base64

with open("diagram.png", "rb") as f:
    b64 = base64.b64encode(f.read()).decode()

resp = client.chat.complete(
    model="pixtral-12b-latest",
    messages=[{
        "role": "user",
        "content": [
            {"type": "text", "text": "Explain this diagram."},
            {"type": "image_url", "image_url": f"data:image/png;base64,{b64}"},
        ],
    }],
)
print(resp.choices[0].message.content)
```

## Embeddings

```python
resp = client.embeddings.create(model="mistral-embed", inputs=["hello", "world"])
print(len(resp.data), "vectors of dim", len(resp.data[0].embedding))
```

## Structured output (Pydantic)

```python
from pydantic import BaseModel

class Invoice(BaseModel):
    number: str
    total: float
    currency: str

resp = client.chat.complete(
    model="mistral-small-latest",
    temperature=0,
    messages=[{"role": "user", "content": "Invoice #A-42, total 199.99 USD."}],
    response_format={
        "type": "json_schema",
        "json_schema": {"name": "invoice", "strict": True, "schema": Invoice.model_json_schema()},
    },
)
print(Invoice.model_validate_json(resp.choices[0].message.content))
```

## Function calling (full loop)

```python
import json

tools = [{
    "type": "function",
    "function": {
        "name": "add",
        "description": "Add two numbers.",
        "parameters": {"type": "object",
                       "properties": {"a": {"type": "number"}, "b": {"type": "number"}},
                       "required": ["a", "b"]},
    },
}]

def add(a, b):
    return a + b

messages = [{"role": "user", "content": "What is 21 plus 21?"}]
resp = client.chat.complete(model="mistral-large-latest", messages=messages, tools=tools)
msg = resp.choices[0].message

if msg.tool_calls:
    messages.append(msg)
    for call in msg.tool_calls:
        args = json.loads(call.function.arguments)
        messages.append({"role": "tool", "tool_call_id": call.id,
                         "name": call.function.name, "content": str(add(**args))})
    final = client.chat.complete(model="mistral-large-latest", messages=messages, tools=tools)
    print(final.choices[0].message.content)
```

## List models

```python
for m in client.models.list().data:
    print(m.id)
```

## Robust wrapper with retries

```python
import time, random

def chat(messages, model="mistral-small-latest", **kwargs):
    for attempt in range(5):
        try:
            return client.chat.complete(model=model, messages=messages, **kwargs)
        except Exception as e:
            status = getattr(e, "status_code", None)
            if status in (429, 500, 502, 503, 504):
                time.sleep((2 ** attempt) + random.random())
                continue
            raise
    raise RuntimeError("retries exhausted")
```

## Related

- [JavaScript examples](03-javascript-examples.md)
- [Official SDK](05-official-sdk.md)
- [Errors & rate limits](../02-api-reference/15-errors-and-rate-limits.md)
