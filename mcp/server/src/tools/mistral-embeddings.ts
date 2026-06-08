// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { MistralClient, JsonBody } from "../mistral-client.js";
import {
  embeddingsInputSchema,
  embeddingsInputRawShape,
} from "../schemas/embeddings.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Create embedding vectors for text (POST /embeddings).",
  "Provide `input` (a string or array of strings) and optional `model`",
  "(default 'mistral-embed', 1024-dim; 'codestral-embed' for code).",
  "Returns one vector per input, plus token usage. COST NOTE: this makes a real, BILLED API call.",
].join(" ");

export async function handleEmbeddings(client: MistralClient, args: unknown) {
  try {
    const params = validateInput(embeddingsInputSchema, args, "mistral_embeddings");
    const result = await client.embeddings(params as unknown as JsonBody);
    return toToolContent(result, `model "${String(params.model)}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: MistralClient): void {
  server.registerTool(
    "mistral_embeddings",
    {
      description: DESCRIPTION,
      inputSchema: embeddingsInputRawShape,
    },
    (args: unknown) => handleEmbeddings(client, args),
  );
}
