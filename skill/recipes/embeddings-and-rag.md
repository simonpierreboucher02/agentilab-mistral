# Recipe — Embeddings & RAG

## Goal

Build a minimal retrieval-augmented generation (RAG) flow: embed documents, embed a query, retrieve the closest chunks, and answer with `mistral_chat` grounded in those chunks.

## When

Q&A over your own documents, semantic search, deduplication, or clustering — anything where you need to find relevant text before generating.

## Inputs

| Input | Example |
|-------|---------|
| Document chunks | An array of strings |
| Query | A user question |
| Embedding model | `mistral-embed` (text) / `codestral-embed` (code) |
| Chat model | `mistral-small-latest` (cheap) or larger for quality |

## Steps

1. **Chunk** your documents into coherent passages.
2. **Embed** all chunks in **one** `mistral_embeddings` call (pass an array).
3. **Store** vectors with their source text (in your app / vector DB).
4. **Embed** the query.
5. **Retrieve** the top-k chunks by cosine similarity.
6. **Answer** with `mistral_chat`, passing the retrieved chunks as context.
7. Cite the chat model id + tokens.

## Example

### Step 2 — embed chunks (batched)

```json
{
  "name": "mistral_embeddings",
  "arguments": {
    "input": [
      "Codestral is optimized for code generation and fill-in-the-middle.",
      "Pixtral adds vision capabilities to the Mistral family.",
      "Mistral Large is the top-tier reasoning model."
    ],
    "model": "mistral-embed"
  }
}
```

Returns three 1024-dim vectors (`data[].embedding`), one per input in order.

### Step 4 — embed the query

```json
{ "name": "mistral_embeddings", "arguments": { "input": "Which model generates code?" } }
```

### Step 5 — retrieve (in your app)

```python
import numpy as np

def cosine(a, b):
    a, b = np.array(a), np.array(b)
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))

scores = [cosine(query_vec, v) for v in chunk_vecs]
top = sorted(range(len(scores)), key=lambda i: scores[i], reverse=True)[:2]
context = "\n\n".join(chunks[i] for i in top)   # -> the Codestral + Mistral Large chunks
```

### Step 6 — answer grounded in context

```json
{
  "name": "mistral_chat",
  "arguments": {
    "model": "mistral-small-latest",
    "messages": [
      { "role": "system", "content": "Answer ONLY from the provided context. If unknown, say so." },
      { "role": "user", "content": "Context:\n<retrieved chunks>\n\nQuestion: Which model generates code?" }
    ],
    "max_tokens": 120
  }
}
```

## Output

A grounded answer plus the chunks that supported it. Cite the chat model id + tokens.

## Edge cases

- **Mixed dimensions** → never mix vectors from different embedding models in one index.
- **No relevant chunk** → if top similarity is low, tell the user the answer isn't in the corpus.
- **Code corpora** → use `codestral-embed` for embedding source code.
- **Large corpora** → batch embeddings in chunks of many strings per call; cache vectors.

## Production notes

- Embeddings are stable per input+model — **cache** them and only re-embed changed text.
- Store the source text alongside each vector so you can build the context window.
- Keep retrieved context within the chat model's window; trim to top-k.

See the MCP [embeddings example](../../mcp/examples/embeddings-example.md) and [reference/best-practices.md](../reference/best-practices.md).
