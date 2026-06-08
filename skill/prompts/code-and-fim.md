# Prompt — Code & FIM

## Purpose

A reusable prompt that routes coding tasks to the right Mistral tool: `mistral_fim` (Codestral fill-in-the-middle) for inline cursor-position completions, and `mistral_chat` (a strong code model) for explanations, refactors, and multi-step work.

## Decision rule

```text
If the task is "complete code at a cursor, given before/after context"  -> mistral_fim
If the task is "explain / refactor / write a whole file / reason about code" -> mistral_chat
```

## Reusable template (FIM)

```text
You are completing code with Codestral fill-in-the-middle.

Inputs:
- before_cursor: {{prompt_code}}     (code before the insertion point)
- after_cursor:  {{suffix_code}}     (code after it; omit if none)
- language:      {{language}}

Do this:
1. Call mistral_fim with:
   - prompt = before_cursor
   - suffix = after_cursor   (only if provided)
   - model  = codestral-latest
   - max_tokens = {{max_tokens}}   (size to the expected insertion)
   - temperature = 0.1             (deterministic, idiomatic code)
2. Return ONLY the inserted code (the model fills the middle).
3. Cite: model id (codestral-latest) + usage tokens.
Never use a general chat model for FIM — it will 404 or behave poorly.
```

## Reusable template (chat for code)

```text
You are doing a code task that needs reasoning, not just a cursor completion.

Do this:
1. Call mistral_chat with:
   - model = mistral-large-latest   (or devstral-latest for agentic dev tasks)
   - messages = [system: "You are a precise senior engineer.", user: "{{task}}"]
   - max_tokens = {{max_tokens}}
   - temperature = 0.2
2. If structured output is needed, set response_format = { "type": "json_object" }.
3. Cite: model id + usage tokens.
```

## Variables

| Variable | Meaning |
|----------|---------|
| `{{prompt_code}}` | Code before the cursor |
| `{{suffix_code}}` | Code after the cursor (optional) |
| `{{language}}` | Programming language |
| `{{max_tokens}}` | Output cap |
| `{{task}}` | The coding request for chat mode |

## Example (filled, FIM)

```text
before_cursor: "def fib(n):\n    if n < 2:\n        return n\n    "
after_cursor:  "\n\nprint(fib(10))"
language: python
max_tokens: 64
```

Expected: `mistral_fim` returns `return fib(n - 1) + fib(n - 2)`.

## Bad

```text
{ "name": "mistral_chat", "arguments": { "model": "mistral-small-latest", "prompt": "complete this code: def fib(n): ..." } }
# Wrong tool for a cursor completion; use mistral_fim with codestral-latest.
```

## Good

```text
{ "name": "mistral_fim", "arguments": {
    "prompt": "def fib(n):\n    if n < 2:\n        return n\n    ",
    "suffix": "\n\nprint(fib(10))",
    "model": "codestral-latest", "max_tokens": 64, "temperature": 0.1 } }
```

See [recipes/simple-chat.md](../recipes/simple-chat.md) and [reference/parameters.md](../reference/parameters.md).
