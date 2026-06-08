# Fine-tuning

> Adapt a Mistral base model to your data via the fine-tuning API: upload a training file, create a job, monitor it, then use the resulting model.

> **Note:** Exact field names and supported base models evolve. Confirm details and which models support fine-tuning (`capabilities.fine_tuning: true`) at [docs.mistral.ai](https://docs.mistral.ai) and via `GET /v1/models`.

## When to fine-tune

- You need a consistent **style/format** not reliably achieved by prompting.
- You have **domain-specific** behavior with many examples.
- You want **smaller-model** quality on a narrow task (cost/latency).

Try prompting, few-shot, and RAG first; fine-tune when those plateau.

## Workflow

```
1. Prepare a JSONL training file (chat format)
2. Upload it (purpose="fine-tune")
3. Create a fine-tuning job
4. Monitor until completed
5. Use the fine-tuned model id in chat calls
```

## 1. Training file format

JSONL, one conversation per line:

```json
{"messages": [{"role": "system", "content": "You are a support bot."}, {"role": "user", "content": "How do I reset my password?"}, {"role": "assistant", "content": "Go to Settings > Security > Reset password."}]}
{"messages": [{"role": "user", "content": "Where are my invoices?"}, {"role": "assistant", "content": "Under Billing > Invoices."}]}
```

## 2. Upload

```python
import os
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

with open("train.jsonl", "rb") as f:
    train_file = client.files.upload(
        file={"file_name": "train.jsonl", "content": f.read()},
        purpose="fine-tune",
    )
```

## 3. Create a job

```python
job = client.fine_tuning.jobs.create(
    model="mistral-small-latest",      # a fine-tunable base model
    training_files=[{"file_id": train_file.id, "weight": 1}],
    hyperparameters={"training_steps": 100, "learning_rate": 0.0001},
)
print("job:", job.id, job.status)
```

## 4. Monitor

```python
import time
while True:
    job = client.fine_tuning.jobs.get(job_id=job.id)
    print(job.status)
    if job.status in ("SUCCESS", "FAILED", "CANCELLED"):
        break
    time.sleep(10)
```

## 5. Use the fine-tuned model

```python
ft_model = job.fine_tuned_model  # the new model id
resp = client.chat.complete(
    model=ft_model,
    messages=[{"role": "user", "content": "How do I reset my password?"}],
)
print(resp.choices[0].message.content)
```

## Fine-tuning endpoints

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/v1/fine_tuning/jobs` | Create a job. |
| `GET` | `/v1/fine_tuning/jobs` | List jobs. |
| `GET` | `/v1/fine_tuning/jobs/{id}` | Get job status. |
| `POST` | `/v1/fine_tuning/jobs/{id}/cancel` | Cancel a job. |

## Best practices

- **Quality over quantity:** clean, representative examples beat volume.
- **Hold out** a validation set to measure improvement.
- **Match inference format** to training format (same system prompt style).
- **Version** your datasets and resulting model ids.
- **Re-evaluate** vs prompting/RAG to confirm fine-tuning earns its keep.

## Related

- [Files & batch](07-files-and-batch.md)
- [Models endpoint](02-models.md)
- [Cost control](../05-production-patterns/01-cost-control.md)
