# Recipe: Vision / Image Understanding

> Analyze an image with Pixtral — from a URL or a local file — and extract structured data from it.

## Describe an image (URL)

```python
import os
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

resp = client.chat.complete(
    model="pixtral-12b-latest",
    messages=[{
        "role": "user",
        "content": [
            {"type": "text", "text": "Describe this image in two sentences."},
            {"type": "image_url", "image_url": "https://example.com/street.jpg"},
        ],
    }],
)
print(resp.choices[0].message.content)
```

## Describe a local image (base64)

```python
import base64

with open("receipt.jpg", "rb") as f:
    b64 = base64.b64encode(f.read()).decode()

resp = client.chat.complete(
    model="pixtral-12b-latest",
    messages=[{
        "role": "user",
        "content": [
            {"type": "text", "text": "What store is this from, and what is the total?"},
            {"type": "image_url", "image_url": f"data:image/jpeg;base64,{b64}"},
        ],
    }],
)
print(resp.choices[0].message.content)
```

## Extract structured data (vision + JSON Schema)

```python
import base64, json

schema = {
    "type": "object",
    "properties": {
        "merchant": {"type": "string"},
        "date": {"type": "string"},
        "total": {"type": "number"},
        "currency": {"type": "string"},
    },
    "required": ["merchant", "total", "currency"],
    "additionalProperties": False,
}

with open("receipt.jpg", "rb") as f:
    b64 = base64.b64encode(f.read()).decode()

resp = client.chat.complete(
    model="pixtral-12b-latest",
    temperature=0,
    messages=[{
        "role": "user",
        "content": [
            {"type": "text", "text": "Extract the receipt details as JSON."},
            {"type": "image_url", "image_url": f"data:image/jpeg;base64,{b64}"},
        ],
    }],
    response_format={"type": "json_schema",
                     "json_schema": {"name": "receipt", "strict": True, "schema": schema}},
)
print(json.loads(resp.choices[0].message.content))
```

## Compare two images

```python
resp = client.chat.complete(
    model="pixtral-12b-latest",
    messages=[{
        "role": "user",
        "content": [
            {"type": "text", "text": "What changed between these screenshots?"},
            {"type": "image_url", "image_url": "https://example.com/v1.png"},
            {"type": "image_url", "image_url": "https://example.com/v2.png"},
        ],
    }],
)
print(resp.choices[0].message.content)
```

## Vision vs OCR

For heavy text/table extraction with layout preservation, prefer the dedicated [OCR endpoint](../02-api-reference/05-ocr-and-documents.md). Use Pixtral for open-ended visual Q&A.

## Tips

- Confirm `capabilities.vision` via `GET /v1/models`.
- Downscale large local images before base64-encoding.
- Use `temperature=0` for deterministic extraction.
- Combine with [structured outputs](../02-api-reference/09-structured-outputs.md).

## Related

- [Vision & multimodal](../02-api-reference/11-vision-and-multimodal.md)
- [OCR recipe](04-ocr-document.md)
- [Structured extraction](05-structured-extraction.md)
