# cURL Examples

> Copy-paste cURL recipes for common Mistral API operations. All use `$MISTRAL_API_KEY`.

## Setup

```bash
export MISTRAL_API_KEY="your-key"
```

## Basic chat

```bash
curl https://api.mistral.ai/v1/chat/completions \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"mistral-small-latest","messages":[{"role":"user","content":"Hello!"}]}'
```

## System prompt + sampling

```bash
curl https://api.mistral.ai/v1/chat/completions \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "mistral-small-latest",
    "messages": [
      {"role": "system", "content": "Answer in pirate slang."},
      {"role": "user", "content": "Tell me about the weather."}
    ],
    "temperature": 0.8,
    "max_tokens": 150
  }'
```

## Streaming

```bash
curl -N https://api.mistral.ai/v1/chat/completions \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"mistral-small-latest","messages":[{"role":"user","content":"Count to ten."}],"stream":true}'
```

## Codestral FIM

```bash
curl https://api.mistral.ai/v1/fim/completions \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"codestral-latest","prompt":"def add(a, b):\n    return ","suffix":"\n"}'
```

## Embeddings

```bash
curl https://api.mistral.ai/v1/embeddings \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"mistral-embed","input":["hello world","bonjour"]}'
```

## Vision (Pixtral)

```bash
curl https://api.mistral.ai/v1/chat/completions \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "pixtral-12b-latest",
    "messages": [{
      "role": "user",
      "content": [
        {"type": "text", "text": "What is in this image?"},
        {"type": "image_url", "image_url": "https://example.com/cat.jpg"}
      ]
    }]
  }'
```

## OCR

```bash
curl https://api.mistral.ai/v1/ocr \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"mistral-ocr-latest","document":{"type":"document_url","document_url":"https://example.com/doc.pdf"}}'
```

## Structured output (JSON Schema)

```bash
curl https://api.mistral.ai/v1/chat/completions \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "mistral-small-latest",
    "messages": [{"role": "user", "content": "Extract: Alice, 29, alice@example.com"}],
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

## Function calling

```bash
curl https://api.mistral.ai/v1/chat/completions \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "mistral-large-latest",
    "messages": [{"role": "user", "content": "Weather in Paris?"}],
    "tools": [{
      "type": "function",
      "function": {
        "name": "get_weather",
        "description": "Get current weather for a city.",
        "parameters": {"type": "object", "properties": {"city": {"type": "string"}}, "required": ["city"]}
      }
    }]
  }'
```

## Moderation

```bash
curl https://api.mistral.ai/v1/moderations \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"mistral-moderation-latest","input":["some text"]}'
```

## List models

```bash
curl https://api.mistral.ai/v1/models -H "Authorization: Bearer $MISTRAL_API_KEY"
```

## Tips

- Pipe to `jq`: `... | jq .`
- Extract text: `... | jq -r '.choices[0].message.content'`
- Use `-N` for streaming.

## Related

- [Python examples](02-python-examples.md)
- [JavaScript examples](03-javascript-examples.md)
- [All endpoints](../02-api-reference/16-all-endpoints.md)
