# What is Mistral AI?

> Mistral AI is a European AI company building open and commercial LLMs. Its developer API ("La Plateforme") serves chat, code, vision, embeddings, OCR, and moderation models over a REST interface.

## Overview

**Mistral AI** is a Paris-based AI lab known for high-quality open-weight and commercial models. The **Mistral API** exposes these models to developers at:

```
https://api.mistral.ai/v1
```

The platform is EU-hosted (GDPR-friendly), ships official Python and TypeScript SDKs (`mistralai`), and uses an OpenAI-style chat shape that makes adoption straightforward.

## What you can build

- **Chatbots & assistants** with Mistral Large/Medium/Small.
- **Code tools** with Codestral, including fill-in-the-middle (FIM) completion.
- **Vision apps** with Pixtral (text + image understanding).
- **Document AI** with the dedicated OCR endpoint (structured Markdown/JSON output).
- **Semantic search / RAG** with `mistral-embed`.
- **Content safety** with the moderation endpoint.
- **Agents** with server-side tools (beta Agents & Conversations API).
- **Batch jobs** at reduced cost for large async workloads.

## The model families

| Family | Examples | Role |
|--------|----------|------|
| Flagship | `mistral-large-latest` | Best reasoning & instruction following. |
| Balanced | `mistral-medium-latest` | Quality/cost middle ground. |
| Efficient | `mistral-small-latest` | Cheap, fast general workhorse. |
| Edge | `ministral-8b-latest`, `ministral-3b-latest` | Tiny, low-cost, on-device class. |
| Code | `codestral-latest` | Code generation + FIM (32K context). |
| Vision | `pixtral-*` | Multimodal text + image. |
| Embeddings | `mistral-embed` | Vector embeddings. |
| Moderation | `mistral-moderation-latest` | Safety classification. |
| OCR | Mistral OCR | Document understanding. |

> **Warning:** Model names, context sizes, and prices change. **Always verify against `GET /v1/models`** and [docs.mistral.ai](https://docs.mistral.ai) before pinning a model.

## Key technical properties

- **OpenAI-style chat:** `messages` with `system`/`user`/`assistant`/`tool` roles; `choices[].message.content` responses.
- **Function calling:** OpenAI-style `tools`, `tool_choice`, and `tool_calls`.
- **Structured outputs:** JSON mode and JSON Schema response formats.
- **Streaming:** SSE `data:` chunks.
- **Vision:** Pixtral models accept `image_url` content parts.
- **FIM:** Codestral supports `prompt` + `suffix` fill-in-the-middle via `/v1/fim/completions`.
- **Large context:** Large/Small ~128K tokens; Codestral ~32K.
- **EU data residency:** infrastructure hosted in the EU.

## Where Mistral fits

Mistral is a **first-party model provider** (like OpenAI, Anthropic, xAI). You get direct access to Mistral models, native features (Codestral FIM, OCR, Pixtral vision, agents), Mistral billing, and EU hosting. The chat API's OpenAI-like shape keeps migration cheap.

## Next steps

- [Core use cases](02-core-use-cases.md)
- [API design & authentication](03-api-design-and-auth.md)
- [Models & pricing](04-models-and-pricing.md)
- [Create an account & API key](../01-getting-started/01-create-account-and-api-key.md)
