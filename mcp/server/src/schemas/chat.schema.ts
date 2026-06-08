import { z } from "zod";
import { modelField, temperatureField } from "./common.js";

/**
 * A single chat message. `content` is a string for text turns, or an array of
 * content parts (e.g. {type:"text"} and {type:"image_url"}) for vision turns
 * with Pixtral/multimodal models.
 */
const messageSchema = z.object({
  role: z
    .enum(["system", "user", "assistant", "tool"])
    .describe("Message role: system, user, assistant, or tool."),
  content: z
    .union([z.string(), z.array(z.unknown())])
    .describe(
      "Message content: a string, or an array of content parts ({type:'text'}, {type:'image_url'}) for vision.",
    ),
});

/**
 * Base object for the Mistral Chat Completions endpoint (POST /chat/completions,
 * OpenAI-compatible). Provide EITHER `messages` (full control) OR a simple
 * `prompt` string (a single user turn, optionally with `system`). Extra fields
 * are passed through to the API verbatim (e.g. `tools`, `tool_choice`,
 * `response_format`, `stop`, `random_seed`, `safe_prompt`).
 */
const chatObject = z
  .object({
    model: modelField(
      "mistral-small-latest",
      "Mistral model id, e.g. 'mistral-small-latest' (default), 'mistral-large-latest', 'mistral-medium-latest', 'pixtral-12b-2409' (vision), 'magistral-medium-latest' (reasoning), or any id from mistral_models.",
    ),
    messages: z
      .array(messageSchema)
      .min(1)
      .optional()
      .describe(
        "Conversation messages, in order. Provide this OR `prompt`. Takes precedence over `prompt`.",
      ),
    prompt: z
      .string()
      .min(1)
      .optional()
      .describe(
        "Convenience single user message. Used only when `messages` is omitted.",
      ),
    system: z
      .string()
      .optional()
      .describe(
        "Optional system instruction prepended when using `prompt`. Ignored if `messages` is provided.",
      ),
    max_tokens: z.coerce
      .number()
      .int("max_tokens must be an integer")
      .min(1, "max_tokens must be >= 1")
      .default(1024)
      .describe("Maximum number of tokens to generate. Defaults to 1024."),
    temperature: temperatureField(),
    top_p: z.coerce
      .number()
      .min(0)
      .max(1)
      .optional()
      .describe("Nucleus sampling probability mass 0-1. Optional."),
    safe_prompt: z
      .boolean()
      .optional()
      .describe(
        "When true, prepends Mistral's safety/guardrail system prompt. Optional.",
      ),
    stream: z
      .boolean()
      .optional()
      .describe(
        "Whether to stream. Ignored by this tool (always aggregated). Optional.",
      ),
  })
  .passthrough();

/** Full input schema with the prompt-or-messages cross-field check. */
export const chatInputSchema = chatObject.refine(
  (v) => (v.messages && v.messages.length > 0) || !!v.prompt,
  { message: "Provide either `messages` (non-empty) or `prompt`." },
);

export type ChatInput = z.infer<typeof chatInputSchema>;
// Expose the inner object shape for the MCP raw input schema (the refined
// schema is a ZodEffects and has no `.shape`).
export const chatInputRawShape = chatObject.shape;
