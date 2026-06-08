// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { MistralClient } from "../mistral-client.js";
import {
  requestInputSchema,
  requestInputRawShape,
} from "../schemas/request.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Generic Mistral request — call ANY Mistral v1 endpoint not covered by a dedicated tool.",
  "Provide `path` (segment after the base URL, starting with '/'), optional `method` (default 'GET'),",
  "and optional `body`. The Authorization header is added automatically. Examples:",
  "{ method:'GET', path:'/files' } to list uploaded files;",
  "{ method:'POST', path:'/agents', body:{ model:'mistral-medium-latest', name:'helper', instructions:'...' } } to create an agent;",
  "{ method:'GET', path:'/batch/jobs' } to list batch jobs; { method:'GET', path:'/fine_tuning/jobs' }.",
  "Use a dedicated tool when one exists.",
].join(" ");

export async function handleRequest(client: MistralClient, args: unknown) {
  try {
    const params = validateInput(requestInputSchema, args, "mistral_request");
    const result = await client.requestEndpoint({
      method: params.method,
      path: params.path,
      ...(params.body !== undefined ? { body: params.body } : {}),
    });
    return toToolContent(result, `${params.method} "${params.path}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: MistralClient): void {
  server.registerTool(
    "mistral_request",
    { description: DESCRIPTION, inputSchema: requestInputRawShape },
    (args: unknown) => handleRequest(client, args),
  );
}
