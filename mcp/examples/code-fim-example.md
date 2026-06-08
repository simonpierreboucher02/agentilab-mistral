# Example — Code Completion with Codestral FIM

Use `mistral_fim` for **fill-in-the-middle** code completion: provide the code before the cursor (`prompt`) and optionally the code after (`suffix`), and Codestral fills the gap.

---

## Goal

Complete a function body given surrounding context.

## Step 1 — prompt only (complete to the end)

```json
{
  "name": "mistral_fim",
  "arguments": {
    "prompt": "def is_prime(n):\n    if n < 2:\n        return False\n    ",
    "model": "codestral-latest",
    "max_tokens": 96
  }
}
```

**Output:**

```json
{
  "id": "cmpl-1a2b",
  "model": "codestral-latest",
  "choices": [
    {
      "index": 0,
      "message": { "role": "assistant", "content": "for i in range(2, int(n ** 0.5) + 1):\n        if n % i == 0:\n            return False\n    return True" },
      "finish_reason": "stop"
    }
  ],
  "usage": { "prompt_tokens": 28, "completion_tokens": 34, "total_tokens": 62 }
}
```

---

## Step 2 — prompt + suffix (true fill-in-the-middle)

When you know the code that follows the cursor, pass it as `suffix` so the completion fits between the two regions.

```json
{
  "name": "mistral_fim",
  "arguments": {
    "prompt": "def fib(n):\n    if n < 2:\n        return n\n    ",
    "suffix": "\n\nprint(fib(10))",
    "model": "codestral-latest",
    "max_tokens": 64,
    "temperature": 0.1
  }
}
```

**Output (the filled middle):**

```json
{
  "model": "codestral-latest",
  "choices": [
    { "index": 0, "message": { "role": "assistant", "content": "return fib(n - 1) + fib(n - 2)" }, "finish_reason": "stop" } ],
  "usage": { "prompt_tokens": 24, "completion_tokens": 12, "total_tokens": 36 }
}
```

---

## Tips

- **Use a Codestral model** — FIM is a Codestral capability. The default `codestral-latest` is correct; a general chat model will `404`.
- **Low `temperature`** (e.g. `0.1`–`0.2`) gives more deterministic, idiomatic code.
- **Set `max_tokens`** to the size of the expected insertion (default `256`).
- **Provide `suffix`** whenever you have following context — it sharply improves the fit.

## When to use chat instead

For multi-file reasoning, explanations, or refactoring across a whole snippet, use `mistral_chat` with a strong model (`mistral-large-latest` or `devstral-latest`). Use `mistral_fim` for inline, cursor-position completions.

See [Tools Reference](../docs/03-tools-reference.md).
