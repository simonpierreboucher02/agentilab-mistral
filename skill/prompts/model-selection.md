# Prompt — Model Selection

## Purpose

A reusable prompt that drives an agent to select the right Mistral model for a task by matching the task type and quality needs to the catalog — instead of guessing an id or defaulting to the most expensive model.

## Reusable template

```text
Task: {{task_description}}
Task type: {{task_type}}              (chat | reasoning | vision | code-fim | embeddings | ocr | moderation)
Constraints:
- Quality floor: {{quality_floor}}    (e.g. "good enough for drafting" | "production-grade")
- Budget posture: {{budget_posture}}  (e.g. "cheapest possible" | "balanced" | "quality first")

Do this:
1. Map the task type to the right tool + default model:
   - chat        -> mistral_chat,        mistral-small-latest (escalate to medium/large if quality floor demands)
   - reasoning   -> mistral_chat,        magistral-medium-latest
   - vision      -> mistral_chat,        pixtral-12b-2409 (image_url content part)
   - code-fim    -> mistral_fim,         codestral-latest
   - embeddings  -> mistral_embeddings,  mistral-embed (codestral-embed for code)
   - ocr         -> mistral_ocr,         mistral-ocr-latest
   - moderation  -> mistral_moderations, mistral-moderation-latest
2. If unsure an id exists, call mistral_models and pick an exact id from the catalog.
3. Honor budget posture "{{budget_posture}}": stay on small/cheap unless quality_floor requires more.
4. Output: chosen tool, chosen model id, and why (task type + quality/budget).
Never hardcode an id without confirming it in the live catalog when in doubt.
```

## Variables

| Variable | Meaning |
|----------|---------|
| `{{task_description}}` | What the model must do |
| `{{task_type}}` | The category of work |
| `{{quality_floor}}` | Minimum acceptable quality |
| `{{budget_posture}}` | Cost preference |

## Example (filled)

```text
Task: Summarize 10-page meeting transcripts.
Task type: chat
Constraints:
- Quality floor: good enough for drafting
- Budget posture: cheapest possible
```

Expected selection: `mistral_chat` with `mistral-small-latest` (cheap, sufficient for summarization), `max_tokens` capped.

## Bad

```text
Use mistral-large for everything.   # most expensive by reflex, no task/quality reasoning
```

## Good

```text
Chosen: mistral_chat with mistral-small-latest (chat task, drafting quality, cheapest posture).
Escalate to mistral-large-latest only if the summary quality is judged insufficient.
```

See [reference/models.md](../reference/models.md).
