# Environment Variables

> Store and load `MISTRAL_API_KEY` safely across shells, `.env` files, Docker, and CI.

The canonical variable name is:

```
MISTRAL_API_KEY
```

## Shell (macOS / Linux)

```bash
export MISTRAL_API_KEY="your-key"
```

Persist by adding to `~/.zshrc` / `~/.bashrc`, then `source` it.

## Shell (Windows)

```powershell
setx MISTRAL_API_KEY "your-key"     # future sessions
$env:MISTRAL_API_KEY = "your-key"   # current session
```

## `.env` files

```
MISTRAL_API_KEY=your-key
```

> **Warning:** Add `.env` to `.gitignore` before your first commit.

### Python

```python
from dotenv import load_dotenv
from mistralai import Mistral
import os

load_dotenv()
client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])
```

### Node.js

```javascript
import "dotenv/config";
const key = process.env.MISTRAL_API_KEY;
```

Or natively: `node --env-file=.env app.js`.

## Access by language

| Language | Access |
|----------|--------|
| Bash | `$MISTRAL_API_KEY` |
| Python | `os.environ["MISTRAL_API_KEY"]` |
| JS/TS | `process.env.MISTRAL_API_KEY` |

## Docker

```yaml
services:
  app:
    image: my-image
    environment:
      - MISTRAL_API_KEY=${MISTRAL_API_KEY}
```

Pass at runtime; never bake secrets into images.

## CI/CD

```yaml
# GitHub Actions
jobs:
  build:
    runs-on: ubuntu-latest
    env:
      MISTRAL_API_KEY: ${{ secrets.MISTRAL_API_KEY }}
    steps:
      - run: python run_tests.py
```

## Production secrets managers

Prefer AWS/GCP/Azure secret stores, Vault, or Doppler over plain env vars. Inject at startup; rotate without redeploying code. See [Security & keys](../05-production-patterns/04-security-and-keys.md).

## Validate at startup

```python
import os, sys
if not os.environ.get("MISTRAL_API_KEY"):
    sys.exit("MISTRAL_API_KEY is missing.")
```

## Next steps

- [Authentication](02-authentication.md)
- [Cost & billing](05-cost-and-billing.md)
- [Security & keys](../05-production-patterns/04-security-and-keys.md)
