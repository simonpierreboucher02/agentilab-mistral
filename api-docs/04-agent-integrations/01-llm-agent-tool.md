# Using Mistral as an LLM Agent Tool

> Plug Mistral into agent frameworks (LangChain, LlamaIndex, custom loops) as the reasoning engine.

## LangChain (Python)

```bash
pip install langchain-mistralai
```

```python
from langchain_mistralai import ChatMistralAI
import os

llm = ChatMistralAI(model="mistral-large-latest", api_key=os.environ["MISTRAL_API_KEY"])
print(llm.invoke("Explain agents in one sentence.").content)
```

## LangChain.js

```typescript
import { ChatMistralAI } from "@langchain/mistralai";

const llm = new ChatMistralAI({
  model: "mistral-large-latest",
  apiKey: process.env.MISTRAL_API_KEY,
});
const res = await llm.invoke("Hello!");
console.log(res.content);
```

## LlamaIndex (Python)

```python
from llama_index.llms.mistralai import MistralAI
import os

llm = MistralAI(model="mistral-large-latest", api_key=os.environ["MISTRAL_API_KEY"])
print(llm.complete("Summarize RAG in one line."))
```

## Minimal custom agent loop

```python
import os, json
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

TOOLS = {
    "search_docs": lambda query: f"(stub) results for: {query}",
    "calculator": lambda expr: str(eval(expr, {"__builtins__": {}})),
}

specs = [
    {"type": "function", "function": {
        "name": "search_docs", "description": "Search internal docs.",
        "parameters": {"type": "object", "properties": {"query": {"type": "string"}}, "required": ["query"]}}},
    {"type": "function", "function": {
        "name": "calculator", "description": "Evaluate a math expression.",
        "parameters": {"type": "object", "properties": {"expr": {"type": "string"}}, "required": ["expr"]}}},
]

def run_agent(goal, max_steps=6):
    messages = [
        {"role": "system", "content": "You are an agent. Use tools when helpful, then answer."},
        {"role": "user", "content": goal},
    ]
    for _ in range(max_steps):
        resp = client.chat.complete(model="mistral-large-latest", messages=messages, tools=specs)
        msg = resp.choices[0].message
        if not msg.tool_calls:
            return msg.content
        messages.append(msg)
        for call in msg.tool_calls:
            args = json.loads(call.function.arguments)
            result = TOOLS[call.function.name](**args)
            messages.append({"role": "tool", "tool_call_id": call.id,
                             "name": call.function.name, "content": result})
    return "Max steps reached."

print(run_agent("What is 144 * 12, and search docs for 'pricing'?"))
```

## Why Mistral works well as an agent brain

- **Reliable function calling** on capable models (`mistral-large-latest`).
- **Server-side tools** via the beta [Agents API](../02-api-reference/12-agents-and-conversations.md) (web search, code interpreter, document library).
- **Large context** (~128K) for long histories and retrieved docs.
- **Structured outputs** for machine-parseable tool args and results.
- **Codestral** as a code-specialist sub-agent.

## Tips

- Use `mistral-large-latest` for planning/tool selection; `mistral-small-latest` for cheap sub-steps.
- Bound the loop (`max_steps`) and log `usage.total_tokens` per step.
- Set `tool_choice` to steer (`auto`, `any`, or a specific function).

## Related

- [Tool calling](02-tool-calling.md)
- [Streaming agents](03-streaming-agents.md)
- [MCP server integration](04-mcp-server-integration.md)
