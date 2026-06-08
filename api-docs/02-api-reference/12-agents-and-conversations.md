# Agents & Conversations (Beta)

> The beta **Agents API** lets you define server-side agents with built-in tools (web search, code interpreter, document library, image generation); the **Conversations API** runs stateful, multi-turn sessions with a `conversation_id`.

> **Warning:** These are **beta** endpoints; shapes may change. Verify against [docs.mistral.ai](https://docs.mistral.ai/api/endpoint/beta/agents) before relying on them in production.

## Concepts

| Concept | Meaning |
|---------|---------|
| **Agent** | A reusable configuration: a model + instructions + tools. |
| **Conversation** | A stateful session (by `conversation_id`) that can use a base model or an agent and execute tools. |
| **Server-side tools** | Tools Mistral runs for you (e.g. web search, code interpreter, document library, image generation). |

## Endpoints (beta)

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/v1/agents` | Create an agent. |
| `GET` | `/v1/agents` | List agents. |
| `POST` | `/v1/conversations` | Start a conversation (with a model or agent). |
| `POST` | `/v1/conversations/{id}` | Append to a conversation. |
| `GET` | `/v1/conversations/{id}` | Get conversation history. |

## Create an agent

```bash
curl https://api.mistral.ai/v1/agents \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "mistral-large-latest",
    "name": "research-agent",
    "instructions": "You research topics and cite sources.",
    "tools": [{"type": "web_search"}]
  }'
```

The response includes an agent id.

## Start a conversation with an agent

```bash
curl https://api.mistral.ai/v1/conversations \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "agent_id": "ag_...",
    "inputs": "What did Mistral announce recently?"
  }'
```

The returned `conversation_id` lets you continue the thread:

```bash
curl https://api.mistral.ai/v1/conversations/conv_... \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"inputs": "Summarize that in one sentence."}'
```

## Python (official SDK, beta)

```python
import os
from mistralai import Mistral

client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

agent = client.beta.agents.create(
    model="mistral-large-latest",
    name="research-agent",
    instructions="Research topics and cite sources.",
    tools=[{"type": "web_search"}],
)

conv = client.beta.conversations.start(
    agent_id=agent.id,
    inputs="What's new with Mistral models?",
)
print(conv.outputs)

# Continue
conv2 = client.beta.conversations.append(
    conversation_id=conv.conversation_id,
    inputs="Now summarize in one line.",
)
print(conv2.outputs)
```

> **Note:** SDK method names for the beta surface may differ by version — consult the installed `mistralai` SDK and the docs.

## Built-in tools (beta)

| Tool | Purpose |
|------|---------|
| `web_search` | Search the web. |
| `code_interpreter` | Run Python in a sandbox. |
| `document_library` | Query uploaded documents. |
| `image_generation` | Generate images. |

Mix these with your own function tools where supported.

## When to use Agents vs plain chat

| Need | Use |
|------|-----|
| One-off completion | [Chat completions](01-chat-completions.md) |
| Reusable persona + tools | Agents |
| Stateful multi-turn with server memory | Conversations |
| Server-side web/code/docs | Agents built-in tools |

## Related

- [Tool use & function calling](08-tool-use-and-function-calling.md)
- [Tool calling (agents)](../04-agent-integrations/02-tool-calling.md)
- [RAG with Mistral](../04-agent-integrations/05-rag-with-mistral.md)
