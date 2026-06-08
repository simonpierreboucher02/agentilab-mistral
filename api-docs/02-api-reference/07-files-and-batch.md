# Files & Batch

> Upload files (`/v1/files`) for OCR, fine-tuning, and batch jobs; run large async workloads at ~50% cost with the Batch API (`/v1/batch`).

## Files

### Upload

```
POST https://api.mistral.ai/v1/files
```

Multipart upload with a `purpose` (e.g. `ocr`, `fine-tune`, `batch`).

```python
import os
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

with open("data.jsonl", "rb") as f:
    uploaded = client.files.upload(
        file={"file_name": "data.jsonl", "content": f.read()},
        purpose="batch",
    )
print(uploaded.id)
```

### List / retrieve / delete

```python
client.files.list()
client.files.retrieve(file_id=uploaded.id)
client.files.delete(file_id=uploaded.id)
```

### Signed URL (e.g. for OCR)

```python
signed = client.files.get_signed_url(file_id=uploaded.id)
print(signed.url)
```

## Batch API

The Batch API processes many requests asynchronously at **~50% lower cost** than synchronous calls — ideal for bulk classification, embeddings, summarization, and evaluation.

### Workflow

```
1. Build a JSONL file, one request per line
2. Upload it (purpose="batch")
3. Create a batch job referencing the file
4. Poll the job until completed
5. Download the output file
```

### 1. Build the JSONL

Each line is a request with a `custom_id`:

```json
{"custom_id": "0", "body": {"model": "mistral-small-latest", "messages": [{"role": "user", "content": "Summarize: ..."}]}}
{"custom_id": "1", "body": {"model": "mistral-small-latest", "messages": [{"role": "user", "content": "Summarize: ..."}]}}
```

### 2–4. Upload, create, poll

```python
# Upload
with open("requests.jsonl", "rb") as f:
    batch_file = client.files.upload(
        file={"file_name": "requests.jsonl", "content": f.read()},
        purpose="batch",
    )

# Create the batch job
job = client.batch.jobs.create(
    input_files=[batch_file.id],
    endpoint="/v1/chat/completions",
    model="mistral-small-latest",
)
print("job:", job.id, job.status)

# Poll
import time
while True:
    job = client.batch.jobs.get(job_id=job.id)
    if job.status in ("SUCCESS", "FAILED", "CANCELLED", "TIMEOUT_EXCEEDED"):
        break
    time.sleep(5)
print("final status:", job.status)
```

### 5. Download results

```python
if job.status == "SUCCESS" and job.output_file:
    out = client.files.download(file_id=job.output_file)
    with open("results.jsonl", "wb") as f:
        f.write(out.read())
```

Each output line carries the matching `custom_id` and the response body.

## Batch endpoints

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/v1/batch/jobs` | Create a batch job. |
| `GET` | `/v1/batch/jobs` | List jobs. |
| `GET` | `/v1/batch/jobs/{id}` | Get job status. |
| `POST` | `/v1/batch/jobs/{id}/cancel` | Cancel a job. |

## Best practices

- **Use unique `custom_id`s** to map outputs back to inputs.
- **Chunk huge workloads** into multiple files/jobs.
- **Poll with backoff**; batches can take time.
- **Clean up files** you no longer need.

## Related

- [OCR & document AI](05-ocr-and-documents.md)
- [Fine-tuning](13-fine-tuning.md)
- [Cost control](../05-production-patterns/01-cost-control.md)
