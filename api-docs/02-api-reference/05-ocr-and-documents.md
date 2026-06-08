# OCR & Document AI

> `POST /v1/ocr` — Mistral OCR turns PDFs and images into structured Markdown/JSON, preserving headings, tables, equations, and figure references.

## Why Mistral OCR?

Unlike plain text extraction, Mistral OCR comprehends document **structure and context** — images, tables, equations, complex layouts — and preserves hierarchy (headers, paragraphs, lists, tables) in the output. You can use "documents as prompts" to extract specific fields as structured JSON.

## Endpoint

```
POST https://api.mistral.ai/v1/ocr
```

## Request body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | ✅ | The Mistral OCR model id (verify via `GET /v1/models`). |
| `document` | object | ✅ | The input document — a URL or uploaded file reference. |
| `pages` | array | — | Specific pages to process. |
| `include_image_base64` | bool | — | Return extracted images inline. |

`document` accepts a document URL or an image URL, e.g.:

```json
{"type": "document_url", "document_url": "https://example.com/contract.pdf"}
```

or

```json
{"type": "image_url", "image_url": "https://example.com/scan.png"}
```

## cURL (document URL)

```bash
curl https://api.mistral.ai/v1/ocr \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "mistral-ocr-latest",
    "document": {"type": "document_url", "document_url": "https://example.com/contract.pdf"}
  }'
```

## Response (shape)

```json
{
  "pages": [
    {
      "index": 0,
      "markdown": "# Contract\n\n| Field | Value |\n|---|---|\n| Party | Acme |",
      "images": [],
      "dimensions": {"width": 1240, "height": 1754}
    }
  ],
  "model": "mistral-ocr-latest",
  "usage_info": {"pages_processed": 1}
}
```

Each page's `markdown` preserves structure. Concatenate pages for the full document.

## Python — official SDK

```python
import os
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

resp = client.ocr.process(
    model="mistral-ocr-latest",
    document={"type": "document_url", "document_url": "https://example.com/contract.pdf"},
)
for page in resp.pages:
    print(f"--- page {page.index} ---")
    print(page.markdown)
```

## OCR a local file (upload first)

1. Upload the file (see [Files & batch](07-files-and-batch.md)) to get a file id / signed URL.
2. Reference it in the OCR `document`.

```python
# Upload
with open("invoice.pdf", "rb") as f:
    uploaded = client.files.upload(
        file={"file_name": "invoice.pdf", "content": f.read()},
        purpose="ocr",
    )
signed = client.files.get_signed_url(file_id=uploaded.id)

# OCR
resp = client.ocr.process(
    model="mistral-ocr-latest",
    document={"type": "document_url", "document_url": signed.url},
)
print(resp.pages[0].markdown)
```

## Document understanding (Q&A over a doc)

Combine OCR output with a chat call, or pass the document to a vision-capable model to ask questions:

```python
markdown = "\n\n".join(p.markdown for p in resp.pages)
answer = client.chat.complete(
    model="mistral-small-latest",
    messages=[
        {"role": "system", "content": "Answer using only the document."},
        {"role": "user", "content": f"Document:\n{markdown}\n\nWhat is the total amount due?"},
    ],
)
print(answer.choices[0].message.content)
```

## Tips

- **Markdown output** is ideal for RAG indexing — it keeps tables/headings.
- **Process specific pages** with `pages` to save cost on large PDFs.
- **Chain into extraction**: OCR → chat with [JSON Schema](09-structured-outputs.md) for typed fields.

## Related

- [OCR recipe](../06-recipes/04-ocr-document.md)
- [Files & batch](07-files-and-batch.md)
- [Structured outputs](09-structured-outputs.md)
