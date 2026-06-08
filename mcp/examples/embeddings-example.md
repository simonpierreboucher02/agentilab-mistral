# Example — Embeddings for Search & RAG

Use `mistral_embeddings` to turn text into vectors for semantic search, clustering, and retrieval-augmented generation (RAG).

---

## Goal

Embed a batch of document chunks, then embed a query and find the closest chunk.

## Step 1 — embed documents (batch in one call)

Pass an **array** to `input` to embed many strings in a single request — far cheaper and faster than one call per item.

```json
{
  "name": "mistral_embeddings",
  "arguments": {
    "input": [
      "Mistral Large is a top-tier reasoning model.",
      "Codestral is optimized for code generation and FIM.",
      "Pixtral adds vision to the Mistral family."
    ],
    "model": "mistral-embed"
  }
}
```

**Output:**

```json
{
  "object": "list",
  "model": "mistral-embed",
  "data": [
    { "object": "embedding", "index": 0, "embedding": [0.0123, -0.0456, "...1024 dims..."] },
    { "object": "embedding", "index": 1, "embedding": [0.0210, 0.0099, "..."] },
    { "object": "embedding", "index": 2, "embedding": [-0.0071, 0.0333, "..."] }
  ],
  "usage": { "prompt_tokens": 33, "total_tokens": 33 }
}
```

- Each `data[]` entry corresponds to the input at the same `index`.
- `mistral-embed` returns **1024-dimensional** vectors.

## Step 2 — embed the query

```json
{
  "name": "mistral_embeddings",
  "arguments": { "input": "Which model generates code?", "model": "mistral-embed" }
}
```

## Step 3 — rank by cosine similarity (in your app)

```python
import numpy as np

def cosine(a, b):
    a, b = np.array(a), np.array(b)
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))

# doc_vecs: the 3 embeddings from Step 1; q: the query embedding from Step 2
scores = [cosine(q, d) for d in doc_vecs]
best = int(np.argmax(scores))   # -> 1, the Codestral chunk
```

The Codestral chunk (`index 1`) wins — feed it to `mistral_chat` as context for a grounded answer.

---

## Code embeddings

For embedding source code, use `codestral-embed` instead of `mistral-embed`:

```json
{
  "name": "mistral_embeddings",
  "arguments": {
    "input": ["def add(a, b): return a + b", "function sum(a, b) { return a + b }"],
    "model": "codestral-embed"
  }
}
```

---

## Tips

- **Batch** inputs into one array — minimizes calls and latency.
- **Keep dimensions consistent** — don't mix vectors from different embedding models in the same index.
- **Chunk thoughtfully** — embed coherent, self-contained passages for the best retrieval.
- **Cache** embeddings — they're stable for a given input + model; never re-embed unchanged text.

See [Tools Reference](../docs/03-tools-reference.md) and [Agent Usage](../docs/06-agent-usage.md).
