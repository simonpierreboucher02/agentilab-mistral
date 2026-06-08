# Tool Calling for Agents

> Patterns for robust multi-tool agents on Mistral: a reusable executor, parallel calls, validation, and loop control.

## A reusable executor (Python)

```python
import os, json
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

class Agent:
    def __init__(self, system, functions, specs, model="mistral-large-latest", max_steps=8):
        self.model, self.max_steps = model, max_steps
        self.functions, self.specs = functions, specs
        self.messages = [{"role": "system", "content": system}]

    def _call(self, name, args_json):
        try:
            args = json.loads(args_json or "{}")
        except json.JSONDecodeError:
            return {"error": "invalid JSON arguments"}
        fn = self.functions.get(name)
        if not fn:
            return {"error": f"unknown tool {name}"}
        try:
            return {"result": fn(**args)}
        except Exception as e:
            return {"error": str(e)}

    def run(self, user_input):
        self.messages.append({"role": "user", "content": user_input})
        for _ in range(self.max_steps):
            resp = client.chat.complete(model=self.model, messages=self.messages, tools=self.specs)
            msg = resp.choices[0].message
            if not msg.tool_calls:
                self.messages.append({"role": "assistant", "content": msg.content})
                return msg.content
            self.messages.append(msg)
            for call in msg.tool_calls:
                out = self._call(call.function.name, call.function.arguments)
                self.messages.append({"role": "tool", "tool_call_id": call.id,
                                      "name": call.function.name, "content": json.dumps(out)})
        return "Stopped: max steps reached."
```

### Usage

```python
def get_time(timezone="UTC"):
    return f"It is 12:00 in {timezone}."

specs = [{"type": "function", "function": {
    "name": "get_time", "description": "Return the current time in a timezone.",
    "parameters": {"type": "object", "properties": {"timezone": {"type": "string"}}}}}]

agent = Agent("You are a helpful assistant.", {"get_time": get_time}, specs)
print(agent.run("What time is it in Tokyo?"))
```

## Parallel tool calls

One assistant turn may include several `tool_calls`. Execute them all, append one `tool` message per `tool_call_id`, then continue:

```python
import concurrent.futures as cf

def execute_all(tool_calls, functions):
    results = {}
    with cf.ThreadPoolExecutor() as ex:
        futures = {ex.submit(functions[c.function.name], **json.loads(c.function.arguments)): c.id
                   for c in tool_calls}
        for fut in cf.as_completed(futures):
            results[futures[fut]] = fut.result()
    return results
```

## `tool_choice` strategies

| Goal | `tool_choice` |
|------|---------------|
| Let the model decide | `"auto"` (default) |
| Force a tool this turn | `"any"` |
| Force a specific tool | `{"type":"function","function":{"name":"lookup"}}` |
| Disable tools | `"none"` |

## Server-side tools (beta Agents)

Instead of executing tools yourself, the beta Agents API can run web search, code interpreter, and document library server-side. See [Agents & conversations](../02-api-reference/12-agents-and-conversations.md).

## Safety & reliability

- **Validate arguments** before executing.
- **Sandbox** dangerous operations; confirm side effects.
- **Bound** the loop (`max_steps`) and wall-clock time.
- **Track cost** by summing `usage.total_tokens` per step.
- **Make tools idempotent** where possible.

## Related

- [Using Mistral as an LLM agent tool](01-llm-agent-tool.md)
- [Streaming agents](03-streaming-agents.md)
- [Tool use & function calling](../02-api-reference/08-tool-use-and-function-calling.md)
