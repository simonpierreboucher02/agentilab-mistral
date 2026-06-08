# Links & Resources

> Official Mistral links, key endpoints, environment setup, and where to go next.

## Official Mistral

| Resource | URL |
|----------|-----|
| Console (La Plateforme) | https://console.mistral.ai |
| Documentation | https://docs.mistral.ai |
| API reference | https://docs.mistral.ai/api |
| Models (docs) | https://docs.mistral.ai/getting-started/models |
| Pricing | https://mistral.ai/pricing |
| Agents (beta) | https://docs.mistral.ai/api/endpoint/beta/agents |
| OCR | https://docs.mistral.ai/api/endpoint/ocr |
| Batch | https://docs.mistral.ai/capabilities/batch |

## API quick reference

```
Base URL:        https://api.mistral.ai/v1
Auth header:     Authorization: Bearer $MISTRAL_API_KEY
Default chat:    mistral-small-latest (cost) / mistral-large-latest (quality)
```

### Endpoints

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

## SDKs

| SDK | Install | Notes |
|-----|---------|-------|
| Official (Python) | `pip install mistralai` | Full coverage. |
| Official (Node/TS) | `npm install @mistralai/mistralai` | Full coverage. |
| OpenAI SDK (chat) | `pip install openai` | `base_url="https://api.mistral.ai/v1"`; chat only. |
| HTTP | `requests` / `fetch` | Any endpoint. |

## Environment setup

```bash
export MISTRAL_API_KEY="your-key"
```

| Language | Access |
|----------|--------|
| Bash | `$MISTRAL_API_KEY` |
| Python | `os.environ["MISTRAL_API_KEY"]` |
| JS/TS | `process.env.MISTRAL_API_KEY` |

## AgentiLab tooling

- **MCP server (`mistral-mcp`):** standalone Node.js (Node ≥ 18, stdio) server exposing 7 tools — `mistral_chat`, `mistral_models`, `mistral_embeddings`, `mistral_fim`, `mistral_ocr`, `mistral_moderations`, `mistral_request`. Install with `curl -fsSL https://www.agentilab.ai/prebuilt/mistral.mjs -o mistral-mcp.mjs`, then run `MISTRAL_API_KEY=your-mistral-api-key node mistral-mcp.mjs`. See [MCP README](../../mcp/README.md), [Tools Reference](../../mcp/docs/03-tools-reference.md), and [MCP server integration](../04-agent-integrations/04-mcp-server-integration.md).
- **Skill:** [`skill/SKILL.md`](../../skill/SKILL.md) — the agent playbook for using Mistral well.

## This documentation

### Start here
- [README / landing](../README.md)
- [What is Mistral AI?](../00-overview/01-what-is-mistral.md)
- [Your first request](../01-getting-started/03-first-request.md)

### Reference
- [All endpoints](../02-api-reference/16-all-endpoints.md)
- [Common parameters](../02-api-reference/14-common-parameters.md)
- [Errors & rate limits](../02-api-reference/15-errors-and-rate-limits.md)

### Build
- [Python examples](../03-code-examples/02-python-examples.md)
- [Official SDK](../03-code-examples/05-official-sdk.md)
- [Recipes](../06-recipes/01-simple-chat.md)

### Operate
- [Cost control](../05-production-patterns/01-cost-control.md)
- [Rate limits & retries](../05-production-patterns/02-rate-limits-and-retries.md)
- [Security & keys](../05-production-patterns/04-security-and-keys.md)

## AgentiLab fetchable raw base

```
https://www.agentilab.ai/fetch/mistral
```

## Help

- **Errors:** [Troubleshooting](03-troubleshooting.md)
- **Questions:** [FAQ](02-faq.md)
- **Terms:** [Glossary](01-glossary.md)

> **Note:** Mistral evolves quickly. The live API (`GET /v1/models`) and [docs.mistral.ai](https://docs.mistral.ai) are authoritative for current models, pricing, and limits.
