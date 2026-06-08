# Recipe — Vision Understanding (Pixtral)

## Goal

Analyze an image — describe it, answer questions about it, or read visible text — using a vision-capable Mistral model.

## When

Any task with an image input: chart reading, screenshot Q&A, photo description, or light text-from-image (for heavy document OCR, use [ocr-a-document.md](ocr-a-document.md) instead).

## Inputs

| Input | Example |
|-------|---------|
| `model` | `pixtral-12b-2409` |
| `messages` | A user message with text + `image_url` parts |
| `max_tokens` | Output cap |

## Steps

1. Choose a vision model: `pixtral-12b-2409`.
2. Build a `messages` array where the user `content` is an **array of parts**: a `text` part and one or more `image_url` parts.
3. Call `mistral_chat` with `model`, `messages`, and `max_tokens`.
4. Cite the model id + tokens.

## Example

```json
{
  "name": "mistral_chat",
  "arguments": {
    "model": "pixtral-12b-2409",
    "messages": [
      { "role": "user", "content": [
        { "type": "text", "text": "What does this chart show, and what is the peak value?" },
        { "type": "image_url", "image_url": "https://example.com/sales-chart.png" }
      ] }
    ],
    "max_tokens": 250
  }
}
```

**Output:**

```json
{
  "id": "cmpl-7d9e",
  "model": "pixtral-12b-2409",
  "choices": [
    { "index": 0, "message": { "role": "assistant", "content": "The chart shows monthly sales for 2025. Sales rise through the year and peak in December at about $48k." }, "finish_reason": "stop" }
  ],
  "usage": { "prompt_tokens": 1032, "completion_tokens": 28, "total_tokens": 1060 }
}
```

## Multiple images

Add more `image_url` parts in the same message to compare images:

```json
{ "role": "user", "content": [
  { "type": "text", "text": "What changed between these two screenshots?" },
  { "type": "image_url", "image_url": "https://example.com/before.png" },
  { "type": "image_url", "image_url": "https://example.com/after.png" }
] }
```

## Output

A description or answer grounded in the image. Cite the model id + tokens (note: images consume many prompt tokens).

## Edge cases

- **`404` / model can't see** → ensure the model is vision-capable (`pixtral-12b-2409`); confirm via `mistral_models`.
- **High token cost** → images are token-heavy; keep `max_tokens` tight on the output and avoid sending many large images.
- **Private URL fails** → Mistral fetches the URL server-side; it must be publicly reachable.
- **Dense document text** → prefer `mistral_ocr` for accurate per-page extraction.

## Production notes

- Pre-resize very large images if you control the source — fewer prompt tokens.
- Cache results keyed on image URL + prompt.

See [reference/models.md](../reference/models.md) and the MCP [chat example](../../mcp/examples/chat-example.md).
