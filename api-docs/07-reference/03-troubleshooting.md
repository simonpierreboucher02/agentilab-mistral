# Troubleshooting

> Symptoms, causes, and fixes for common Mistral API problems.

## Authentication

### 401 Unauthorized
**Cause:** Missing/invalid key.
**Fix:** Confirm `Authorization: Bearer <key>`; check `MISTRAL_API_KEY` is set; verify with `curl https://api.mistral.ai/v1/models -H "Authorization: Bearer $MISTRAL_API_KEY"`.

### 403 Forbidden
**Cause:** Plan/permission issue or blocked workspace.
**Fix:** Check your plan/quota in the console.

## Request errors

### 400 / 422
**Cause:** Malformed JSON or invalid params.
**Fix:** Validate JSON; ensure `model` + `messages`; check param ranges; for tools, ensure each `tool` message follows an assistant turn with matching `tool_calls`; validate JSON Schema.

### 404 Not Found
**Cause:** Wrong path or unknown model.
**Fix:** Confirm `/v1/...` path; verify the model via `GET /v1/models`.

### Context length exceeded
**Fix:** Trim/summarize history, chunk inputs, or use a larger-context model (Large/Small ≈ 128K vs Codestral ≈ 32K).

## Rate limiting

### 429 Too Many Requests
**Cause:** Per-minute limit or free-tier daily quota exceeded.
**Fix:** Respect `Retry-After`; backoff + jitter; throttle concurrency; use the [Batch API](../02-api-reference/07-files-and-batch.md); upgrade plan. See [Rate limits & retries](../05-production-patterns/02-rate-limits-and-retries.md).

## Server errors

### 500 / 502 / 503 / 504
**Fix:** Retry with backoff; add circuit breaker and fallback. See [Reliability & fallback](../05-production-patterns/03-reliability-and-fallback.md).

## Streaming

### Garbled/merged chunks
**Fix:** Buffer partial SSE lines; split on `\n`; keep the trailing partial.

### Invalid tool-call JSON while streaming
**Fix:** Accumulate `delta.tool_calls.arguments` by **index** across chunks, then parse once complete. See [Streaming agents](../04-agent-integrations/03-streaming-agents.md).

### Stream never ends
**Fix:** Handle `data: [DONE]`; set an idle timeout.

## Tool / function calling

### Model never calls my tool
**Fix:** Improve descriptions/schemas; use `tool_choice: "any"` or force the specific function; use a capable model (`mistral-large-latest`).

### "tool message without tool_calls" error
**Fix:** Append the assistant message **with** its `tool_calls` before appending `tool` results.

## Structured outputs

### Output not valid JSON / wrong shape
**Fix:** Use JSON Schema with `strict: true` and `additionalProperties: false`; set `temperature: 0`; remove conflicting "answer in prose" instructions.

## Vision / OCR

### Image not understood
**Fix:** Use a vision model (`capabilities.vision: true`); valid data URL; reachable image URL; downscale large images. For dense text, use the [OCR endpoint](../02-api-reference/05-ocr-and-documents.md) instead.

### OCR returns little/no text
**Fix:** Ensure the document URL/file is accessible; check page selection; try the OCR model rather than vision chat for scanned docs.

## Cost surprises

### Bills higher than expected
**Cause:** Large model, big outputs, no `max_tokens`, or resending huge histories.
**Fix:** Smaller model, cap `max_tokens`, Batch API, trim history, log `usage.total_tokens`. See [Cost control](../05-production-patterns/01-cost-control.md).

## Diagnostic checklist

- [ ] `GET /v1/models` returns 200.
- [ ] Request JSON validates; required fields present.
- [ ] Sensible `max_tokens`.
- [ ] Retries/backoff for 429/5xx.
- [ ] Logging `usage` token counts.

## Related

- [Errors & rate limits](../02-api-reference/15-errors-and-rate-limits.md)
- [FAQ](02-faq.md)
- [Reliability & fallback](../05-production-patterns/03-reliability-and-fallback.md)
