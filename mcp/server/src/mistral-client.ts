/**
 * Typed HTTP client for the Mistral AI API.
 *
 * Wraps the documented v1 endpoints using the global `fetch`. Each request is
 * wrapped with a timeout and a retry policy. Non-2xx responses (or bodies
 * carrying an `error`/`object:"error"` field) are converted into typed errors
 * via `mapHttpError`.
 *
 * Auth model (important): Mistral authenticates via an `Authorization: Bearer
 * <key>` HEADER (NOT a query-string parameter). The chat/embeddings/fim/ocr/
 * moderations endpoints use POST with a JSON body; catalog endpoints use GET.
 * The chat endpoint is OpenAI-compatible.
 *
 * Error semantics: Mistral returns errors as `{"object":"error","message",
 * "type","code"}` (and sometimes `{"detail":[...]}` for validation). We check
 * `!response.ok` first; we ALSO treat a 2xx body that nonetheless carries
 * `object:"error"` as an error.
 */

import type { Config } from "./config.js";
import {
  mapHttpError,
  MistralTimeoutError,
  MistralError,
} from "./errors.js";
import { logger } from "./logger.js";
import { withTimeout } from "./utils/timeout.js";
import { withRetry } from "./utils/retry.js";

/* -------------------------------------------------------------------------- */
/* Request/response types                                                      */
/* -------------------------------------------------------------------------- */

/** A JSON request body. Kept broad since the tool layer validates shapes. */
export type JsonBody = Record<string, unknown>;

export type HttpMethod = "GET" | "POST";

export interface GenericRequestParams {
  /** HTTP method (defaults to GET). */
  method?: HttpMethod;
  /** Endpoint path after the base URL, e.g. "/generation?id=gen-..." or "/completions". */
  path: string;
  /** JSON request body (POST only). */
  body?: JsonBody;
}

/**
 * Mistral responses are JSON objects (or, for listings, an object whose
 * `data` field is an array). We keep response types broad (`unknown`) and pass
 * results through untouched, since the tool layer serializes them verbatim for
 * the agent.
 */
export type MistralRecord = Record<string, unknown>;

/* -------------------------------------------------------------------------- */
/* Client                                                                      */
/* -------------------------------------------------------------------------- */

export class MistralClient {
  private readonly cfg: Config;

  constructor(cfg: Config) {
    this.cfg = cfg;
  }

  /** Chat completions (OpenAI-compatible): POST /chat/completions. */
  chat(body: JsonBody): Promise<unknown> {
    return this.request<unknown>("POST", "/chat/completions", body);
  }

  /** List available models: GET /models. */
  models(): Promise<unknown> {
    return this.request<unknown>("GET", "/models");
  }

  /** Create embeddings: POST /embeddings. */
  embeddings(body: JsonBody): Promise<unknown> {
    return this.request<unknown>("POST", "/embeddings", body);
  }

  /** Fill-in-the-middle code completion (Codestral): POST /fim/completions. */
  fim(body: JsonBody): Promise<unknown> {
    return this.request<unknown>("POST", "/fim/completions", body);
  }

  /** Document OCR / understanding: POST /ocr. */
  ocr(body: JsonBody): Promise<unknown> {
    return this.request<unknown>("POST", "/ocr", body);
  }

  /** Content moderation / classification: POST /moderations. */
  moderations(body: JsonBody): Promise<unknown> {
    return this.request<unknown>("POST", "/moderations", body);
  }

  /**
   * Generic passthrough to ANY Mistral endpoint not covered by a dedicated
   * method (e.g. /agents, /conversations, /files, /batch/jobs,
   * /fine_tuning/jobs, /chat/moderations). `path` is the segment after the base
   * URL, including its leading slash. Defaults to GET.
   */
  requestEndpoint(p: GenericRequestParams): Promise<unknown> {
    const method = p.method ?? "GET";
    const path = p.path.startsWith("/") ? p.path : `/${p.path}`;
    return this.request<unknown>(method, path, p.body);
  }

  /* ----------------------------- internals ------------------------------- */

  private buildHeaders(method: HttpMethod): Record<string, string> {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.cfg.apiKey}`,
      Accept: "application/json",
    };
    if (method === "POST") {
      headers["Content-Type"] = "application/json";
    }
    return headers;
  }

  private async request<T>(
    method: HttpMethod,
    path: string,
    body?: JsonBody,
  ): Promise<T> {
    const url = `${this.cfg.baseUrl}${path}`;
    const headers = this.buildHeaders(method);
    const serializedBody =
      method === "POST" && body !== undefined ? JSON.stringify(body) : undefined;

    return withRetry(
      async () => {
        logger.debug("mistral request", { method, path });

        let response: Response;
        try {
          response = await withTimeout(
            `mistral ${method} ${path}`,
            this.cfg.timeoutMs,
            (signal) =>
              fetch(url, {
                method,
                signal,
                headers,
                ...(serializedBody !== undefined ? { body: serializedBody } : {}),
              }),
          );
        } catch (err) {
          if (err instanceof MistralError) {
            throw err;
          }
          // AbortError from the timeout helper, or a network failure.
          if (err instanceof Error && err.name === "AbortError") {
            throw new MistralTimeoutError(
              `Request to ${path} timed out after ${this.cfg.timeoutMs}ms.`,
              { cause: err },
            );
          }
          throw new MistralError(
            `Network error contacting Mistral ${path}: ${
              err instanceof Error ? err.message : String(err)
            }`,
            "network_error",
            { cause: err },
          );
        }

        const parsed = await this.parseBody(response);

        // 1) Non-2xx → map to a typed HTTP error.
        if (!response.ok) {
          throw mapHttpError(response.status, parsed);
        }

        // 2) Error-in-200: a body carrying `object:"error"` (or a top-level
        //    `error` field). Defensive — Mistral normally signals errors via
        //    HTTP status, but this guards against error payloads returned 200.
        if (
          parsed &&
          typeof parsed === "object" &&
          !Array.isArray(parsed) &&
          ((parsed as Record<string, unknown>).object === "error" ||
            (parsed as Record<string, unknown>).error)
        ) {
          throw mapHttpError(response.status, parsed);
        }

        logger.debug("mistral response", {
          method,
          path,
          status: response.status,
        });
        return parsed as T;
      },
      {
        maxRetries: this.cfg.maxRetries,
        isRetryable: (err) =>
          err instanceof MistralError &&
          (err.code === "rate_limit_error" ||
            err.code === "server_error" ||
            err.code === "timeout_error" ||
            err.code === "network_error"),
      },
    );
  }

  private async parseBody(response: Response): Promise<unknown> {
    const text = await response.text();
    if (text.length === 0) {
      return undefined;
    }
    try {
      return JSON.parse(text);
    } catch {
      // Non-JSON body (rare); surface the raw text so error mapping can use it.
      return text;
    }
  }
}
