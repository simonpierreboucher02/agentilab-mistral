import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MistralClient } from "../src/mistral-client.js";
import {
  MistralAuthError,
  MistralError,
  MistralRateLimitError,
  MistralTimeoutError,
} from "../src/errors.js";
import { registerSecret } from "../src/utils/sanitize.js";

const API_KEY = "TESTtestTESTtest0123456789abcdef";
const BASE_URL = "https://api.mistral.ai/v1";

const CONFIG = {
  apiKey: API_KEY,
  baseUrl: BASE_URL,
  timeoutMs: 50,
  maxRetries: 2,
} as const;

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

const CHAT_RESPONSE = {
  id: "cmpl-123",
  model: "mistral-small-latest",
  choices: [
    {
      message: { role: "assistant", content: "Hello there!" },
      finish_reason: "stop",
    },
  ],
  usage: { prompt_tokens: 5, completion_tokens: 3, total_tokens: 8 },
};

describe("MistralClient", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    registerSecret(API_KEY);
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("parses a successful chat completion (choices + usage)", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, CHAT_RESPONSE));

    const client = new MistralClient(CONFIG);
    const result = (await client.chat({
      model: "mistral-small-latest",
      messages: [{ role: "user", content: "hi" }],
    })) as typeof CHAT_RESPONSE;

    expect(result.id).toBe("cmpl-123");
    expect(result.choices[0]?.message.content).toBe("Hello there!");
    expect(result.usage.total_tokens).toBe(8);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("sends a POST with a JSON body and a Bearer header", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, CHAT_RESPONSE));

    const client = new MistralClient(CONFIG);
    await client.chat({
      model: "mistral-small-latest",
      messages: [{ role: "user", content: "hi" }],
    });

    const init = fetchMock.mock.calls[0]?.[1] as RequestInit | undefined;
    expect(init?.method).toBe("POST");

    const headers = init?.headers as Record<string, string>;
    expect(headers.Authorization).toBe(`Bearer ${API_KEY}`);
    expect(headers["Content-Type"]).toBe("application/json");

    const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
    expect(body.model).toBe("mistral-small-latest");
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
      `${BASE_URL}/chat/completions`,
    );
  });

  it("maps HTTP 401 to MistralAuthError and never leaks the key", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(401, {
        object: "error",
        message: `Unauthorized for key ${API_KEY}`,
        type: "invalid_request_error",
        code: "401",
      }),
    );

    const client = new MistralClient(CONFIG);
    let captured: unknown;
    try {
      await client.chat({
        model: "mistral-small-latest",
        messages: [{ role: "user", content: "hi" }],
      });
    } catch (err) {
      captured = err;
    }

    expect(captured).toBeInstanceOf(MistralAuthError);
    const serialized = JSON.stringify({
      message: (captured as Error).message,
      stack: (captured as Error).stack,
      err: captured,
      details: (captured as MistralError).details,
    });
    expect(serialized).not.toContain(API_KEY);
  });

  it("extracts a validation `detail` array message (422)", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(422, {
        detail: [{ loc: ["body", "model"], msg: "field required" }],
      }),
    );
    const client = new MistralClient({ ...CONFIG, maxRetries: 0 });
    let msg = "";
    try {
      await client.chat({ messages: [{ role: "user", content: "hi" }] });
    } catch (err) {
      msg = (err as Error).message;
    }
    expect(msg).toContain("field required");
  });

  it("treats a 200 body carrying object:'error' as an error", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, { object: "error", message: "bad" }),
    );

    const client = new MistralClient({ ...CONFIG, maxRetries: 0 });
    await expect(
      client.chat({
        model: "mistral-small-latest",
        messages: [{ role: "user", content: "hi" }],
      }),
    ).rejects.toBeInstanceOf(MistralError);
  });

  it("retries HTTP 429 and throws MistralRateLimitError after maxRetries", async () => {
    const rateLimited = () =>
      jsonResponse(429, { message: "Rate limit exceeded" });
    fetchMock
      .mockResolvedValueOnce(rateLimited())
      .mockResolvedValueOnce(rateLimited())
      .mockResolvedValueOnce(rateLimited());

    const client = new MistralClient(CONFIG);
    await expect(
      client.chat({
        model: "mistral-small-latest",
        messages: [{ role: "user", content: "hi" }],
      }),
    ).rejects.toBeInstanceOf(MistralRateLimitError);
    expect(fetchMock).toHaveBeenCalledTimes(CONFIG.maxRetries + 1);
  });

  it("throws MistralTimeoutError when the request aborts", async () => {
    fetchMock.mockImplementation((_url: string, init: RequestInit) => {
      return new Promise((_resolve, reject) => {
        const signal = init?.signal;
        if (signal) {
          signal.addEventListener("abort", () => {
            const err = new Error("aborted");
            err.name = "AbortError";
            reject(err);
          });
        }
      });
    });

    const client = new MistralClient({ ...CONFIG, maxRetries: 0 });
    await expect(
      client.chat({
        model: "mistral-small-latest",
        messages: [{ role: "user", content: "hi" }],
      }),
    ).rejects.toBeInstanceOf(MistralTimeoutError);
  });

  it("lists models via GET (no body) at /models", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        data: [{ id: "mistral-large-latest", object: "model" }],
      }),
    );

    const client = new MistralClient(CONFIG);
    await client.models();

    const init = fetchMock.mock.calls[0]?.[1] as RequestInit | undefined;
    expect(init?.method).toBe("GET");
    expect(init?.body).toBeUndefined();
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(`${BASE_URL}/models`);
  });

  it("routes embeddings/fim/ocr/moderations to the right POST paths", async () => {
    fetchMock.mockImplementation(() => jsonResponse(200, { ok: true }));
    const client = new MistralClient(CONFIG);

    await client.embeddings({ input: "hi", model: "mistral-embed" });
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(`${BASE_URL}/embeddings`);

    await client.fim({ prompt: "x", model: "codestral-latest" });
    expect(String(fetchMock.mock.calls[1]?.[0])).toBe(
      `${BASE_URL}/fim/completions`,
    );

    await client.ocr({ model: "mistral-ocr-latest", document: {} });
    expect(String(fetchMock.mock.calls[2]?.[0])).toBe(`${BASE_URL}/ocr`);

    await client.moderations({ input: "hi" });
    expect(String(fetchMock.mock.calls[3]?.[0])).toBe(`${BASE_URL}/moderations`);
  });
});
