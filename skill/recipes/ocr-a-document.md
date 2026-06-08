# Recipe — OCR a Document

## Goal

Extract per-page Markdown from a PDF or image with `mistral_ocr`, then use the text downstream (parse, extract fields, or answer questions).

## When

Any time you have a PDF, scanned document, or image of text and need machine-readable Markdown — invoices, reports, forms, receipts, screenshots.

## Inputs

| Input | Example |
|-------|---------|
| One of `document_url` / `image_url` / `document` | A reachable URL or document object |
| `model` | `mistral-ocr-latest` (default) |

## Steps

1. Provide exactly one of `document_url`, `image_url`, or a full `document` object.
2. Call `mistral_ocr`.
3. Read `pages[].markdown` (per page) and `usage_info.pages_processed`.
4. Optionally feed the Markdown to `mistral_chat` to extract structured data.

## Example

### Step 2 — OCR by URL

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
    { "index": 0, "markdown": "# Invoice #1042\n\n| Item | Qty | Price |\n| --- | --- | --- |\n| Widget | 2 | $10.00 |\n\n**Total: $20.00**" }
  ],
  "usage_info": { "pages_processed": 1 }
}
```

### Step 4 — extract structured fields

```json
{
  "name": "mistral_chat",
  "arguments": {
    "model": "mistral-small-latest",
    "messages": [
      { "role": "system", "content": "Extract invoice_number and total as JSON." },
      { "role": "user", "content": "<page markdown here>" }
    ],
    "response_format": { "type": "json_object" },
    "max_tokens": 60
  }
}
```

## Output

Per-page Markdown, plus (optionally) structured data extracted from it. Cite the OCR model and pages processed, and the chat model + tokens for extraction.

## Edge cases

- **Image vs. document** → use `image_url` for a single image, `document_url` for PDFs/docs.
- **Unreachable URL** → Mistral fetches it server-side; it must be publicly accessible.
- **Large PDFs time out** → raise `MISTRAL_TIMEOUT_MS` (e.g. `120000`).
- **Empty/partial text** → check `usage_info.pages_processed`; verify the source is legible.

## Production notes

- OCR is billed **per page** — cache extracted Markdown and never re-OCR the same document.
- Concatenate pages before passing to chat, but stay within the chat model's context window.
- Pair OCR + chat for an end-to-end "document → answer" pipeline.

See the MCP [OCR example](../../mcp/examples/ocr-example.md) and [reference/endpoints.md](../reference/endpoints.md).
