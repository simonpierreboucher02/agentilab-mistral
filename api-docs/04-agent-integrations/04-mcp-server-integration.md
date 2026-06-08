# MCP Server Integration

> Connect Mistral to tools exposed by Model Context Protocol (MCP) servers — and use the AgentiLab Mistral MCP server (`mistral-mcp`).

## The Mistral MCP server (`mistral-mcp`)

AgentiLab ships a standalone **Node.js** MCP server, `mistral-mcp` (Node ≥ 18, stdio transport, built on `@modelcontextprotocol/sdk` + `zod`), that exposes Mistral as MCP tools. It wraps the Mistral REST API (`https://api.mistral.ai/v1`) with typed errors, automatic retries, and strict key redaction.

| Tool | Endpoint |
|------|----------|
| `mistral_chat` | `POST /v1/chat/completions` |
| `mistral_models` | `GET /v1/models` |
| `mistral_embeddings` | `POST /v1/embeddings` |
| `mistral_fim` | `POST /v1/fim/completions` |
| `mistral_ocr` | `POST /v1/ocr` |
| `mistral_moderations` | `POST /v1/moderations` |
| `mistral_request` | any endpoint (`/files`, `/agents`, `/batch/jobs`, `/fine_tuning/jobs`, …) |

Full docs: [MCP README](../../mcp/README.md) and [Tools Reference](../../mcp/docs/03-tools-reference.md).

### Install & run (no git clone)

```bash
# Prebuilt single-file bundle (recommended)
curl -fsSL https://www.agentilab.ai/prebuilt/mistral.mjs -o mistral-mcp.mjs
MISTRAL_API_KEY=your-mistral-api-key node mistral-mcp.mjs

# Or one-command installer
curl -fsSL https://www.agentilab.ai/fetch/mistral/install.sh | bash
```

### Register with Claude Code

```bash
claude mcp add mistral -- node /absolute/path/to/mistral-mcp.mjs
```

Or in an MCP client config:

```json
{
  "mcpServers": {
    "mistral": {
      "command": "node",
      "args": ["/absolute/path/to/mistral-mcp.mjs"],
      "env": { "MISTRAL_API_KEY": "your-mistral-api-key" }
    }
  }
}
```

## Bridging external MCP tools into Mistral function calling

Mistral does not parse MCP directly — bridge MCP tool descriptors into Mistral `function` tools, run the tool loop, and dispatch calls to the MCP server.

```python
def mcp_tool_to_mistral(mcp_tool):
    return {
        "type": "function",
        "function": {
            "name": mcp_tool["name"],
            "description": mcp_tool.get("description", ""),
            "parameters": mcp_tool["inputSchema"],  # MCP inputSchema is JSON Schema
        },
    }
```

### The loop: Mistral ⇄ MCP

```python
import os, json
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

def call_mcp_tool(name, arguments):
    # Replace with a real MCP client call.
    return {"stub": f"called {name} with {arguments}"}

def run_with_mcp(user_input, mistral_tools, max_steps=8):
    messages = [
        {"role": "system", "content": "You can use MCP-backed tools."},
        {"role": "user", "content": user_input},
    ]
    for _ in range(max_steps):
        resp = client.chat.complete(model="mistral-large-latest", messages=messages, tools=mistral_tools)
        msg = resp.choices[0].message
        if not msg.tool_calls:
            return msg.content
        messages.append(msg)
        for call in msg.tool_calls:
            args = json.loads(call.function.arguments or "{}")
            result = call_mcp_tool(call.function.name, args)
            messages.append({"role": "tool", "tool_call_id": call.id,
                             "name": call.function.name, "content": json.dumps(result)})
    return "Max steps reached."
```

## Multiple MCP servers

Namespace tool names (`fs__list_files`, `db__query`) to avoid collisions and route by prefix:

```python
def dispatch(name, args):
    server, _, tool = name.partition("__")
    return clients[server].call_tool(tool, args)
```

## Best practices

- **Validate** MCP `inputSchema` and outputs.
- **Allowlist** which MCP tools the model can use.
- **Sandbox & confirm** destructive operations.
- **Bound** the loop; log per-step token usage.

## Related

- [Tool calling](02-tool-calling.md)
- [Tool use & function calling](../02-api-reference/08-tool-use-and-function-calling.md)
- [Agents & conversations](../02-api-reference/12-agents-and-conversations.md)
- [Mistral MCP server — README](../../mcp/README.md)
- [Mistral MCP server — Tools Reference](../../mcp/docs/03-tools-reference.md)
- [Mistral Skill](../../skill/SKILL.md)
