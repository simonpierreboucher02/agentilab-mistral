import { describe, expect, it } from "vitest";

import { chatInputSchema } from "../src/schemas/chat.schema.js";
import { modelsInputSchema } from "../src/schemas/models.schema.js";
import { embeddingsInputSchema } from "../src/schemas/embeddings.schema.js";
import { fimInputSchema } from "../src/schemas/fim.schema.js";
import { ocrInputSchema } from "../src/schemas/ocr.schema.js";
import { moderationsInputSchema } from "../src/schemas/moderations.schema.js";
import { requestInputSchema } from "../src/schemas/request.schema.js";

describe("chatInputSchema", () => {
  it("defaults model to mistral-small-latest and max_tokens to 1024", () => {
    const parsed = chatInputSchema.parse({
      messages: [{ role: "user", content: "hi" }],
    });
    expect(parsed.model).toBe("mistral-small-latest");
    expect(parsed.max_tokens).toBe(1024);
  });

  it("accepts the prompt convenience form", () => {
    expect(chatInputSchema.parse({ prompt: "hi" }).prompt).toBe("hi");
  });

  it("accepts a vision content array", () => {
    const parsed = chatInputSchema.parse({
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: "hi" },
            { type: "image_url", image_url: "https://x/y.jpg" },
          ],
        },
      ],
    });
    expect(Array.isArray((parsed.messages as unknown[])[0])).toBe(false);
  });

  it("requires either messages or prompt", () => {
    expect(chatInputSchema.safeParse({}).success).toBe(false);
    expect(chatInputSchema.safeParse({ messages: [] }).success).toBe(false);
  });

  it("passes through extra fields (safe_prompt, response_format)", () => {
    const parsed = chatInputSchema.parse({
      prompt: "hi",
      safe_prompt: true,
      response_format: { type: "json_object" },
    });
    expect(parsed.safe_prompt).toBe(true);
    expect((parsed as Record<string, unknown>).response_format).toEqual({
      type: "json_object",
    });
  });
});

describe("modelsInputSchema", () => {
  it("accepts an empty object", () => {
    expect(modelsInputSchema.safeParse({}).success).toBe(true);
  });
});

describe("embeddingsInputSchema", () => {
  it("accepts a string and an array, defaults model", () => {
    expect(embeddingsInputSchema.parse({ input: "hi" }).model).toBe(
      "mistral-embed",
    );
    expect(
      embeddingsInputSchema.safeParse({ input: ["a", "b"] }).success,
    ).toBe(true);
  });

  it("fails without input", () => {
    expect(embeddingsInputSchema.safeParse({}).success).toBe(false);
  });
});

describe("fimInputSchema", () => {
  it("requires a prompt and defaults model/max_tokens", () => {
    const parsed = fimInputSchema.parse({ prompt: "def f():" });
    expect(parsed.model).toBe("codestral-latest");
    expect(parsed.max_tokens).toBe(256);
  });

  it("fails without a prompt", () => {
    expect(fimInputSchema.safeParse({}).success).toBe(false);
  });
});

describe("ocrInputSchema", () => {
  it("accepts a document_url shorthand and defaults model", () => {
    const parsed = ocrInputSchema.parse({
      document_url: "https://example.com/x.pdf",
    });
    expect(parsed.model).toBe("mistral-ocr-latest");
  });

  it("accepts a full document object", () => {
    expect(
      ocrInputSchema.safeParse({
        document: { type: "image_url", image_url: "https://example.com/x.png" },
      }).success,
    ).toBe(true);
  });

  it("fails when no document/shorthand is given", () => {
    expect(ocrInputSchema.safeParse({}).success).toBe(false);
  });
});

describe("moderationsInputSchema", () => {
  it("accepts input and defaults model", () => {
    expect(moderationsInputSchema.parse({ input: "hi" }).model).toBe(
      "mistral-moderation-latest",
    );
  });

  it("fails without input", () => {
    expect(moderationsInputSchema.safeParse({}).success).toBe(false);
  });
});

describe("requestInputSchema", () => {
  it("defaults method to GET", () => {
    expect(requestInputSchema.parse({ path: "/files" }).method).toBe("GET");
  });

  it("requires the path to start with '/'", () => {
    expect(requestInputSchema.safeParse({ path: "files" }).success).toBe(false);
  });

  it("fails when path is missing", () => {
    expect(requestInputSchema.safeParse({}).success).toBe(false);
  });
});
