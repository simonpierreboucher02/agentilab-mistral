# Structured Outputs & JSON Mode

> Force Mistral to return valid JSON with `response_format` — either a strict JSON Schema or free-form JSON object (JSON mode).

## Two modes

| Mode | `response_format.type` | Guarantee |
|------|------------------------|-----------|
| **JSON Schema** | `json_schema` | Output validates against your schema. |
| **JSON object (JSON mode)** | `json_object` | Output is valid JSON (no schema enforcement). |

## JSON mode

```python
import os, json
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

resp = client.chat.complete(
    model="mistral-small-latest",
    messages=[
        {"role": "system", "content": "Respond ONLY with JSON: {\"sentiment\": \"...\", \"score\": 0..1}."},
        {"role": "user", "content": "I love this product!"},
    ],
    response_format={"type": "json_object"},
)
print(json.loads(resp.choices[0].message.content))
```

> **Note:** In JSON mode, instruct the model in the prompt to produce JSON and describe the desired shape.

## JSON Schema

```python
schema = {
    "type": "object",
    "properties": {
        "name": {"type": "string"},
        "age": {"type": "integer"},
        "email": {"type": "string"},
    },
    "required": ["name", "age", "email"],
    "additionalProperties": False,
}

resp = client.chat.complete(
    model="mistral-small-latest",
    messages=[
        {"role": "system", "content": "Extract the person as JSON."},
        {"role": "user", "content": "Jane Doe is 31, jane@example.com."},
    ],
    response_format={
        "type": "json_schema",
        "json_schema": {"name": "person", "strict": True, "schema": schema},
    },
)
print(json.loads(resp.choices[0].message.content))
```

## cURL (JSON Schema)

```bash
curl https://api.mistral.ai/v1/chat/completions \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "mistral-small-latest",
    "messages": [{"role": "user", "content": "Extract: Bob, 40, bob@x.com"}],
    "response_format": {
      "type": "json_schema",
      "json_schema": {
        "name": "person",
        "strict": true,
        "schema": {
          "type": "object",
          "properties": {"name": {"type": "string"}, "age": {"type": "integer"}, "email": {"type": "string"}},
          "required": ["name", "age", "email"],
          "additionalProperties": false
        }
      }
    }
  }'
```

## Pydantic helper

```python
from pydantic import BaseModel

class Person(BaseModel):
    name: str
    age: int
    email: str

resp = client.chat.complete(
    model="mistral-small-latest",
    messages=[{"role": "user", "content": "Sam, 27, sam@example.com"}],
    response_format={
        "type": "json_schema",
        "json_schema": {"name": "person", "strict": True, "schema": Person.model_json_schema()},
    },
)
print(Person.model_validate_json(resp.choices[0].message.content))
```

## Best practices

- **`strict: true`** + `additionalProperties: false` for tight schemas.
- **Low `temperature`** (0–0.3) for deterministic extraction.
- **Still validate** the parsed result in code.
- **Keep schemas flat** where possible.

## Related

- [Structured extraction recipe](../06-recipes/05-structured-extraction.md)
- [Tool use & function calling](08-tool-use-and-function-calling.md)
- [Chat completions](01-chat-completions.md)
