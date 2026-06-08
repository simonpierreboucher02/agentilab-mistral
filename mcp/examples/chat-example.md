# Example — Chat with Mistral

Calling `mistral_chat` for plain chat, structured output, and vision (Pixtral).

---

## Goal

Generate a short answer with the default model `mistral-small-latest`, then show JSON-mode and vision variants.

## Basic chat (prompt shorthand)

```json
{
  "name": "mistral_chat",
  "arguments": {
    "prompt": "In two sentences, what is the Model Context Protocol?",
    "system": "You are a concise technical assistant.",
    "max_tokens": 120,
    "temperature": 0.3
  }
}
```

- `prompt` — a single user message (no need to build a `messages` array).
- `system` — optional system instruction.
- `max_tokens` — caps output cost. **Always set it** (default is `1024`).

### Output

```json
{
  "id": "cmpl-9a2f",
  "model": "mistral-small-latest",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "The Model Context Protocol (MCP) is an open standard that lets AI applications connect to external tools and data through a uniform interface. It standardizes how models discover and call capabilities, replacing one-off integrations."
      },
      "finish_reason": "stop"
    }
  ],
  "usage": { "prompt_tokens": 29, "completion_tokens": 44, "total_tokens": 73 }
}
```

---

## Structured output (JSON mode)

Force JSON output with `response_format`.

```json
{
  "name": "mistral_chat",
  "arguments": {
    "model": "mistral-large-latest",
    "prompt": "Extract name and age from: 'Ada is 36.' Return JSON.",
    "response_format": { "type": "json_object" },
    "max_tokens": 60
  }
}
```

For a strict schema, use `{ "type": "json_schema", "json_schema": { ... } }`.

---

## Vision variant (Pixtral)

Use `pixtral-12b-2409` and pass an image as an `image_url` content part inside a message.

```json
{
  "name": "mistral_chat",
  "arguments": {
    "model": "pixtral-12b-2409",
    "messages": [
      { "role": "user", "content": [
        { "type": "text", "text": "Describe this image and read any visible text." },
        { "type": "image_url", "image_url": "https://example.com/sign.jpg" }
      ] }
    ],
    "max_tokens": 250
  }
}
```

> Only vision-capable models (e.g. `pixtral-12b-2409`) accept image parts. Confirm via `mistral_models`.

---

## Tool calling

Pass OpenAI-style `tools` + `tool_choice` to let the model request a function call.

```json
{
  "name": "mistral_chat",
  "arguments": {
    "model": "mistral-large-latest",
    "messages": [ { "role": "user", "content": "What's the weather in Paris?" } ],
    "tools": [
      {
        "type": "function",
        "function": {
          "name": "get_weather",
          "description": "Get current weather for a city",
          "parameters": { "type": "object", "properties": { "city": { "type": "string" } }, "required": ["city"] }
        }
      }
    ],
    "tool_choice": "auto",
    "max_tokens": 150
  }
}
```

---

## Cite the result

After success, report: model id used (`mistral-small-latest`) and tokens (`73 total`).

See [Tools Reference](../docs/03-tools-reference.md) and [Agent Usage](../docs/06-agent-usage.md).
