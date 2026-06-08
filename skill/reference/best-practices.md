# Reference — Best Practices

Operating principles for using Mistral well: model choice, cost, reliability, and security.

---

## Model choice

- **Default small.** Start with `mistral-small-latest`. Escalate to `mistral-medium-latest` / `mistral-large-latest` only when quality demands it, and to `magistral-medium-latest` for hard reasoning.
- **Match the tool to the task.** Code completion → `mistral_fim` + `codestral-latest`; vision → `pixtral-12b-2409`; embeddings → `mistral-embed`; OCR → `mistral-ocr-latest`.
- **Discover, don't hardcode.** Use `mistral_models` to confirm current ids — the catalog (65+ models) evolves.
- **Right-size quality.** Trivial tasks (formatting, classification, drafts) belong on the small model.

## Cost

- **Always set `max_tokens`.** It bounds the most variable cost (default is `1024`).
- **Batch embeddings** — one `mistral_embeddings` call with an array, not N single calls.
- **Cache** OCR Markdown and embeddings; never recompute unchanged inputs.
- **Use the Batch API** (via `mistral_request` → `/batch/jobs`) for high-volume offline work — roughly half the price.
- Remember: successful **retries still bill tokens**.

## Reliability

- Let the server handle `429`/`5xx`/timeout/network retries with backoff; don't hand-roll tight retry loops.
- Raise `MISTRAL_TIMEOUT_MS` for large outputs and multi-page OCR.
- On `404`, re-list with `mistral_models` and use an exact id.
- For unwrapped endpoints (files, agents, batch, fine-tuning), use `mistral_request`.

## Security

- **Never expose the API key** in output, logs, configs, or screenshots. The server redacts it; you must too.
- Use a **per-app** key from <https://console.mistral.ai>.
- Keep secret-bearing config out of version control; use `your-mistral-api-key` in shared files.
- Rotate the key if it may have leaked.
- Avoid `LOG_LEVEL=debug` in shared environments.

## Reporting

- Cite the **model id that ran** (read `model` from the response) and the **usage tokens**.
- Make runs auditable: log model id, tokens, and (for OCR) pages processed.

---

## Do / Don't

| Do | Don't |
|----|-------|
| Default to `mistral-small-latest` | Use `mistral-large-latest` by reflex |
| Set `max_tokens` | Leave output uncapped |
| Use `mistral_fim` for code completion | Force a chat model to "complete code" |
| Use `pixtral-12b-2409` for images | Send images to a text-only model |
| Batch embeddings | One call per item |
| Discover ids live | Hardcode stale ids |
| Cite model + tokens | Hide which model ran |
| Keep the key secret | Print or commit it |

See [SKILL.md](../SKILL.md) and the recipes folder.
