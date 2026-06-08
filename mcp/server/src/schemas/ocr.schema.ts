import { z } from "zod";
import { modelField } from "./common.js";

/**
 * Input schema for Mistral OCR / document understanding (POST /ocr).
 *
 * Provide `document` directly (a Mistral document object such as
 * { type: "document_url", document_url: "https://..." } or
 * { type: "image_url", image_url: "https://..." }), OR the convenience
 * `document_url` / `image_url` shorthands which are assembled into a `document`.
 * Extra fields pass through verbatim (e.g. `pages`, `include_image_base64`).
 */
const ocrObject = z
  .object({
    model: modelField(
      "mistral-ocr-latest",
      "OCR model id. Default 'mistral-ocr-latest'.",
    ),
    document: z
      .record(z.unknown())
      .optional()
      .describe(
        "A Mistral document object, e.g. { type:'document_url', document_url:'https://...' }. Provide this OR a shorthand.",
      ),
    document_url: z
      .string()
      .url()
      .optional()
      .describe("Shorthand: a PDF/document URL (assembled into `document`)."),
    image_url: z
      .string()
      .url()
      .optional()
      .describe("Shorthand: an image URL (assembled into `document`)."),
  })
  .passthrough();

export const ocrInputSchema = ocrObject.refine(
  (v) => !!v.document || !!v.document_url || !!v.image_url,
  { message: "Provide `document`, `document_url`, or `image_url`." },
);

export type OcrInput = z.infer<typeof ocrInputSchema>;
// Inner object shape for the MCP raw input schema (refined → ZodEffects).
export const ocrInputRawShape = ocrObject.shape;
