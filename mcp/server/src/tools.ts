/**
 * Barrel module for all Mistral MCP tools.
 *
 * Each tool module exports:
 *   - `handle<Name>(client, args)` — a pure, testable handler that validates
 *     input, calls the Mistral client, and returns MCP tool content (or a
 *     redacted `toToolError` result on failure).
 *   - `register(server, client)` — binds the tool onto an McpServer instance.
 *
 * Import the pure handlers from here for unit testing, and the `register`
 * functions (via ./server.ts) when assembling the live server.
 */

export {
  handleChat,
  register as registerChat,
} from "./tools/mistral-chat.js";
export {
  handleModels,
  register as registerModels,
} from "./tools/mistral-models.js";
export {
  handleEmbeddings,
  register as registerEmbeddings,
} from "./tools/mistral-embeddings.js";
export {
  handleFim,
  register as registerFim,
} from "./tools/mistral-fim.js";
export {
  handleOcr,
  register as registerOcr,
} from "./tools/mistral-ocr.js";
export {
  handleModerations,
  register as registerModerations,
} from "./tools/mistral-moderations.js";
export {
  handleRequest,
  register as registerRequest,
} from "./tools/mistral-request.js";
