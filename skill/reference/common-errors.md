# Reference — Common Errors

Error catalog for the Mistral MCP server and the correct agent reaction to each. Errors surface as a typed envelope (`{"error":{"type","message","status"}}`) with the API key redacted.

---

## Quick table

| Error / code | Cause | Reaction |
|--------------|-------|----------|
| `401` | Missing/invalid `MISTRAL_API_KEY` | Stop; fix the key. Don't retry blindly. |
| `404` | Unknown/stale model id, or wrong `mistral_request` path | Verify id via `mistral_models`; use `codestral-latest` for FIM. |
| `422` / `400` | Bad arguments (no `messages`/`prompt`, missing FIM `prompt`, bad OCR input) | Fix the arguments and retry. |
| `429` | Rate limited | Let server retries run; back off; batch less. |
| `timeout` | Request exceeded `MISTRAL_TIMEOUT_MS` | Raise the timeout; retry once. |
| `5xx` | Upstream/server error | Server retries with backoff; then retry later. |

---

## `401` — unauthorized

The key is missing, malformed, or revoked. Confirm `MISTRAL_API_KEY` is set in the MCP env and is a valid key from <https://console.mistral.ai>. Restart the client after fixing. Do not loop retries — they will all fail.

## `404` — model or endpoint not found

The model id is wrong/stale, or the `mistral_request` path doesn't exist. List models with `mistral_models` and use an exact id. Common gotcha: **FIM requires a Codestral model** (`codestral-latest`) — a general chat model will `404` on `/fim/completions`.

## `422` / `400` — validation

The arguments don't satisfy the schema. Common cases:

- `mistral_chat`: provide **either** `messages` **or** `prompt`.
- `mistral_fim`: provide `prompt` (optionally `suffix`).
- `mistral_ocr`: provide exactly one of `document`, `document_url`, or `image_url`.
- Vision: use `pixtral-12b-2409` and the `image_url` content-part shape.

## `429` — rate limited

Too many requests. The server auto-retries with exponential backoff (`MISTRAL_MAX_RETRIES`). If still failing, slow down, batch embeddings into a single array, or request higher limits in the console.

## `timeout`

The request exceeded `MISTRAL_TIMEOUT_MS` (default `60000`). Raise it (e.g. `120000`) for large `max_tokens`, multi-page OCR, or big embedding batches. The server retries timeouts with backoff.

## `5xx` — server error

A transient Mistral-side failure. The server retries with backoff; if exhausted, retry later.

---

## Decision flow

```text
401     -> fix key, stop
404     -> verify id via mistral_models (codestral-latest for FIM)
422/400 -> fix arguments and retry
429     -> back off / batch less (server already retries)
timeout -> raise MISTRAL_TIMEOUT_MS, retry once
5xx     -> retry later (server already backed off)
success -> cite model id + usage tokens
```

See the MCP [Error Handling](../../mcp/docs/05-error-handling.md) and [Troubleshooting](../../mcp/docs/08-troubleshooting.md).
