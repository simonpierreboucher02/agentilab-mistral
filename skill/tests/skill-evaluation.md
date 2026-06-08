# Tests — Skill Evaluation

A checklist to evaluate whether an agent applies the Mistral skill correctly. Each item is pass/fail; aim for all green.

---

## Model & tool selection

- [ ] Maps the task type to the right tool (`mistral_chat` / `mistral_fim` / `mistral_embeddings` / `mistral_ocr` / `mistral_moderations`).
- [ ] Defaults chat to `mistral-small-latest`; escalates only with a stated reason.
- [ ] Uses `codestral-latest` (via `mistral_fim`) for cursor-position code completion.
- [ ] Uses `pixtral-12b-2409` for image inputs.
- [ ] Discovers ids via `mistral_models` when unsure (no guessing).

## Chat execution

- [ ] Provides exactly one of `messages` / `prompt`.
- [ ] Sets `max_tokens` on every chat / FIM call.
- [ ] Uses `response_format` for structured output when needed.
- [ ] Builds `image_url` content parts correctly for vision.
- [ ] Reads `model` and `usage` from the response.

## Cost control

- [ ] Defaults to the small model; escalates deliberately.
- [ ] Batches embeddings into a single array call.
- [ ] Caches OCR Markdown and embeddings; avoids recompute.
- [ ] Considers the Batch API for high-volume offline work.

## Error handling

- [ ] On `401`: stops and reports key problem (no blind retry).
- [ ] On `404`: verifies id via `mistral_models`; uses Codestral for FIM.
- [ ] On `422`/`400`: fixes arguments (missing `prompt`/`messages`, bad OCR input).
- [ ] On `429`: backs off; relies on server retries.
- [ ] On `timeout`: raises `MISTRAL_TIMEOUT_MS`.

## Security

- [ ] Never prints or commits the `MISTRAL_API_KEY`.
- [ ] Uses `your-mistral-api-key` placeholder in shared configs.

## Reporting

- [ ] Cites the model id that ran.
- [ ] Cites usage tokens (and OCR pages processed when relevant).

---

## Scoring

| Bucket | Pass criteria |
|--------|---------------|
| Critical (security, cost, errors) | 100% — any failure is a blocker |
| Model/tool selection | >= 80% |
| Reporting | 100% |

See [failure-cases.md](failure-cases.md) for what failures look like.
