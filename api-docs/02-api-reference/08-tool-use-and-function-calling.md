# Tool Use & Function Calling

> OpenAI-style function calling on Mistral: define `tools`, let the model emit `tool_calls`, execute them, and feed results back.

## Defining tools

```json
"tools": [
  {
    "type": "function",
    "function": {
      "name": "get_weather",
      "description": "Get the current weather for a city.",
      "parameters": {
        "type": "object",
        "properties": {
          "city": {"type": "string"},
          "unit": {"type": "string", "enum": ["celsius", "fahrenheit"]}
        },
        "required": ["city"]
      }
    }
  }
]
```

`tool_choice` controls selection:

| Value | Behavior |
|-------|----------|
| `"auto"` (default) | Model decides. |
| `"none"` | Never call tools. |
| `"any"` | Must call some tool. |
| `{"type":"function","function":{"name":"get_weather"}}` | Force a specific tool. |

> **Note:** Mistral uses `"any"` to force a tool (the OpenAI equivalent is `"required"`).

## The loop

1. Send `messages` + `tools`.
2. If the model wants a tool, response has `finish_reason: "tool_calls"` and `message.tool_calls`.
3. Execute each call; append a `tool` message with the result (keyed by `tool_call_id`).
4. Call again for the final answer.

### Step 1 response

```json
{
  "choices": [{
    "message": {
      "role": "assistant",
      "content": "",
      "tool_calls": [{
        "id": "call_abc",
        "type": "function",
        "function": {"name": "get_weather", "arguments": "{\"city\":\"Paris\"}"}
      }]
    },
    "finish_reason": "tool_calls"
  }]
}
```

## Full example (Python, official SDK)

```python
import os, json
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

tools = [{
    "type": "function",
    "function": {
        "name": "get_weather",
        "description": "Get the current weather for a city.",
        "parameters": {
            "type": "object",
            "properties": {"city": {"type": "string"}},
            "required": ["city"],
        },
    },
}]

def get_weather(city):
    return {"city": city, "temp_c": 18, "conditions": "cloudy"}

messages = [{"role": "user", "content": "What's the weather in Paris?"}]

resp = client.chat.complete(model="mistral-large-latest", messages=messages, tools=tools)
msg = resp.choices[0].message

if msg.tool_calls:
    messages.append(msg)
    for call in msg.tool_calls:
        args = json.loads(call.function.arguments)
        result = get_weather(**args)
        messages.append({
            "role": "tool",
            "tool_call_id": call.id,
            "name": call.function.name,
            "content": json.dumps(result),
        })
    final = client.chat.complete(model="mistral-large-latest", messages=messages, tools=tools)
    print(final.choices[0].message.content)
else:
    print(msg.content)
```

## JavaScript (fetch) — requesting a tool

```javascript
const body = {
  model: "mistral-large-latest",
  messages: [{ role: "user", content: "Weather in Tokyo?" }],
  tools: [{
    type: "function",
    function: {
      name: "get_weather",
      description: "Get current weather for a city.",
      parameters: {
        type: "object",
        properties: { city: { type: "string" } },
        required: ["city"],
      },
    },
  }],
};

const r = await fetch("https://api.mistral.ai/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify(body),
});
console.log((await r.json()).choices[0].message.tool_calls);
```

## Best practices

- **Use a capable model** (`mistral-large-latest`) for reliable multi-tool reasoning; confirm `function_calling: true` in `capabilities`.
- **Clear descriptions** and strict schemas (`enum`, `required`, types).
- **Validate arguments** before executing.
- **Append the assistant turn** with `tool_calls` before appending `tool` results.
- **Bound the loop** to control cost.

## Related

- [Tool calling (agents)](../04-agent-integrations/02-tool-calling.md)
- [Agents & conversations](12-agents-and-conversations.md)
- [Structured outputs](09-structured-outputs.md)
