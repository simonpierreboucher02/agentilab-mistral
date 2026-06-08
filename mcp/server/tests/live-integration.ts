/**
 * Gated LIVE integration test for the Mistral AI MCP server.
 *
 * WARNING: This script makes REAL, BILLED calls to the Mistral API. It is
 * intentionally NOT part of `npm test` so the default suite stays offline,
 * deterministic, and free. The chat/embeddings/fim/moderation calls are kept
 * TINY to keep cost negligible; `mistral_models` is FREE. The OCR call is gated
 * behind MISTRAL_LIVE_OCR=1 because it is BILLED per page. Run it explicitly:
 *
 *     MISTRAL_API_KEY=... npm run test:live
 *
 * Behavior:
 *   - If `MISTRAL_API_KEY` is not set, it prints a skip notice and exits 0.
 *   - With a key set, it runs checks via the tool handlers (models, chat,
 *     embeddings, fim, moderations), plus a validation-error check and a bad-key
 *     redaction check. Exits 1 on any failure.
 */

import { loadConfig } from "../src/config.js";
import { MistralClient } from "../src/mistral-client.js";
import { registerSecret } from "../src/utils/sanitize.js";
import {
  handleModels,
  handleChat,
  handleEmbeddings,
  handleFim,
  handleModerations,
  handleOcr,
} from "../src/tools.js";

const KEY = process.env.MISTRAL_API_KEY;

if (!KEY) {
  console.log(
    "test:live SKIPPED - MISTRAL_API_KEY is not set. " +
      "Set it to run live API checks: MISTRAL_API_KEY=... npm run test:live",
  );
  process.exit(0);
}

let pass = 0;
let fail = 0;

function ok(label: string, cond: boolean, detail = ""): void {
  if (cond) {
    console.log(`  [PASS] ${label} ${detail}`.trimEnd());
    pass++;
  } else {
    console.log(`  [FAIL] ${label} ${detail}`.trimEnd());
    fail++;
  }
}

function noLeak(label: string, payload: unknown): void {
  if (KEY && JSON.stringify(payload).includes(KEY)) {
    console.log(`  [FAIL] ${label}: API KEY LEAKED INTO OUTPUT`);
    fail++;
  }
}

function textOf(result: { content?: Array<{ text?: string }> }): string {
  return result?.content?.[0]?.text ?? "";
}

async function main(): Promise<void> {
  const cfg = loadConfig();
  registerSecret(cfg.apiKey);
  const client = new MistralClient(cfg);

  console.log("\n=== 1) mistral_models (free) ===");
  {
    const r = await handleModels(client, {});
    const t = textOf(r);
    ok("isError falsy", !r.isError);
    if (!r.isError) {
      const d = JSON.parse(t) as { data?: unknown[] };
      ok("data is array", Array.isArray(d.data), `(${d.data?.length ?? "n/a"})`);
    }
    noLeak("models", r);
  }

  console.log("\n=== 2) mistral_chat (max_tokens: 4) ===");
  {
    const r = await handleChat(client, { prompt: "say hi", max_tokens: 4 });
    ok("isError falsy", !r.isError, `(${textOf(r).slice(0, 70)})`);
    noLeak("chat", r);
  }

  console.log("\n=== 3) mistral_embeddings ===");
  {
    const r = await handleEmbeddings(client, { input: "hello world" });
    const t = textOf(r);
    ok("isError falsy", !r.isError);
    if (!r.isError) {
      const d = JSON.parse(t) as { data?: Array<{ embedding?: number[] }> };
      ok("got a vector", (d.data?.[0]?.embedding?.length ?? 0) > 0, `(dim ${d.data?.[0]?.embedding?.length})`);
    }
    noLeak("embeddings", r);
  }

  console.log("\n=== 4) mistral_fim (Codestral) ===");
  {
    const r = await handleFim(client, {
      prompt: "def add(a, b):\n    return ",
      max_tokens: 8,
    });
    ok("isError falsy", !r.isError, `(${textOf(r).slice(0, 60)})`);
    noLeak("fim", r);
  }

  console.log("\n=== 5) mistral_moderations ===");
  {
    const r = await handleModerations(client, { input: "I love programming" });
    ok("isError falsy", !r.isError, `(${textOf(r).slice(0, 60)})`);
    noLeak("moderations", r);
  }

  console.log("\n=== 6) validation error (no API call) ===");
  {
    const r = await handleChat(client, {} as unknown as { messages: [] });
    ok("isError true when neither messages nor prompt given", r.isError === true);
    noLeak("validation-error", r);
  }

  console.log("\n=== 7) bad API key -> error, key redacted ===");
  {
    const bad = new MistralClient({
      ...cfg,
      apiKey: "TOTALLYinvalidKey0000000000000000",
      maxRetries: 0,
    });
    const r = await handleChat(bad, { prompt: "hi", max_tokens: 1 });
    ok("isError true on bad key", r.isError === true);
    ok("invalid key redacted", !textOf(r).includes("TOTALLYinvalidKey0000000000000000"));
  }

  if (process.env.MISTRAL_LIVE_OCR === "1") {
    console.log("\n=== 8) mistral_ocr (BILLED) ===");
    const r = await handleOcr(client, {
      document_url: "https://arxiv.org/pdf/2310.06825",
    });
    ok("isError falsy", !r.isError, `(${textOf(r).slice(0, 60)})`);
    noLeak("ocr", r);
  } else {
    console.log("\n=== 8) mistral_ocr SKIPPED (set MISTRAL_LIVE_OCR=1 to run; BILLED) ===");
  }

  console.log(`\n======== RESULT: ${pass} passed, ${fail} failed ========`);
  process.exit(fail > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("live test crashed:", err?.message ?? err);
  process.exit(1);
});
