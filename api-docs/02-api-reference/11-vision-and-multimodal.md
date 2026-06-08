# Vision & Multimodal (Pixtral)

> Pixtral models accept image inputs via OpenAI-style `image_url` content parts — read screenshots, charts, photos, and documents.

## How it works

Set a message's `content` to an array of parts, mixing `text` and `image_url`:

```json
{
  "role": "user",
  "content": [
    {"type": "text", "text": "What is in this image?"},
    {"type": "image_url", "image_url": "https://example.com/photo.jpg"}
  ]
}
```

> **Note:** Mistral accepts `image_url` as a plain URL string (shown above). A `{"url": "..."}` object form is also commonly supported. Images may be public URLs or base64 data URLs. Use a vision-capable model (a `pixtral-*` model or a chat model whose `capabilities.vision` is true).

## cURL — image by URL

```bash
curl https://api.mistral.ai/v1/chat/completions \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "pixtral-12b-latest",
    "messages": [{
      "role": "user",
      "content": [
        {"type": "text", "text": "Describe this image."},
        {"type": "image_url", "image_url": "https://example.com/cat.jpg"}
      ]
    }]
  }'
```

## Base64 data URL (local image)

```python
import os, base64
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

with open("chart.png", "rb") as f:
    b64 = base64.b64encode(f.read()).decode()

resp = client.chat.complete(
    model="pixtral-12b-latest",
    messages=[{
        "role": "user",
        "content": [
            {"type": "text", "text": "What trend does this chart show?"},
            {"type": "image_url", "image_url": f"data:image/png;base64,{b64}"},
        ],
    }],
)
print(resp.choices[0].message.content)
```

## Multiple images

```json
{
  "role": "user",
  "content": [
    {"type": "text", "text": "What changed between these screenshots?"},
    {"type": "image_url", "image_url": "https://example.com/before.png"},
    {"type": "image_url", "image_url": "https://example.com/after.png"}
  ]
}
```

## JavaScript — fetch

```javascript
const r = await fetch("https://api.mistral.ai/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "pixtral-12b-latest",
    messages: [{
      role: "user",
      content: [
        { type: "text", text: "Read the text in this image." },
        { type: "image_url", image_url: "https://example.com/receipt.jpg" },
      ],
    }],
  }),
});
console.log((await r.json()).choices[0].message.content);
```

## Vision vs OCR

| Need | Use |
|------|-----|
| Ask questions about an image | Pixtral (vision chat) |
| Extract full structured text/tables from a document | [OCR endpoint](05-ocr-and-documents.md) |

For heavy document text extraction with layout preservation, prefer the dedicated [OCR endpoint](05-ocr-and-documents.md).

## Common vision tasks

| Task | Prompt idea |
|------|-------------|
| Caption / describe | "Describe the scene." |
| Chart analysis | "Summarize the trend and key values." |
| UI/screenshot QA | "List buttons and any error messages." |
| Extract fields | "Return the invoice number and total as JSON." |

Combine with [structured outputs](09-structured-outputs.md) for typed JSON from an image.

## Tips

- Confirm the model's `capabilities.vision` via `GET /v1/models`.
- Downscale large local images before base64-encoding to save tokens.
- Be explicit about the output format you want.

## Related

- [Vision recipe](../06-recipes/03-vision-image-understanding.md)
- [OCR & document AI](05-ocr-and-documents.md)
- [Structured outputs](09-structured-outputs.md)
