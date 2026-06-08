# Example — OCR a Document

Use `mistral_ocr` to extract **per-page Markdown** from a PDF or image with `mistral-ocr-latest`.

---

## Goal

Turn a PDF invoice into structured Markdown for downstream parsing or RAG.

## Step 1 — OCR by URL (shorthand)

The simplest path: pass a `document_url`.

```json
{
  "name": "mistral_ocr",
  "arguments": {
    "document_url": "https://example.com/invoice.pdf",
    "model": "mistral-ocr-latest"
  }
}
```

**Output:**

```json
{
  "model": "mistral-ocr-latest",
  "pages": [
    {
      "index": 0,
      "markdown": "# Invoice #1042\n\n**Date:** 2026-05-01\n\n| Item | Qty | Price |\n| --- | --- | --- |\n| Widget | 2 | $10.00 |\n| Gadget | 1 | $25.00 |\n\n**Total: $45.00**",
      "dimensions": { "width": 1240, "height": 1754 }
    }
  ],
  "usage_info": { "pages_processed": 1 }
}
```

Each `pages[]` entry carries the extracted `markdown` for that page, preserving tables and headings.

---

## Step 2 — OCR an image

For a single image (screenshot, photo of a page), use the `image_url` shorthand:

```json
{
  "name": "mistral_ocr",
  "arguments": { "image_url": "https://example.com/receipt.png" }
}
```

---

## Step 3 — full document object

When you need precise control (e.g. a specific document type), pass a full Mistral `document` object:

```json
{
  "name": "mistral_ocr",
  "arguments": {
    "document": { "type": "document_url", "document_url": "https://example.com/report.pdf" }
  }
}
```

> Provide exactly **one** of `document`, `document_url`, or `image_url`.

---

## Step 4 — use the Markdown

Concatenate the pages and feed them to `mistral_chat` for extraction or Q&A:

```json
{
  "name": "mistral_chat",
  "arguments": {
    "model": "mistral-small-latest",
    "messages": [
      { "role": "system", "content": "Extract the total amount as JSON." },
      { "role": "user", "content": "<concatenated page markdown here>" }
    ],
    "response_format": { "type": "json_object" },
    "max_tokens": 60
  }
}
```

---

## Tips

- **Raise `MISTRAL_TIMEOUT_MS`** for large, multi-page PDFs (e.g. `120000`).
- **Reachable URLs** — Mistral's servers fetch the URL; it must be publicly accessible (don't point at private resources).
- **OCR is billed per page** — check `usage_info.pages_processed` and cache extracted Markdown to avoid re-OCR.
- **Pair with chat** — OCR gives you text; `mistral_chat` turns it into answers or structured data.

See [Tools Reference](../docs/03-tools-reference.md).
