# 07 — Production Deployment

Running the Mistral MCP server reliably and cost-safely in production.

---

## Transport: stdio vs. container

The server speaks MCP over **stdio**. Two common deployment shapes:

### Local stdio (desktop / single-user)

The MCP client (Claude Desktop, Claude Code, Cursor) launches the server as a child process via `command` + `args`. Simplest setup; the key lives in the client's `env` block.

```json
{
  "mcpServers": {
    "mistral": {
      "command": "node",
      "args": ["/absolute/path/to/mistral-mcp.mjs"],
      "env": { "MISTRAL_API_KEY": "your-mistral-api-key" }
    }
  }
}
```

### Containerized stdio (servers / shared hosts)

Package the prebuilt bundle into a container and launch it as the stdio command. Inject the key from the orchestrator's secret store.

```dockerfile
FROM node:20-slim
WORKDIR /app
COPY mistral-mcp.mjs ./
# MISTRAL_API_KEY supplied at runtime, never baked into the image
ENTRYPOINT ["node", "mistral-mcp.mjs"]
```

```bash
docker run --rm -i \
  -e MISTRAL_API_KEY="$MISTRAL_API_KEY" \
  -e MISTRAL_MAX_RETRIES="3" \
  mistral-mcp
```

> Use `-i` (interactive) so stdio stays connected. Do **not** bake the key into the image.

---

## Secrets

- Supply `MISTRAL_API_KEY` from a **secret manager** (Vault, AWS/GCP Secrets Manager, Kubernetes Secret), injected as an env var at launch.
- Never commit the key; use `your-mistral-api-key` in any tracked config.
- Use a **dedicated key** per deployment so a leak is bounded.
- Rely on the server's key redaction, and avoid `LOG_LEVEL=debug` in prod.

See [Security](04-security.md).

---

## Cost monitoring

| Mechanism | How |
|-----------|-----|
| Per-call usage | Read `usage` (`prompt_tokens`/`completion_tokens`/`total_tokens`) from each `mistral_chat`/`mistral_fim` response |
| Per-page OCR | Read `usage_info.pages_processed` from `mistral_ocr` |
| Account | Track spend in the Mistral console |

Operational practices:

- **Always pass `max_tokens`** in `mistral_chat`/`mistral_fim` to bound output cost.
- **Right-size the model** — `mistral-small-latest` for routine work; reserve medium/large for quality-critical tasks.
- **Batch embeddings** — one call with an array beats N single calls.
- **Cache OCR output** — pages are billed; don't re-OCR the same document.
- **Log model id + tokens** per call for auditing.

---

## Tuning

| Setting | Production guidance |
|---------|---------------------|
| `MISTRAL_TIMEOUT_MS` | Raise for large `max_tokens`, multi-page OCR, or big embedding batches (e.g. `120000`) |
| `MISTRAL_MAX_RETRIES` | `3` is sane; remember retries add latency and still bill on success |
| `LOG_LEVEL` | `info` or `warn` in prod; never `debug` on shared hosts |

---

## Health & readiness

- A successful `mistral_models` call is a good liveness check (validates key + connectivity).
- A tiny `mistral_chat` (`max_tokens: 1`) is a deeper readiness probe.
- Track `429` frequency; sustained rate limiting may mean you need to slow down or request higher limits.

---

## Reliability

- Let the server handle `429`/`5xx`/timeout/network retries with backoff (`MISTRAL_MAX_RETRIES`).
- For endpoints not wrapped by a dedicated tool (files, agents, batch, fine-tuning), reach them via `mistral_request`.
- Set generous `MISTRAL_TIMEOUT_MS` for OCR-heavy or large-output workloads to avoid premature timeouts.
- For high-volume offline work, consider the **Batch API** (via `mistral_request` to `/batch/jobs`) — roughly half the price of synchronous calls.

See [Configuration](02-configuration.md) and [Error Handling](05-error-handling.md).

> Verification needed: confirm deployment/limit details with <https://docs.mistral.ai>.
