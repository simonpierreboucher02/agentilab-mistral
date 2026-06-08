// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { MistralClient, JsonBody } from "../mistral-client.js";
import {
  fimInputSchema,
  fimInputRawShape,
} from "../schemas/fim.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Fill-in-the-middle (FIM) code completion with Codestral (POST /fim/completions).",
  "Provide `prompt` (code BEFORE the cursor) and optional `suffix` (code AFTER the cursor);",
  "the model generates the code that fills the gap. Optional `model` (default 'codestral-latest'),",
  "`max_tokens`, `temperature`. Ideal for autocomplete/infill. COST NOTE: real, BILLED API call.",
].join(" ");

export async function handleFim(client: MistralClient, args: unknown) {
  try {
    const params = validateInput(fimInputSchema, args, "mistral_fim");
    const result = await client.fim(params as unknown as JsonBody);
    return toToolContent(result, `model "${String(params.model)}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: MistralClient): void {
  server.registerTool(
    "mistral_fim",
    {
      description: DESCRIPTION,
      inputSchema: fimInputRawShape,
    },
    (args: unknown) => handleFim(client, args),
  );
}
