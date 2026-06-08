import { z } from "zod";
import { modelField } from "./common.js";

/**
 * Input schema for Mistral FIM (fill-in-the-middle) code completion
 * (POST /fim/completions, Codestral). The model completes the gap between
 * `prompt` (code before the cursor) and optional `suffix` (code after). Extra
 * fields pass through verbatim (e.g. `stop`, `random_seed`).
 */
export const fimInputSchema = z
  .object({
    prompt: z
      .string()
      .min(1, "prompt is required")
      .describe("The code/text that appears BEFORE the cursor."),
    suffix: z
      .string()
      .optional()
      .describe("Optional code/text that appears AFTER the cursor."),
    model: modelField(
      "codestral-latest",
      "Code model id. Default 'codestral-latest' (also 'codestral-2508').",
    ),
    max_tokens: z.coerce
      .number()
      .int("max_tokens must be an integer")
      .min(1, "max_tokens must be >= 1")
      .default(256)
      .describe("Maximum tokens to generate. Defaults to 256."),
    temperature: z.coerce
      .number()
      .min(0)
      .max(2)
      .optional()
      .describe("Sampling temperature 0-2. Optional."),
  })
  .passthrough();

export type FimInput = z.infer<typeof fimInputSchema>;
export const fimInputRawShape = fimInputSchema.shape;
