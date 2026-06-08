import { z } from "zod";
import { modelField } from "./common.js";

/**
 * Input schema for Mistral embeddings (POST /embeddings). Accepts a single
 * string or an array of strings as `input`. Extra fields pass through verbatim
 * (e.g. `output_dimension`, `output_dtype`).
 */
export const embeddingsInputSchema = z
  .object({
    input: z
      .union([z.string().min(1), z.array(z.string().min(1)).min(1)])
      .describe("Text to embed: a single string or an array of strings."),
    model: modelField(
      "mistral-embed",
      "Embedding model id. Default 'mistral-embed' (1024-dim). 'codestral-embed' is available for code.",
    ),
  })
  .passthrough();

export type EmbeddingsInput = z.infer<typeof embeddingsInputSchema>;
export const embeddingsInputRawShape = embeddingsInputSchema.shape;
