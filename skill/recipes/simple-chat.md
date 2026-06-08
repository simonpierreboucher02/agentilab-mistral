# Recipe — Simple Chat

## Goal

Run a chat completion with the cheap default model and a bounded output, then cite the result.

## When

The default for any text-generation, Q&A, or summarization task. Start here; escalate the model only if quality is insufficient.

## Inputs

| Input | Example |
|-------|---------|
| `model` | `mistral-small-latest` (default) |
| `prompt` or `messages` | The request |
| `system` | Optional instruction |
| `max_tokens` | Output cap (always set) |

## Steps

1. Use `prompt` (+ optional `system`) for a one-shot, or `messages` for multi-turn.
2. Call `mistral_chat` with `model`, the prompt/messages, and `max_tokens`.
3. Read `model` and `usage` from the response.
4. Cite the model id + total tokens.

## Example

```json
{
  "name": "mistral_chat",
  "arguments": {
    "model": "mistral-small-latest",
    "system": "You are concise.",
    "prompt": "Explain idempotency in one sentence.",
    "max_tokens": 80,
    "temperature": 0.3
  }
}
```

**Output:**

```json
{
  "id": "cmpl-1b2c",
  "model": "mistral-small-latest",
  "choices": [
    { "index": 0, "message": { "role": "assistant", "content": "An operation is idempotent if applying it multiple times yields the same result as applying it once." }, "finish_reason": "stop" }
  ],
  "usage": { "prompt_tokens": 18, "completion_tokens": 21, "total_tokens": 39 }
}
```

## Output

A completion plus the model that ran. Report: *"Answered with `mistral-small-latest` (39 tokens)."*

## Multi-turn variant

```json
{
  "name": "mistral_chat",
  "arguments": {
    "messages": [
      { "role": "system", "content": "You are a helpful tutor." },
      { "role": "user", "content": "What is recursion?" },
      { "role": "assistant", "content": "A function calling itself." },
      { "role": "user", "content": "Give a one-line example." }
    ],
    "max_tokens": 60
  }
}
```

## Edge cases

- **Output truncated** → raise `max_tokens`.
- **Need higher quality** → switch `model` to `mistral-medium-latest` or `mistral-large-latest`.
- **Need reasoning** → use `magistral-medium-latest`.
- **`404` model** → confirm the id with `mistral_models`.

## Production notes

- Always set `max_tokens` — the default is `1024`, which may be more than you need.
- Lower `temperature` (`0.2`–`0.4`) for factual tasks; raise for creative ones.

See [reference/parameters.md](../reference/parameters.md).
