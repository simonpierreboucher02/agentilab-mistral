// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { MistralClient } from "../mistral-client.js";
import {
  modelsInputSchema,
  modelsInputRawShape,
} from "../schemas/models.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "List the full Mistral model catalog (GET /models): chat, code (Codestral/Devstral),",
  "embedding, vision (Pixtral), reasoning (Magistral), moderation, and OCR models,",
  "with capabilities and context length. Takes no parameters.",
  "Use a returned `id` (e.g. 'mistral-large-latest') as the `model` for other tools. This endpoint is FREE.",
].join(" ");

export async function handleModels(client: MistralClient, args: unknown) {
  try {
    validateInput(modelsInputSchema, args, "mistral_models");
    const result = await client.models();
    return toToolContent(result, "models list");
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: MistralClient): void {
  server.registerTool(
    "mistral_models",
    {
      description: DESCRIPTION,
      inputSchema: modelsInputRawShape,
    },
    (args: unknown) => handleModels(client, args),
  );
}
