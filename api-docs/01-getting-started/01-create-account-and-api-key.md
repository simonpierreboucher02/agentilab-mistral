# Create an Account & API Key

> Set up your Mistral account on La Plateforme, generate an API key, and verify it.

## 1. Create an account

1. Go to [console.mistral.ai](https://console.mistral.ai) (La Plateforme).
2. Sign in or sign up.
3. Complete workspace/organization setup.

## 2. Billing & free tier

La Plateforme offers a **free tier** with daily token quotas for experimentation. For production throughput, add billing:

1. Open **Billing** in the console.
2. Add a payment method / activate a paid plan.
3. Review your rate limits and quotas.

See [Cost & billing](05-cost-and-billing.md).

## 3. Generate an API key

1. Open **API Keys** in the console.
2. Click **Create new key**.
3. Name it (e.g. `prod-backend`, `local-dev`).
4. Copy it immediately — it is shown once.

> **Warning:** Treat the key like a password. Store it in a secrets manager or env var, never in source control or client-side code.

## 4. Store as an environment variable

```bash
# macOS / Linux (persist in ~/.zshrc or ~/.bashrc)
export MISTRAL_API_KEY="your-key"
```

```powershell
# Windows PowerShell
setx MISTRAL_API_KEY "your-key"
```

See [Environment variables](04-environment-variables.md).

## 5. Verify the key

```bash
curl https://api.mistral.ai/v1/models \
  -H "Authorization: Bearer $MISTRAL_API_KEY"
```

A `200` with a model list means you're ready. `401` = bad key.

## 6. First generation

```bash
curl https://api.mistral.ai/v1/chat/completions \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"mistral-small-latest","messages":[{"role":"user","content":"Say hi."}]}'
```

Continue to [Your first request](03-first-request.md).

## Managing keys

- Use separate keys per environment/service so you can revoke narrowly.
- Rotate periodically: create new, deploy, then revoke old.
- Note: **Codestral** has a separate API key/endpoint option for IDE integrations — check the console.

## Next steps

- [Authentication](02-authentication.md)
- [Your first request](03-first-request.md)
- [Security & keys](../05-production-patterns/04-security-and-keys.md)
