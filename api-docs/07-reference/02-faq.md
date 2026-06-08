# FAQ

> Frequently asked questions about the Mistral API.

## Getting started

**What is the base URL?**
`https://api.mistral.ai/v1`.

**How do I authenticate?**
`Authorization: Bearer $MISTRAL_API_KEY`. Header-only.

**Where do I get a key?**
[console.mistral.ai](https://console.mistral.ai) (La Plateforme) → API Keys.

**Is there a free tier?**
Yes — La Plateforme has a free tier with daily token quotas; Codestral has a separate free tier for IDE integrations.

**What's the recommended default model?**
`mistral-small-latest` for cost; `mistral-large-latest` for quality.

## Compatibility

**Can I use the OpenAI SDK?**
Yes for chat — set `base_url="https://api.mistral.ai/v1"` and a Mistral model. Non-chat endpoints (FIM, OCR, etc.) need the official SDK. See [OpenAI SDK compatibility](../03-code-examples/06-openai-sdk-compatibility.md).

**Is there an official SDK?**
Yes — `mistralai` for Python and `@mistralai/mistralai` for TypeScript. See [Official SDK](../03-code-examples/05-official-sdk.md).

## Models

**How do I see available models?**
`GET /v1/models` — includes `capabilities` and `context_length`.

**What's the context window?**
Large/Small ≈ 128K; Codestral ≈ 32K. Verify via `GET /v1/models`.

**Which models do vision?**
Pixtral models (and any with `capabilities.vision: true`).

## Features

**Does Mistral support function calling?**
Yes — OpenAI-style `tools`. Force a tool with `tool_choice: "any"`. See [Tool use](../02-api-reference/08-tool-use-and-function-calling.md).

**Structured outputs?**
Yes — JSON mode and JSON Schema. See [Structured outputs](../02-api-reference/09-structured-outputs.md).

**Streaming?**
Yes — `stream: true` (SSE). See [Streaming](../02-api-reference/10-streaming.md).

**What is FIM?**
Fill-in-the-middle code completion with Codestral (`/v1/fim/completions`). See [FIM / Codestral](../02-api-reference/03-fim-codestral.md).

**Can Mistral read documents?**
Yes — the [OCR endpoint](../02-api-reference/05-ocr-and-documents.md) returns structured Markdown/JSON; Pixtral handles visual Q&A.

**Are there agents?**
Yes (beta) — Agents & Conversations with server-side tools (web search, code interpreter, document library). See [Agents](../02-api-reference/12-agents-and-conversations.md).

**Can I fine-tune?**
Yes — see [Fine-tuning](../02-api-reference/13-fine-tuning.md).

## Pricing & limits

**How is it priced?**
Per token (separate input/output). Batch API ~50% cheaper. See [Models & pricing](../00-overview/04-models-and-pricing.md).

**What are the rate limits?**
Per plan/workspace; free tier has daily quotas. `429` on exceed. Check the console.

**How do I cut cost?**
Smaller model, cap `max_tokens`, Batch API, trim history. See [Cost control](../05-production-patterns/01-cost-control.md).

## Operations

**Is the chat API stateless?**
Yes — resend `messages` each turn. The beta Conversations API offers server-side state.

**Where's data hosted?**
EU-based, GDPR-friendly infrastructure. Review data-usage terms for your plan.

## Related

- [Troubleshooting](03-troubleshooting.md)
- [Glossary](01-glossary.md)
- [Links & resources](05-links-and-resources.md)
