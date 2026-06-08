# Recipe: Structured Extraction

> Turn unstructured text into validated, typed JSON using `response_format` JSON Schema.

## Python with Pydantic

```python
import os, json
from pydantic import BaseModel
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

class Address(BaseModel):
    city: str
    country: str

class Contact(BaseModel):
    name: str
    role: str
    email: str | None = None
    address: Address

TEXT = """
Maria Gomez is the Head of Engineering at Acme Corp, based in Madrid, Spain.
Reach her at maria.gomez@acme.example.
"""

resp = client.chat.complete(
    model="mistral-small-latest",
    temperature=0,
    messages=[
        {"role": "system", "content": "Extract the contact as JSON matching the schema."},
        {"role": "user", "content": TEXT},
    ],
    response_format={
        "type": "json_schema",
        "json_schema": {"name": "contact", "strict": True, "schema": Contact.model_json_schema()},
    },
)
print(Contact.model_validate_json(resp.choices[0].message.content))
```

## Plain JSON Schema

```python
schema = {
    "type": "object",
    "properties": {
        "title": {"type": "string"},
        "tags": {"type": "array", "items": {"type": "string"}},
        "priority": {"type": "string", "enum": ["low", "medium", "high"]},
        "due_date": {"type": ["string", "null"]},
    },
    "required": ["title", "tags", "priority"],
    "additionalProperties": False,
}

resp = client.chat.complete(
    model="mistral-small-latest",
    temperature=0,
    messages=[
        {"role": "system", "content": "Extract a task object as JSON."},
        {"role": "user", "content": "URGENT: Ship the billing fix by Friday. #backend #payments"},
    ],
    response_format={"type": "json_schema",
                     "json_schema": {"name": "task", "strict": True, "schema": schema}},
)
print(json.loads(resp.choices[0].message.content))
```

## Batch extraction

```python
def extract(text, schema, name):
    resp = client.chat.complete(
        model="mistral-small-latest",
        temperature=0,
        messages=[
            {"role": "system", "content": f"Extract a {name} as JSON matching the schema."},
            {"role": "user", "content": text},
        ],
        response_format={"type": "json_schema",
                         "json_schema": {"name": name, "strict": True, "schema": schema}},
    )
    return json.loads(resp.choices[0].message.content)

sentiment_schema = {
    "type": "object",
    "properties": {"sentiment": {"type": "string", "enum": ["positive", "negative", "neutral"]},
                   "confidence": {"type": "number"}},
    "required": ["sentiment", "confidence"],
    "additionalProperties": False,
}
for r in ["Loved it!", "Terrible, never again."]:
    print(extract(r, sentiment_schema, "sentiment"))
```

> **Tip:** For large batches, use the [Batch API](../02-api-reference/07-files-and-batch.md) to cut cost ~50%.

## TypeScript

```typescript
import { Mistral } from "@mistralai/mistralai";

const client = new Mistral({ apiKey: process.env.MISTRAL_API_KEY });

interface Product { name: string; price: number; in_stock: boolean; }

const resp = await client.chat.complete({
  model: "mistral-small-latest",
  temperature: 0,
  messages: [{ role: "user", content: "The Widget Pro costs $49.99 and is in stock." }],
  responseFormat: {
    type: "json_schema",
    jsonSchema: {
      name: "product",
      strict: true,
      schema: {
        type: "object",
        properties: { name: { type: "string" }, price: { type: "number" }, in_stock: { type: "boolean" } },
        required: ["name", "price", "in_stock"],
        additionalProperties: false,
      },
    },
  },
});

const raw = resp.choices?.[0]?.message?.content;
const product: Product = JSON.parse(typeof raw === "string" ? raw : "{}");
console.log(product);
```

## Best practices

- **`temperature: 0`** for deterministic extraction.
- **`strict: true`** + `additionalProperties: false`.
- **`enum`** for categorical fields; allow `null` for optional ones.
- **Validate** parsed objects in code.
- Combine with [vision](03-vision-image-understanding.md) or [OCR](04-ocr-document.md) for image/document inputs.

## Related

- [Structured outputs](../02-api-reference/09-structured-outputs.md)
- [OCR recipe](04-ocr-document.md)
- [Common parameters](../02-api-reference/14-common-parameters.md)
