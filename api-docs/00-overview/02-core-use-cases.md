# Core Use Cases

> The most common things developers build on the Mistral API, with links to the reference pages and recipes.

## 1. Conversational assistants
`POST /v1/chat/completions` with `mistral-small-latest` (cheap) or `mistral-large-latest` (quality). Stream tokens for responsiveness.
- Ref: [Chat completions](../02-api-reference/01-chat-completions.md), [Streaming](../02-api-reference/10-streaming.md) · Recipe: [Simple chat](../06-recipes/01-simple-chat.md)

## 2. Code generation & completion
Use `codestral-latest` for generation, and `/v1/fim/completions` for IDE-grade fill-in-the-middle.
- Ref: [FIM / Codestral](../02-api-reference/03-fim-codestral.md) · Recipe: [Code completion](../06-recipes/02-code-completion.md)

## 3. Vision & document understanding
Pixtral models read images via `image_url` content parts.
- Ref: [Vision & multimodal](../02-api-reference/11-vision-and-multimodal.md) · Recipe: [Vision](../06-recipes/03-vision-image-understanding.md)

## 4. OCR / structured document extraction
The dedicated `/v1/ocr` endpoint turns PDFs/images into structured Markdown/JSON, preserving headings, tables, and figures.
- Ref: [OCR & document AI](../02-api-reference/05-ocr-and-documents.md) · Recipe: [OCR a document](../06-recipes/04-ocr-document.md)

## 5. Function calling & agents
OpenAI-style `tools` let the model call your functions; the beta Agents API adds server-side tools.
- Ref: [Tool use](../02-api-reference/08-tool-use-and-function-calling.md), [Agents](../02-api-reference/12-agents-and-conversations.md)

## 6. Structured data extraction
Force typed JSON with JSON mode / JSON Schema response formats.
- Ref: [Structured outputs](../02-api-reference/09-structured-outputs.md) · Recipe: [Structured extraction](../06-recipes/05-structured-extraction.md)

## 7. Semantic search & RAG
Embed text with `mistral-embed`, store vectors, retrieve, and ground answers.
- Integration: [RAG with Mistral](../04-agent-integrations/05-rag-with-mistral.md), [Embeddings](../02-api-reference/04-embeddings.md)

## 8. Content moderation
Classify text safety with the moderation endpoint.
- Ref: [Moderation](../02-api-reference/06-moderation.md)

## 9. Large async workloads
Run cheaper, high-throughput jobs via the Batch API.
- Ref: [Files & batch](../02-api-reference/07-files-and-batch.md)

## 10. Fine-tuning
Adapt a base model on your data via the fine-tuning API.
- Ref: [Fine-tuning](../02-api-reference/13-fine-tuning.md)

## Use-case → feature matrix

| Use case | Endpoint | Key feature |
|----------|----------|-------------|
| Chatbot | `/v1/chat/completions` | streaming, system prompts |
| Code completion | `/v1/fim/completions` | Codestral FIM |
| Vision | `/v1/chat/completions` | Pixtral `image_url` |
| OCR | `/v1/ocr` | structured doc output |
| Agents | `/v1/chat/completions`, `/v1/agents` | tools |
| Extraction | `/v1/chat/completions` | JSON Schema |
| RAG | `/v1/embeddings` | vectors + context |
| Moderation | `/v1/moderations` | safety labels |
| Batch | `/v1/batch` | cheaper async |
