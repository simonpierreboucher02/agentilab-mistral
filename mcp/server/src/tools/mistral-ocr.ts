// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { MistralClient, JsonBody } from "../mistral-client.js";
import { ocrInputSchema, ocrInputRawShape } from "../schemas/ocr.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Extract text & structure from a document or image with Mistral OCR (POST /ocr).",
  "Provide `document` (a Mistral document object) OR a shorthand `document_url`",
  "(PDF/doc URL) or `image_url`. Optional `model` (default 'mistral-ocr-latest').",
  "Returns per-page Markdown text and layout. COST NOTE: real, BILLED API call (per page).",
].join(" ");

export async function handleOcr(client: MistralClient, args: unknown) {
  try {
    const params = validateInput(ocrInputSchema, args, "mistral_ocr") as Record<
      string,
      unknown
    > & {
      document?: Record<string, unknown>;
      document_url?: string;
      image_url?: string;
    };

    // Assemble a `document` from the shorthand fields when not provided.
    const { document_url, image_url, ...rest } = params;
    let document = params.document;
    if (!document) {
      if (document_url) {
        document = { type: "document_url", document_url };
      } else if (image_url) {
        document = { type: "image_url", image_url };
      }
    }

    const body: JsonBody = { ...rest, document };
    delete (body as Record<string, unknown>).document_url;
    delete (body as Record<string, unknown>).image_url;

    const result = await client.ocr(body);
    return toToolContent(result, `model "${String(params.model)}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: MistralClient): void {
  server.registerTool(
    "mistral_ocr",
    {
      description: DESCRIPTION,
      inputSchema: ocrInputRawShape,
    },
    (args: unknown) => handleOcr(client, args),
  );
}
