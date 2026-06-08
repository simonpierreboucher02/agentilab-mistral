# Embeddings

> `POST /v1/embeddings` — turn text into vectors with `mistral-embed` for semantic search, clustering, and RAG.

## Endpoint

```
POST https://api.mistral.ai/v1/embeddings
```

## Request body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | ✅ | `mistral-embed`. |
| `input` | string or array | ✅ | One or more texts to embed. |

## cURL

```bash
curl https://api.mistral.ai/v1/embeddings \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"mistral-embed","input":["hello world","bonjour le monde"]}'
```

## Response

```json
{
  "id": "...",
  "object": "list",
  "model": "mistral-embed",
  "data": [
    {"object": "embedding", "index": 0, "embedding": [0.01, -0.02, ...]},
    {"object": "embedding", "index": 1, "embedding": [0.03, 0.00, ...]}
  ],
  "usage": {"prompt_tokens": 8, "total_tokens": 8}
}
```

Each `data[i].embedding` is a float vector. Order matches `input` order.

## Python — official SDK

```python
import os
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

resp = client.embeddings.create(
    model="mistral-embed",
    inputs=["The cat sat on the mat.", "A dog ran in the park."],
)
vectors = [d.embedding for d in resp.data]
print(len(vectors), "vectors of dim", len(vectors[0]))
```

## Cosine similarity

```python
import numpy as np

def cosine(a, b):
    a, b = np.array(a), np.array(b)
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))

print(cosine(vectors[0], vectors[1]))
```

## Semantic search (minimal)

```python
import numpy as np

docs = ["Return policy is 30 days.", "We ship worldwide.", "Support is 24/7."]
doc_vecs = [d.embedding for d in
            client.embeddings.create(model="mistral-embed", inputs=docs).data]

def search(query, k=2):
    qv = client.embeddings.create(model="mistral-embed", inputs=[query]).data[0].embedding
    scored = sorted(((cosine(qv, dv), doc) for dv, doc in zip(doc_vecs, docs)), reverse=True)
    return scored[:k]

print(search("How long to return an item?"))
```

## Best practices

- **Batch** many inputs per call to reduce overhead.
- **Normalize** vectors if your store expects unit length.
- **Store** vectors in a vector DB (pgvector, Pinecone, FAISS, Qdrant).
- **Same model** for indexing and querying.
- **Chunk** long documents before embedding.

## Related

- [RAG with Mistral](../04-agent-integrations/05-rag-with-mistral.md)
- [Cost & billing](../01-getting-started/05-cost-and-billing.md)
- [Models endpoint](02-models.md)
