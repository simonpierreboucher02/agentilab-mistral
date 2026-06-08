# Recipe: Code Completion with Codestral

> Use Codestral for fill-in-the-middle (FIM) completion and instruction-style code generation.

## FIM: complete code between prefix and suffix

```python
import os
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

prefix = "def quicksort(arr):\n    if len(arr) <= 1:\n        return arr\n    pivot = arr[len(arr)//2]\n    "
suffix = "\n\nprint(quicksort([3,1,2]))"

resp = client.fim.complete(
    model="codestral-latest",
    prompt=prefix,
    suffix=suffix,
    max_tokens=200,
)
completed = resp.choices[0].message.content
print(prefix + completed + suffix)
```

## FIM via cURL

```bash
curl https://api.mistral.ai/v1/fim/completions \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "codestral-latest",
    "prompt": "def factorial(n):\n    ",
    "suffix": "\n\nassert factorial(5) == 120"
  }'
```

## Streaming FIM (editor-style)

```python
stream = client.fim.stream(
    model="codestral-latest",
    prompt="class Stack:\n    def __init__(self):\n        ",
    suffix="\n    def pop(self):\n        return self.items.pop()",
)
for event in stream:
    piece = event.data.choices[0].delta.content
    if piece:
        print(piece, end="", flush=True)
```

## Instruction-style code generation (chat)

```python
resp = client.chat.complete(
    model="codestral-latest",
    messages=[{"role": "user",
               "content": "Write a Python function to debounce another function. Include a docstring."}],
)
print(resp.choices[0].message.content)
```

## Code review / explanation

```python
code = """
def f(x):
    return [i for i in range(x) if x % i == 0]
"""
resp = client.chat.complete(
    model="codestral-latest",
    messages=[{"role": "user", "content": f"Review this code and point out bugs:\n```python\n{code}\n```"}],
)
print(resp.choices[0].message.content)
```

## Tips

- **Always pass `suffix`** when trailing code exists — it greatly improves relevance.
- **Use `stop`** to keep the completion within the gap.
- **Stream** for responsive editor UX.
- **Codestral free tier:** there's a separate Codestral endpoint/key for IDE integrations — check the console.

## Related

- [FIM / Codestral](../02-api-reference/03-fim-codestral.md)
- [Streaming](../02-api-reference/10-streaming.md)
- [Popular models](../07-reference/04-popular-models.md)
