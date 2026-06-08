import { describe, expect, it, vi } from "vitest";

import {
  handleChat,
  handleModels,
  handleEmbeddings,
  handleFim,
  handleOcr,
  handleModerations,
  handleRequest,
} from "../src/tools.js";
import type { MistralClient } from "../src/mistral-client.js";

const API_KEY = "TESTtestTESTtest0123456789abcdef";

const CHAT_RESPONSE = {
  id: "cmpl-1",
  model: "mistral-small-latest",
  choices: [
    { message: { role: "assistant", content: "Hi!" }, finish_reason: "stop" },
  ],
  usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
};

const MODELS_RESPONSE = {
  data: [{ id: "mistral-large-latest", object: "model", owned_by: "mistralai" }],
};

const EMBEDDINGS_RESPONSE = {
  model: "mistral-embed",
  data: [{ object: "embedding", index: 0, embedding: [0.1, 0.2, 0.3] }],
  usage: { prompt_tokens: 5, total_tokens: 5 },
};

const FIM_RESPONSE = {
  model: "codestral-latest",
  choices: [{ message: { role: "assistant", content: "    return n" } }],
};

const OCR_RESPONSE = {
  pages: [{ index: 0, markdown: "# Title\nbody" }],
};

const MODERATIONS_RESPONSE = {
  id: "mod-1",
  model: "mistral-moderation-latest",
  results: [{ categories: { hate: false }, category_scores: { hate: 0.001 } }],
};

function mockClient(overrides: Partial<MistralClient> = {}): MistralClient {
  return {
    chat: vi.fn().mockResolvedValue(CHAT_RESPONSE),
    models: vi.fn().mockResolvedValue(MODELS_RESPONSE),
    embeddings: vi.fn().mockResolvedValue(EMBEDDINGS_RESPONSE),
    fim: vi.fn().mockResolvedValue(FIM_RESPONSE),
    ocr: vi.fn().mockResolvedValue(OCR_RESPONSE),
    moderations: vi.fn().mockResolvedValue(MODERATIONS_RESPONSE),
    requestEndpoint: vi.fn().mockResolvedValue({ data: [] }),
    ...overrides,
  } as unknown as MistralClient;
}

describe("handleChat", () => {
  it("returns MCP text content on success (messages form)", async () => {
    const client = mockClient();
    const result = await handleChat(client, {
      model: "mistral-small-latest",
      messages: [{ role: "user", content: "hi" }],
    });

    expect(result.isError).toBeFalsy();
    expect(result.content[0]?.text).toContain("Hi!");
    expect(client.chat).toHaveBeenCalledWith(
      expect.objectContaining({ model: "mistral-small-latest" }),
    );
  });

  it("normalizes the prompt/system convenience form into messages", async () => {
    const client = mockClient();
    await handleChat(client, { prompt: "hi", system: "be terse" });

    expect(client.chat).toHaveBeenCalledWith(
      expect.objectContaining({
        messages: [
          { role: "system", content: "be terse" },
          { role: "user", content: "hi" },
        ],
      }),
    );
  });

  it("accepts vision content arrays", async () => {
    const client = mockClient();
    const result = await handleChat(client, {
      model: "pixtral-12b-2409",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: "what is this?" },
            { type: "image_url", image_url: "https://example.com/x.jpg" },
          ],
        },
      ],
    });
    expect(result.isError).toBeFalsy();
  });

  it("surfaces a validation error when neither messages nor prompt is given", async () => {
    const client = mockClient();
    const result = await handleChat(client, {} as never);
    expect(result.isError).toBe(true);
    expect(client.chat).not.toHaveBeenCalled();
  });

  it("never includes the API key in tool output", async () => {
    const client = mockClient({
      chat: vi
        .fn()
        .mockRejectedValue(
          new Error(`boom Authorization: Bearer ${API_KEY}`),
        ) as never,
    });
    const result = await handleChat(client, { prompt: "hi" });
    expect(JSON.stringify(result)).not.toContain(API_KEY);
  });
});

describe("handleModels", () => {
  it("returns the model catalog", async () => {
    const client = mockClient();
    const result = await handleModels(client, {});
    expect(result.isError).toBeFalsy();
    expect(result.content[0]?.text).toContain("mistral-large-latest");
    expect(client.models).toHaveBeenCalledTimes(1);
  });
});

describe("handleEmbeddings", () => {
  it("embeds a string input", async () => {
    const client = mockClient();
    const result = await handleEmbeddings(client, { input: "hello" });
    expect(result.isError).toBeFalsy();
    expect(client.embeddings).toHaveBeenCalledWith(
      expect.objectContaining({ input: "hello", model: "mistral-embed" }),
    );
  });

  it("rejects an empty input", async () => {
    const client = mockClient();
    const result = await handleEmbeddings(client, {} as never);
    expect(result.isError).toBe(true);
    expect(client.embeddings).not.toHaveBeenCalled();
  });
});

describe("handleFim", () => {
  it("completes code with prompt + suffix", async () => {
    const client = mockClient();
    const result = await handleFim(client, {
      prompt: "def f(n):",
      suffix: "return r",
    });
    expect(result.isError).toBeFalsy();
    expect(client.fim).toHaveBeenCalledWith(
      expect.objectContaining({ prompt: "def f(n):", model: "codestral-latest" }),
    );
  });
});

describe("handleOcr", () => {
  it("assembles a document from the document_url shorthand", async () => {
    const client = mockClient();
    const result = await handleOcr(client, {
      document_url: "https://example.com/x.pdf",
    });
    expect(result.isError).toBeFalsy();
    const arg = (client.ocr as unknown as { mock: { calls: unknown[][] } }).mock
      .calls[0][0] as Record<string, unknown>;
    expect(arg.document).toEqual({
      type: "document_url",
      document_url: "https://example.com/x.pdf",
    });
    expect(arg.document_url).toBeUndefined();
  });

  it("requires a document or shorthand", async () => {
    const client = mockClient();
    const result = await handleOcr(client, {} as never);
    expect(result.isError).toBe(true);
    expect(client.ocr).not.toHaveBeenCalled();
  });
});

describe("handleModerations", () => {
  it("classifies input", async () => {
    const client = mockClient();
    const result = await handleModerations(client, { input: "I love coding" });
    expect(result.isError).toBeFalsy();
    expect(result.content[0]?.text).toContain("category_scores");
  });
});

describe("handleRequest", () => {
  it("forwards method, path, and body", async () => {
    const client = mockClient();
    const result = await handleRequest(client, {
      method: "GET",
      path: "/files",
    });
    expect(result.isError).toBeFalsy();
    expect(client.requestEndpoint).toHaveBeenCalledWith(
      expect.objectContaining({ method: "GET", path: "/files" }),
    );
  });

  it("rejects a path without a leading slash", async () => {
    const client = mockClient();
    const result = await handleRequest(client, { path: "files" } as never);
    expect(result.isError).toBe(true);
    expect(client.requestEndpoint).not.toHaveBeenCalled();
  });
});
