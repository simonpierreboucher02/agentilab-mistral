# 04 — Security

The Mistral MCP server handles a long-lived secret (your `MISTRAL_API_KEY`) that can spend real money. Treat it accordingly.

---

## The key is money

Your `MISTRAL_API_KEY` authorizes paid token, OCR, and embedding usage against your account. Anyone who obtains it can spend your balance. Protect it like a credit card number.

---

## Built-in protections

| Protection | What it does |
|------------|--------------|
| **Key redaction** | The server scrubs the API key from logs and error messages, so it never appears in transcripts, stack traces, or debug output. |
| **Env-only key** | The key is read **only** from `MISTRAL_API_KEY`. It is never accepted as a tool argument, so it cannot leak through call payloads. |
| **Typed errors** | Errors are normalized into typed envelopes before surfacing, preventing raw upstream responses (which could echo headers) from leaking secrets. |
| **All output redacted** | Every tool's output passes through redaction, so even a generic `mistral_request` response cannot echo the key. |

---

## Your responsibilities

1. **Never commit the real key.** Use the placeholder `your-mistral-api-key` in any config that lands in version control. Add config files containing secrets to `.gitignore`.
2. **Inject via secret store.** In production, supply `MISTRAL_API_KEY` from a secrets manager or environment, not a checked-in file.
3. **Use a per-app key.** Issue a dedicated key per deployment in the Mistral console so a leak is bounded and easy to rotate.
4. **Rotate on suspicion.** If a key may have leaked (e.g. pasted into a log, screen-shared), revoke it immediately in the Mistral console and issue a new one.
5. **Avoid `LOG_LEVEL=debug` in shared environments.** Even with redaction, verbose logs can reveal prompts and other sensitive content.

---

## Data flow and privacy

- Prompts, images, documents, and completions transit to Mistral's API. Sensitive data sent in `messages`, `prompt`, OCR documents, or image inputs is exposed to Mistral per its data policies.
- Image and document URLs you pass for vision/OCR are fetched by Mistral's servers — don't pass URLs to private resources you wouldn't want Mistral to access.
- Do not put secrets in prompts or system messages.

---

## Network

- All traffic goes to `MISTRAL_API_BASE_URL` (default `https://api.mistral.ai/v1`) over HTTPS.
- If you set a custom base URL (proxy/relay), ensure it is also HTTPS and trusted — it will see your key and traffic.

---

## Checklist

- [ ] Real key stored in a secret manager, never in git.
- [ ] Config files with secrets are git-ignored.
- [ ] Per-app key in the Mistral console.
- [ ] `LOG_LEVEL` not set to `debug` in production.
- [ ] Rotation plan if a key is exposed.
- [ ] No secrets placed in prompts/system messages.

See also: [Configuration](02-configuration.md), [Production Deployment](07-production-deployment.md).

> Verification needed: confirm key-scoping and data-policy details with <https://docs.mistral.ai>.
