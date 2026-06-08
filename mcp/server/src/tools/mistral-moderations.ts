// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { MistralClient, JsonBody } from "../mistral-client.js";
import {
  moderationsInputSchema,
  moderationsInputRawShape,
} from "../schemas/moderations.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Classify text for policy violations with Mistral moderation (POST /moderations).",
  "Provide `input` (a string or array of strings) and optional `model`",
  "(default 'mistral-moderation-latest'). Returns per-input category scores",
  "(e.g. hate, violence, self-harm, sexual, dangerous). COST NOTE: real, BILLED API call.",
].join(" ");

export async function handleModerations(client: MistralClient, args: unknown) {
  try {
    const params = validateInput(
      moderationsInputSchema,
      args,
      "mistral_moderations",
    );
    const result = await client.moderations(params as unknown as JsonBody);
    return toToolContent(result, `model "${String(params.model)}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: MistralClient): void {
  server.registerTool(
    "mistral_moderations",
    {
      description: DESCRIPTION,
      inputSchema: moderationsInputRawShape,
    },
    (args: unknown) => handleModerations(client, args),
  );
}
