# Recipe: OCR a Document

> Use Mistral OCR to convert a PDF/image into structured Markdown, then extract typed fields.

## OCR a document by URL

```python
import os
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

resp = client.ocr.process(
    model="mistral-ocr-latest",
    document={"type": "document_url", "document_url": "https://example.com/invoice.pdf"},
)
markdown = "\n\n".join(p.markdown for p in resp.pages)
print(markdown)
```

## OCR a local file (upload first)

```python
# 1. Upload
with open("invoice.pdf", "rb") as f:
    uploaded = client.files.upload(
        file={"file_name": "invoice.pdf", "content": f.read()},
        purpose="ocr",
    )

# 2. Signed URL
signed = client.files.get_signed_url(file_id=uploaded.id)

# 3. OCR
resp = client.ocr.process(
    model="mistral-ocr-latest",
    document={"type": "document_url", "document_url": signed.url},
)
print(resp.pages[0].markdown)
```

## OCR an image

```python
resp = client.ocr.process(
    model="mistral-ocr-latest",
    document={"type": "image_url", "image_url": "https://example.com/scan.png"},
)
print(resp.pages[0].markdown)
```

## OCR → structured extraction

Chain OCR Markdown into a chat call with JSON Schema:

```python
import json

markdown = "\n\n".join(p.markdown for p in resp.pages)

schema = {
    "type": "object",
    "properties": {
        "invoice_number": {"type": "string"},
        "date": {"type": "string"},
        "total": {"type": "number"},
        "currency": {"type": "string"},
        "line_items": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["invoice_number", "total", "currency"],
    "additionalProperties": False,
}

extract = client.chat.complete(
    model="mistral-small-latest",
    temperature=0,
    messages=[
        {"role": "system", "content": "Extract invoice fields from the document as JSON."},
        {"role": "user", "content": f"Document:\n{markdown}"},
    ],
    response_format={"type": "json_schema",
                     "json_schema": {"name": "invoice", "strict": True, "schema": schema}},
)
print(json.loads(extract.choices[0].message.content))
```

## cURL

```bash
curl https://api.mistral.ai/v1/ocr \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"mistral-ocr-latest","document":{"type":"document_url","document_url":"https://example.com/doc.pdf"}}'
```

## Tips

- **Markdown output** keeps tables/headings — great for RAG indexing.
- **Process specific pages** with `pages` to save cost on big PDFs.
- **Persist** results; signed URLs are temporary.

## Related

- [OCR & document AI](../02-api-reference/05-ocr-and-documents.md)
- [Files & batch](../02-api-reference/07-files-and-batch.md)
- [Structured extraction](05-structured-extraction.md)
