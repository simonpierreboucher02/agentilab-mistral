import { z } from "zod";
import { modelField } from "./common.js";

/**
 * Input schema for Mistral moderation / classification (POST /moderations).
 * Accepts a single string or an array of strings as `input`. Returns category
 * scores (e.g. hate, violence, self-harm, sexual, dangerous). Extra fields pass
 * through verbatim.
 */
export const moderationsInputSchema = z
  .object({
    input: z
      .union([z.string().min(1), z.array(z.string().min(1)).min(1)])
      .describe("Text to classify: a single string or an array of strings."),
    model: modelField(
      "mistral-moderation-latest",
      "Moderation model id. Default 'mistral-moderation-latest'.",
    ),
  })
  .passthrough();

export type ModerationsInput = z.infer<typeof moderationsInputSchema>;
export const moderationsInputRawShape = moderationsInputSchema.shape;
