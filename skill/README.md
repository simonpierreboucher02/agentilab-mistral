# Mistral Skill

This skill teaches an agent how to use the **Mistral AI API** and the **`mistral-mcp` server** effectively: one API key and one OpenAI-compatible interface for chat, vision (Pixtral), Codestral code completion (FIM), embeddings, OCR, and moderation.

---

## What's here

| File | Purpose |
|------|---------|
| [SKILL.md](SKILL.md) | The featured playbook — 17 numbered sections, imperative voice |
| [reference/models.md](reference/models.md) | Model families, defaults, discovery, popular ids |
| [reference/endpoints.md](reference/endpoints.md) | The 7 tools + pointer to API docs |
| [reference/parameters.md](reference/parameters.md) | Chat / FIM / embeddings / OCR parameters |
| [reference/common-errors.md](reference/common-errors.md) | Error catalog + reactions |
| [reference/best-practices.md](reference/best-practices.md) | Model choice, cost, reliability, security |
| [recipes/simple-chat.md](recipes/simple-chat.md) | Run a basic chat completion |
| [recipes/vision-understanding.md](recipes/vision-understanding.md) | Analyze an image with Pixtral |
| [recipes/embeddings-and-rag.md](recipes/embeddings-and-rag.md) | Embed + retrieve + answer (RAG) |
| [recipes/ocr-a-document.md](recipes/ocr-a-document.md) | Extract Markdown from a PDF/image |
| [prompts/model-selection.md](prompts/model-selection.md) | Reusable model-selection prompt template |
| [prompts/code-and-fim.md](prompts/code-and-fim.md) | Reusable code / FIM prompt template |
| [tests/skill-evaluation.md](tests/skill-evaluation.md) | Evaluation checklist |
| [tests/failure-cases.md](tests/failure-cases.md) | Bad behaviors + corrected versions |

## Skill vs. MCP server

- The **MCP server** (`../mcp/`) is the runtime that exposes 7 callable tools.
- This **skill** is the guidance an agent reads to use those tools well.

Use both together. Start with [SKILL.md](SKILL.md).

## Quick start

1. Ensure the `mistral-mcp` server is configured with `MISTRAL_API_KEY` (install via `curl ...prebuilt/mistral.mjs`).
2. Default to `mistral-small-latest` with a `max_tokens` cap; use `codestral-latest` for code FIM and `pixtral-12b-2409` for vision.
3. Discover model ids with `mistral_models` rather than hardcoding.
4. Cite the model id and usage tokens in every answer.

> Verification needed: confirm details with <https://docs.mistral.ai>.
