# RAG with Mistral

> Build retrieval-augmented generation on Mistral — `mistral-embed` for retrieval, large context for grounding, OCR for documents, and JSON Schema for cited answers.

## Pipeline

```
Query → Embed (mistral-embed) → Vector search → Top-k chunks → Build prompt → Chat → Answer (+ citations)
```

## Embedding & retrieval

```python
import os, numpy as np
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

def embed(texts):
    return [d.embedding for d in client.embeddings.create(model="mistral-embed", inputs=texts).data]

def cosine(a, b):
    a, b = np.array(a), np.array(b)
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))

docs = [
    {"id": "doc1", "text": "The refund window is 30 days from purchase."},
    {"id": "doc2", "text": "Refunds go to the original payment method."},
    {"id": "doc3", "text": "We ship worldwide within 5 business days."},
]
doc_vecs = embed([d["text"] for d in docs])

def retrieve(query, k=2):
    qv = embed([query])[0]
    ranked = sorted(zip((cosine(qv, dv) for dv in doc_vecs), docs), key=lambda x: -x[0])
    return [d for _, d in ranked[:k]]
```

## Grounded generation

```python
SYSTEM = ("Answer ONLY using the provided context. If not present, say you don't know. "
          "Cite sources by their [id].")

def build_context(chunks):
    return "\n\n".join(f"[{c['id']}] {c['text']}" for c in chunks)

def rag_answer(question):
    chunks = retrieve(question)
    resp = client.chat.complete(
        model="mistral-small-latest",
        temperature=0.2,
        messages=[
            {"role": "system", "content": SYSTEM},
            {"role": "user", "content": f"Context:\n{build_context(chunks)}\n\nQuestion: {question}"},
        ],
    )
    return resp.choices[0].message.content

print(rag_answer("How long do I have to request a refund?"))
```

## Cited, structured answers

```python
import json

schema = {
    "type": "object",
    "properties": {
        "answer": {"type": "string"},
        "citations": {"type": "array", "items": {"type": "string"}},
        "grounded": {"type": "boolean"},
    },
    "required": ["answer", "citations", "grounded"],
    "additionalProperties": False,
}

resp = client.chat.complete(
    model="mistral-small-latest",
    messages=[
        {"role": "system", "content": SYSTEM},
        {"role": "user", "content": f"Context:\n{build_context(retrieve('refund window'))}\n\nQuestion: refund window?"},
    ],
    response_format={"type": "json_schema",
                     "json_schema": {"name": "rag", "strict": True, "schema": schema}},
)
print(json.loads(resp.choices[0].message.content))
```

## RAG over documents (OCR)

For PDFs/scans, run [OCR](../02-api-reference/05-ocr-and-documents.md) first to get clean Markdown (tables/headings preserved), chunk it, embed, and proceed. Or use the beta Agents **document library** tool to let Mistral retrieve from your uploaded docs server-side ([Agents](../02-api-reference/12-agents-and-conversations.md)).

## Best practices

- **Ground strictly:** answer only from context; say "I don't know" otherwise.
- **Return citations** for verifiability.
- **Rerank** retrieved chunks; quality > quantity.
- **Same embedding model** for index and query.
- **Chunk by tokens** and keep semantic boundaries.
- **Low temperature** (0–0.3) for faithful answers.

## Related

- [Embeddings](../02-api-reference/04-embeddings.md)
- [OCR & document AI](../02-api-reference/05-ocr-and-documents.md)
- [Structured outputs](../02-api-reference/09-structured-outputs.md)
