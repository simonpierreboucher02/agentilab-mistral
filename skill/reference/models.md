# Reference — Models

Mistral model families, defaults per task, how to discover models via the API, and popular ids.

---

## Families at a glance

| Family | Example ids | Use for |
|--------|-------------|---------|
| **Flagship chat** | `mistral-large-latest`, `mistral-medium-latest` | High-quality chat, reasoning, tool use |
| **Cost-efficient chat** | `mistral-small-latest`, `ministral-3b-latest`, `ministral-8b-latest` | Routine chat, summarization, classification |
| **Reasoning** | `magistral-medium-latest` | Multi-step reasoning / math |
| **Vision** | `pixtral-12b-2409` | Image understanding (pass `image_url` parts) |
| **Code** | `codestral-latest`, `devstral-latest` | Code generation; FIM via `mistral_fim` |
| **Embeddings** | `mistral-embed` (1024-dim), `codestral-embed` | Search / RAG; code embeddings |
| **OCR** | `mistral-ocr-latest` | Document/image → Markdown |
| **Moderation** | `mistral-moderation-latest` | Safety classification |

The full catalog has **65+ models**. Discover live with `mistral_models`.

---

## Defaults per task (what the MCP server uses)

| Tool | Default model |
|------|---------------|
| `mistral_chat` | `mistral-small-latest` |
| `mistral_fim` | `codestral-latest` |
| `mistral_embeddings` | `mistral-embed` |
| `mistral_ocr` | `mistral-ocr-latest` |
| `mistral_moderations` | `mistral-moderation-latest` |

Override per call with the `model` argument.

---

## Discover models via the API

```json
{ "name": "mistral_models", "arguments": {} }
```

Each entry typically includes:

- `id` — the model id to pass to a tool.
- `capabilities` — e.g. `completion_chat`, `function_calling`, `vision`.
- `max_context_length` — the context window.

> Always discover from the live catalog when unsure. Ids and pricing change; don't hardcode them long-term.

---

## Choosing

| Need | Pick |
|------|------|
| Cheapest capable chat | `mistral-small-latest` |
| Highest quality chat | `mistral-large-latest` |
| Balanced | `mistral-medium-latest` |
| Reasoning / math | `magistral-medium-latest` |
| Vision | `pixtral-12b-2409` |
| Code completion (FIM) | `codestral-latest` |
| Agentic / dev coding | `devstral-latest` |
| Text embeddings | `mistral-embed` |
| Code embeddings | `codestral-embed` |
| OCR | `mistral-ocr-latest` |
| Moderation | `mistral-moderation-latest` |

The `*-latest` aliases track the current version of each model — convenient, but pin a dated id (e.g. `pixtral-12b-2409`) when you need reproducibility.

See [best-practices.md](best-practices.md) and [parameters.md](parameters.md).

> Verification needed: confirm current ids and pricing with <https://docs.mistral.ai>.
