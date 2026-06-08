# API Design & Authentication

> How the Mistral API is structured, request/response shapes, and how to authenticate.

## Base URL

```
https://api.mistral.ai/v1
```

All endpoints are relative to that base.

## Authentication

Every request carries a bearer token:

```
Authorization: Bearer $MISTRAL_API_KEY
```

- Header-only auth (no query param).
- Keys are created in [La Plateforme console](https://console.mistral.ai).

```bash
curl https://api.mistral.ai/v1/models \
  -H "Authorization: Bearer $MISTRAL_API_KEY"
```

> **Warning:** Never embed a real key in client-side code, public repos, or URLs. Rotate immediately if leaked.

## Request format

- `POST` for generation endpoints, `GET` for listing.
- `Content-Type: application/json` for POST bodies.
- Required fields depend on the endpoint (e.g. `model` + `messages` for chat).

```json
{
  "model": "mistral-small-latest",
  "messages": [
    {"role": "system", "content": "You are concise."},
    {"role": "user", "content": "Capital of France?"}
  ]
}
```

## Response format (chat)

OpenAI-style:

```json
{
  "id": "...",
  "object": "chat.completion",
  "model": "mistral-small-latest",
  "choices": [
    {
      "index": 0,
      "message": {"role": "assistant", "content": "Paris."},
      "finish_reason": "stop"
    }
  ],
  "usage": {"prompt_tokens": 14, "completion_tokens": 2, "total_tokens": 16}
}
```

| Field | Meaning |
|-------|---------|
| `choices[].message.content` | The answer text. |
| `choices[].finish_reason` | `stop`, `length`, `tool_calls`, `model_length`. |
| `usage.*` | Token counts. |

## API surfaces

| Surface | Endpoint |
|---------|----------|
| Chat | `POST /v1/chat/completions` |
| FIM (code) | `POST /v1/fim/completions` |
| Embeddings | `POST /v1/embeddings` |
| Models | `GET /v1/models` |
| OCR | `POST /v1/ocr` |
| Moderation | `POST /v1/moderations` |
| Files / Batch | `/v1/files`, `/v1/batch` |
| Fine-tuning | fine-tuning jobs |
| Agents / Conversations (beta) | `/v1/agents`, `/v1/conversations` |

Full table: [All endpoints](../02-api-reference/16-all-endpoints.md).

## Errors

Non-2xx return a JSON error, typically:

```json
{ "message": "...", "type": "...", "code": "..." }
```

| Status | Meaning |
|--------|---------|
| `400` | Bad request / validation. |
| `401` | Missing/invalid key. |
| `403` | Forbidden. |
| `404` | Unknown endpoint/model. |
| `422` | Unprocessable entity (param errors). |
| `429` | Rate limit. |
| `5xx` | Server error. |

Details: [Errors & rate limits](../02-api-reference/15-errors-and-rate-limits.md).

## Statelessness

The chat API is stateless — resend the full `messages` each turn. (The beta Conversations API offers server-side state via a `conversation_id`.)

## Versioning

Versioned by the `/v1` path. Model behavior is versioned by name and `-latest` aliases. Pin dated model names in production.

## Next steps

- [Authentication](../01-getting-started/02-authentication.md)
- [Models & pricing](04-models-and-pricing.md)
- [Common parameters](../02-api-reference/14-common-parameters.md)
