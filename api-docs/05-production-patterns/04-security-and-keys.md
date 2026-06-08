# Security & Keys

> Protect your Mistral API keys and users: keep keys server-side, rotate, scope, and handle data responsibly (EU hosting helps).

## Golden rules

1. **Never expose keys client-side.** No keys in browser JS, mobile apps, or public repos.
2. **Use env vars / secret managers**, not hard-coded strings.
3. **Proxy through your backend** so the key never leaves your servers.
4. **Rotate** keys regularly and on any suspected leak.
5. **Scope** keys per environment and service.

## Why never client-side?

Anything shipped to a browser/mobile app can be extracted. A leaked key lets anyone spend on your account. Always call Mistral from a backend you control. See [Node + Express backend](../03-code-examples/07-node-express-backend.md).

## Storing keys

| Environment | Recommended |
|-------------|-------------|
| Local dev | `.env` (git-ignored) + `MISTRAL_API_KEY` |
| CI/CD | Encrypted secrets → env var |
| Production | Secret manager (AWS/GCP/Azure/Vault/Doppler) at runtime |

> **Warning:** Add `.env` to `.gitignore` before the first commit. If a key is committed, **rotate it** — git history is forever.

## Validate at startup

```python
import os, sys
if not os.environ.get("MISTRAL_API_KEY"):
    sys.exit("MISTRAL_API_KEY missing")
```

## Multiple, scoped keys

Separate keys per environment and service for narrow revocation:

- `prod-chat-service`
- `prod-batch-jobs`
- `staging`
- `local-dev-<name>`

> **Note:** Codestral has a **separate key/endpoint** option for IDE integrations — keep it distinct from your main key.

## Rotation procedure

1. Create a new key.
2. Deploy to the new env/secret.
3. Verify traffic uses it.
4. Revoke the old key.
5. Confirm no errors from lingering use.

Automate on a schedule and on incident.

## Detecting leaks

- **Pre-commit secret scanning** (gitleaks, trufflehog).
- **Log only redacted keys**, never the full secret.
- **Monitor spend** for anomalies.

## Securing your proxy

| Concern | Mitigation |
|---------|------------|
| Unauthenticated access | Require your own auth. |
| Abuse / runaway cost | Per-user rate limits, `max_tokens` caps. |
| Prompt injection | Treat output as untrusted; sanitize. |
| Tool misuse | Allowlist tools; sandbox & confirm. |
| Harmful content | Gate with `/v1/moderations`. |
| Data leakage | Don't mix users' data in shared contexts. |
| CORS | Restrict to your origins. |

## Data & privacy

- **EU hosting:** Mistral runs on EU-based, GDPR-friendly infrastructure — useful for European compliance.
- **Minimize** what you send (strip PII you don't need).
- **Review** Mistral's data-usage/retention terms for your plan before sending sensitive data.
- **Disclose** AI use to end users where required.

## Prompt-injection defense

- Keep authoritative instructions in the `system` role (and consider `safe_prompt`).
- Delimit untrusted content; treat it as data, not instructions.
- Never auto-execute model-proposed side effects without validation/confirmation.
- Constrain outputs with [structured outputs](../02-api-reference/09-structured-outputs.md).

## Security checklist

- [ ] No keys in client code or git.
- [ ] Keys in env/secret manager; `.env` git-ignored.
- [ ] All calls behind a backend proxy.
- [ ] Per-environment, per-service scoped keys.
- [ ] Rotation + secret scanning.
- [ ] Auth, rate limits, `max_tokens` on the proxy.
- [ ] Moderation on user content where appropriate.

## Related

- [Moderation](../02-api-reference/06-moderation.md)
- [Environment variables](../01-getting-started/04-environment-variables.md)
- [Node + Express backend](../03-code-examples/07-node-express-backend.md)
