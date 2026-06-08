/**
 * MCP server assembly.
 *
 * NOTE: MCP SDK import paths may differ by @modelcontextprotocol/sdk version;
 * adjust imports if your installed version differs.
 *
 * Tool-module convention (followed by src/tools/*):
 *   Each tool module exports a `register(server: McpServer, client:
 *   MistralClient)` function that registers exactly one tool on the provided
 *   server instance. This file imports those `register` functions and invokes
 *   each one.
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import type { MistralClient } from "./mistral-client.js";
import { logger } from "./logger.js";

import { register as registerChat } from "./tools/mistral-chat.js";
import { register as registerModels } from "./tools/mistral-models.js";
import { register as registerEmbeddings } from "./tools/mistral-embeddings.js";
import { register as registerFim } from "./tools/mistral-fim.js";
import { register as registerOcr } from "./tools/mistral-ocr.js";
import { register as registerModerations } from "./tools/mistral-moderations.js";
import { register as registerRequest } from "./tools/mistral-request.js";

export const SERVER_NAME = "mistral-mcp";
export const SERVER_VERSION = "1.0.0";

/**
 * Create and configure an {@link McpServer} with all Mistral tools
 * registered against the supplied client.
 */
export function createServer(client: MistralClient): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // Each register() attaches one tool to the server.
  registerChat(server, client);
  registerModels(server, client);
  registerEmbeddings(server, client);
  registerFim(server, client);
  registerOcr(server, client);
  registerModerations(server, client);
  registerRequest(server, client);

  logger.info("tools registered", {
    server: SERVER_NAME,
    version: SERVER_VERSION,
    tools: [
      "mistral_chat",
      "mistral_models",
      "mistral_embeddings",
      "mistral_fim",
      "mistral_ocr",
      "mistral_moderations",
      "mistral_request",
    ],
  });

  return server;
}
