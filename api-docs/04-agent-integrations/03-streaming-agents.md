# Streaming Agents

> Stream an agent's tool activity and final answer in real time — combining SSE streaming with the tool-calling loop.

## The challenge with tool calls

Tool-call arguments arrive **incrementally** across `delta.tool_calls` chunks. Accumulate them by index before parsing JSON, execute, then start a new streamed turn with the tool results.

## Python — streaming agent loop

```python
import os, json
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

def stream_turn(messages, tools):
    """Stream one model turn; return (content, tool_calls)."""
    stream = client.chat.stream(model="mistral-large-latest", messages=messages, tools=tools)
    content = ""
    tool_calls = {}  # index -> {id, name, arguments}
    for event in stream:
        delta = event.data.choices[0].delta
        if delta.content:
            content += delta.content
            print(delta.content, end="", flush=True)
        for tc in (delta.tool_calls or []):
            slot = tool_calls.setdefault(tc.index, {"id": "", "name": "", "arguments": ""})
            if tc.id:
                slot["id"] = tc.id
            if tc.function and tc.function.name:
                slot["name"] = tc.function.name
            if tc.function and tc.function.arguments:
                slot["arguments"] += tc.function.arguments
    return content, [tool_calls[i] for i in sorted(tool_calls)]


def run(goal, functions, tools, max_steps=6):
    messages = [
        {"role": "system", "content": "You are an agent. Use tools then answer."},
        {"role": "user", "content": goal},
    ]
    for _ in range(max_steps):
        content, calls = stream_turn(messages, tools)
        if not calls:
            return content
        messages.append({
            "role": "assistant",
            "content": content or "",
            "tool_calls": [
                {"id": c["id"], "type": "function",
                 "function": {"name": c["name"], "arguments": c["arguments"]}}
                for c in calls
            ],
        })
        for c in calls:
            print(f"\n[tool] {c['name']}({c['arguments']})")
            result = functions[c["name"]](**json.loads(c["arguments"] or "{}"))
            messages.append({"role": "tool", "tool_call_id": c["id"],
                             "name": c["name"], "content": json.dumps(result)})
    return "Max steps reached."
```

### Usage

```python
def get_price(symbol):
    return {"symbol": symbol, "price": 123.45}

specs = [{"type": "function", "function": {
    "name": "get_price", "description": "Get a stock price.",
    "parameters": {"type": "object", "properties": {"symbol": {"type": "string"}}, "required": ["symbol"]}}}]

print(run("Price of TSLA? Then summarize.", {"get_price": get_price}, specs))
```

## Streaming to the browser (typed SSE events)

From a backend, emit typed events so the frontend renders distinct states:

```javascript
res.write(`event: tool\ndata: ${JSON.stringify({ name, args })}\n\n`);
res.write(`event: answer\ndata: ${JSON.stringify({ delta })}\n\n`);
res.write(`event: done\ndata: {}\n\n`);
```

See [Node + Express backend](../03-code-examples/07-node-express-backend.md).

## Tips

- **Accumulate tool arguments by `index`**, not order of arrival.
- **Flush often**; buffer partial SSE lines.
- **Cap steps & time**; offer a stop control.
- **Persist** the transcript for resumability.

## Related

- [Streaming](../02-api-reference/10-streaming.md)
- [Tool calling](02-tool-calling.md)
- [Node + Express backend](../03-code-examples/07-node-express-backend.md)
