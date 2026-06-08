# 08 — Troubleshooting

Symptom-by-symptom fixes for the Mistral MCP server.

---

## `401` Unauthorized

**Meaning.** Missing or invalid `MISTRAL_API_KEY`.

**Fixes:**

1. Confirm the env var is set in the MCP client's `env` block (or the launch environment).
2. Confirm the value is a valid key from <https://console.mistral.ai>.
3. Confirm the key has not been revoked. If unsure, create a fresh key.
4. Restart the MCP client so it picks up the new env.

---

## `404` Model or endpoint not found

**Meaning.** The model id is wrong/stale, or the `mistral_request` path doesn't exist.

**Fixes:**

1. List models with `mistral_models` and use an exact id from the catalog.
2. For `mistral_request`, double-check the `path` against <https://docs.mistral.ai>.
3. Remember defaults: chat `mistral-small-latest`, FIM `codestral-latest`, embeddings `mistral-embed`, OCR `mistral-ocr-latest`, moderation `mistral-moderation-latest`.
4. FIM requires a Codestral model — `codestral-latest`, not a general chat model.

---

## `400` / `422` Validation error

**Meaning.** Bad arguments — e.g. neither `messages` nor `prompt` supplied to `mistral_chat`, a missing FIM `prompt`, or a malformed body.

**Fixes:**

1. For `mistral_chat`, provide **either** `messages` **or** `prompt`.
2. For `mistral_fim`, provide `prompt` (and optionally `suffix`).
3. For `mistral_ocr`, provide exactly one of `document`, `document_url`, or `image_url`.
4. Check types (`max_tokens` is a number, `messages` is an array of `{role, content}`).
5. For vision, ensure the model is `pixtral-12b-2409` and content uses the `image_url` shape.

---

## `429` Rate limited

**Meaning.** Too many requests in a window.

**Fixes:**

1. The server **auto-retries** with exponential backoff (`MISTRAL_MAX_RETRIES`). Let it run.
2. If it still fails, **slow your request rate** or batch less aggressively.
3. Batch embeddings into one call with an array instead of many calls.
4. Request higher limits in the Mistral console if you consistently hit them.

---

## Timeouts / hangs

**Meaning.** A request exceeded `MISTRAL_TIMEOUT_MS`, or the network stalled.

**Fixes:**

1. Raise `MISTRAL_TIMEOUT_MS` (e.g. `120000`) for large `max_tokens`, multi-page OCR, or big embedding batches.
2. Check connectivity to `api.mistral.ai`.
3. The server retries timeouts/network errors with backoff.

---

## Tools don't appear in the client

**Fixes:**

1. Verify the path in `args` is **absolute** and correct.
2. Confirm `command` is `node` and Node 18+ is installed.
3. Restart the MCP client after editing config.
4. Run the server manually (`MISTRAL_API_KEY=your-mistral-api-key node mistral-mcp.mjs`) to surface startup errors.

---

## OCR returns empty / partial text

**Fixes:**

1. Confirm the `document_url`/`image_url` is publicly reachable by Mistral's servers.
2. For large PDFs, raise `MISTRAL_TIMEOUT_MS`.
3. Check `usage_info.pages_processed` to see how many pages were handled.

---

## Other quick checks

| Symptom | Check |
|---------|-------|
| Cost higher than expected | Confirm `max_tokens` is set; downgrade to `mistral-small-latest` where possible |
| Vision call returns text-only confusion | Use `pixtral-12b-2409` and an `image_url` part |
| Key leaking into logs | Should not happen — server redacts; avoid pasting the key elsewhere |
| Wrong/old model behavior | Re-list with `mistral_models`; the catalog changes |

---

## Diagnostic toolkit

| Question | Tool |
|----------|------|
| Is my key valid + which models exist? | `mistral_models` |
| Does code FIM work? | `mistral_fim` with a tiny `prompt` |
| Can I reach a not-yet-wrapped endpoint? | `mistral_request` |

See [Error Handling](05-error-handling.md) for the full reaction matrix.

> Verification needed: confirm error strings and limits with <https://docs.mistral.ai>.
