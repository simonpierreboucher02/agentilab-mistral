# Mistral AI API Documentation

> Ultra-detailed, runnable reference for the **Mistral AI API** — chat, code (Codestral + FIM), embeddings, vision (Pixtral), OCR, moderation, agents, batch, and fine-tuning, served from EU-hosted infrastructure.

The Mistral API exposes Mistral's open and commercial models through a REST interface at `https://api.mistral.ai/v1`. It ships official Python and TypeScript SDKs (`mistralai`) and is broadly OpenAI-style in its chat shape.

```bash
curl https://api.mistral.ai/v1/chat/completions \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "mistral-small-latest",
    "messages": [{"role": "user", "content": "Hello, Mistral!"}]
  }'
```

---

## Quickstart (60 seconds)

1. **Create an account** at [console.mistral.ai](https://console.mistral.ai) ("La Plateforme") and generate an API key.
2. **Export the key:**
   ```bash
   export MISTRAL_API_KEY="your-key"
   ```
3. **Send your first request** with the official SDK:
   ```python
   import os
   from mistralai import Mistral

   client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])
   resp = client.chat.complete(
       model="mistral-small-latest",
       messages=[{"role": "user", "content": "Hello, Mistral!"}],
   )
   print(resp.choices[0].message.content)
   ```

> **Note:** Authentication is via the `Authorization: Bearer <key>` HTTP header. Treat your key like a password and keep it server-side.

---

## Why Mistral?

| Capability | Summary |
|------------|---------|
| **Open + commercial models** | Mistral Large/Medium/Small, Ministral, Codestral, Pixtral, Embed, plus open-weight releases. |
| **Code-specialist** | Codestral with fill-in-the-middle (FIM) for IDE-grade completion. |
| **Vision** | Pixtral models accept text + image inputs. |
| **OCR / document AI** | Dedicated `/v1/ocr` endpoint that returns structured Markdown/JSON. |
| **Function calling & JSON** | OpenAI-style tools + structured outputs / JSON mode. |
| **EU hosting** | GDPR-friendly, EU-based infrastructure; free tier available. |
| **Agents & Conversations** | Beta server-side agents with tools (web search, code, document library). |
| **Batch** | 50% cheaper asynchronous batch processing. |

---

## Documentation map

### 00 — Overview
- [What is Mistral AI?](00-overview/01-what-is-mistral.md)
- [Core use cases](00-overview/02-core-use-cases.md)
- [API design & authentication](00-overview/03-api-design-and-auth.md)
- [Models & pricing](00-overview/04-models-and-pricing.md)
- [Comparison vs OpenAI / Anthropic / xAI](00-overview/05-comparison.md)

### 01 — Getting started
- [Create an account & API key](01-getting-started/01-create-account-and-api-key.md)
- [Authentication](01-getting-started/02-authentication.md)
- [Your first request](01-getting-started/03-first-request.md)
- [Environment variables](01-getting-started/04-environment-variables.md)
- [Cost & billing](01-getting-started/05-cost-and-billing.md)

### 02 — API reference
- [Chat completions](02-api-reference/01-chat-completions.md)
- [Models endpoint](02-api-reference/02-models.md)
- [FIM / Codestral](02-api-reference/03-fim-codestral.md)
- [Embeddings](02-api-reference/04-embeddings.md)
- [OCR & document AI](02-api-reference/05-ocr-and-documents.md)
- [Moderation / classifiers](02-api-reference/06-moderation.md)
- [Files & batch](02-api-reference/07-files-and-batch.md)
- [Tool use & function calling](02-api-reference/08-tool-use-and-function-calling.md)
- [Structured outputs & JSON mode](02-api-reference/09-structured-outputs.md)
- [Streaming](02-api-reference/10-streaming.md)
- [Vision & multimodal (Pixtral)](02-api-reference/11-vision-and-multimodal.md)
- [Agents & conversations (beta)](02-api-reference/12-agents-and-conversations.md)
- [Fine-tuning](02-api-reference/13-fine-tuning.md)
- [Common parameters](02-api-reference/14-common-parameters.md)
- [Errors & rate limits](02-api-reference/15-errors-and-rate-limits.md)
- [All endpoints](02-api-reference/16-all-endpoints.md)

### 03 — Code examples
- [cURL](03-code-examples/01-curl-examples.md)
- [Python](03-code-examples/02-python-examples.md)
- [JavaScript](03-code-examples/03-javascript-examples.md)
- [TypeScript](03-code-examples/04-typescript-examples.md)
- [Official SDK (mistralai)](03-code-examples/05-official-sdk.md)
- [OpenAI SDK compatibility](03-code-examples/06-openai-sdk-compatibility.md)
- [Node + Express backend](03-code-examples/07-node-express-backend.md)

### 04 — Agent integrations
- [Using Mistral as an LLM agent tool](04-agent-integrations/01-llm-agent-tool.md)
- [Tool calling](04-agent-integrations/02-tool-calling.md)
- [Streaming agents](04-agent-integrations/03-streaming-agents.md)
- [MCP server integration](04-agent-integrations/04-mcp-server-integration.md)
- [RAG with Mistral](04-agent-integrations/05-rag-with-mistral.md)

### 05 — Production patterns
- [Cost control](05-production-patterns/01-cost-control.md)
- [Rate limits & retries](05-production-patterns/02-rate-limits-and-retries.md)
- [Reliability & fallback](05-production-patterns/03-reliability-and-fallback.md)
- [Security & keys](05-production-patterns/04-security-and-keys.md)

### 06 — Recipes
- [Simple chat](06-recipes/01-simple-chat.md)
- [Code completion with Codestral](06-recipes/02-code-completion.md)
- [Vision / image understanding](06-recipes/03-vision-image-understanding.md)
- [OCR a document](06-recipes/04-ocr-document.md)
- [Structured extraction](06-recipes/05-structured-extraction.md)

### 07 — Reference
- [Glossary](07-reference/01-glossary.md)
- [FAQ](07-reference/02-faq.md)
- [Troubleshooting](07-reference/03-troubleshooting.md)
- [Popular models](07-reference/04-popular-models.md)
- [Links & resources](07-reference/05-links-and-resources.md)

---

## At a glance

| Item | Value |
|------|-------|
| Base URL | `https://api.mistral.ai/v1` |
| Auth header | `Authorization: Bearer $MISTRAL_API_KEY` |
| Default chat model | `mistral-small-latest` (cost) / `mistral-large-latest` (quality) |
| Official SDKs | `mistralai` (Python, TypeScript) |
| Console | [console.mistral.ai](https://console.mistral.ai) |
| Official docs | [docs.mistral.ai](https://docs.mistral.ai) |

> All examples use the `MISTRAL_API_KEY` environment variable. Never hard-code a real key in source, commits, or client-side code.
