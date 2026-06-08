# All Endpoints

> A compact reference to every Mistral API endpoint, its method, purpose, and a link to full docs.

Base URL: `https://api.mistral.ai/v1`. Auth: `Authorization: Bearer $MISTRAL_API_KEY`.

## Generation

| Method | Path | Purpose | Docs |
|--------|------|---------|------|
| `POST` | `/v1/chat/completions` | Chat completion (primary). | [Chat completions](01-chat-completions.md) |
| `POST` | `/v1/fim/completions` | Codestral fill-in-the-middle. | [FIM / Codestral](03-fim-codestral.md) |
| `POST` | `/v1/embeddings` | Text embeddings. | [Embeddings](04-embeddings.md) |
| `POST` | `/v1/ocr` | Document OCR. | [OCR & document AI](05-ocr-and-documents.md) |
| `POST` | `/v1/moderations` | Safety classification. | [Moderation](06-moderation.md) |

## Models

| Method | Path | Purpose | Docs |
|--------|------|---------|------|
| `GET` | `/v1/models` | List models + capabilities. | [Models endpoint](02-models.md) |
| `GET` | `/v1/models/{id}` | Retrieve one model. | [Models endpoint](02-models.md) |

## Files & batch

| Method | Path | Purpose | Docs |
|--------|------|---------|------|
| `POST` | `/v1/files` | Upload a file. | [Files & batch](07-files-and-batch.md) |
| `GET` | `/v1/files` | List files. | [Files & batch](07-files-and-batch.md) |
| `GET` | `/v1/files/{id}` | Retrieve / download. | [Files & batch](07-files-and-batch.md) |
| `DELETE` | `/v1/files/{id}` | Delete a file. | [Files & batch](07-files-and-batch.md) |
| `POST` | `/v1/batch/jobs` | Create a batch job. | [Files & batch](07-files-and-batch.md) |
| `GET` | `/v1/batch/jobs/{id}` | Batch job status. | [Files & batch](07-files-and-batch.md) |

## Fine-tuning

| Method | Path | Purpose | Docs |
|--------|------|---------|------|
| `POST` | `/v1/fine_tuning/jobs` | Create a job. | [Fine-tuning](13-fine-tuning.md) |
| `GET` | `/v1/fine_tuning/jobs/{id}` | Job status. | [Fine-tuning](13-fine-tuning.md) |

## Beta: agents & conversations

| Method | Path | Purpose | Docs |
|--------|------|---------|------|
| `POST` | `/v1/agents` | Create an agent. | [Agents & conversations](12-agents-and-conversations.md) |
| `POST` | `/v1/conversations` | Start a conversation. | [Agents & conversations](12-agents-and-conversations.md) |
| `POST` | `/v1/conversations/{id}` | Append to a conversation. | [Agents & conversations](12-agents-and-conversations.md) |

## Audio (where available)

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/v1/audio/transcriptions` | Speech-to-text. |

## Feature → parameter map (chat)

| Feature | How | Docs |
|---------|-----|------|
| Streaming | `"stream": true` | [Streaming](10-streaming.md) |
| Function calling | `tools: [{type:"function", ...}]` | [Tool use](08-tool-use-and-function-calling.md) |
| Structured output | `response_format` | [Structured outputs](09-structured-outputs.md) |
| Vision | `content: [{type:"image_url", ...}]` | [Vision](11-vision-and-multimodal.md) |
| Safety guard | `safe_prompt: true` | [Common parameters](14-common-parameters.md) |

## Quick reference card

```
POST /v1/chat/completions      # chat (primary)
POST /v1/fim/completions       # codestral FIM
POST /v1/embeddings            # embeddings
POST /v1/ocr                   # document OCR
POST /v1/moderations           # moderation
GET  /v1/models                # model list
POST /v1/files                 # upload files
POST /v1/batch/jobs            # batch jobs
POST /v1/fine_tuning/jobs      # fine-tuning
POST /v1/agents                # agents (beta)
POST /v1/conversations         # conversations (beta)
```

## Related

- [API design & authentication](../00-overview/03-api-design-and-auth.md)
- [Common parameters](14-common-parameters.md)
- [Errors & rate limits](15-errors-and-rate-limits.md)
