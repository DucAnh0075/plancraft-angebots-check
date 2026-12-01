import Anthropic from "@anthropic-ai/sdk";
import { KEY_PATTERNS } from "../constants";
import { toBase64, wrapDocumentText } from "../server/document";
import { AnalyzeError } from "../server/errors";
import { parseModelJson } from "../server/json";
import type { ProviderErrorCode } from "../types";
import type { AnalyzeInput, Provider } from "./types";

export const CLAUDE_FALLBACK_MODEL = "claude-sonnet-5-5";

/**
 * ~24 items with German evidence, finding and suggestion are about 5-7k
 * output tokens plus summary and rewrite; adaptive thinking at medium effort
 * counts against max_tokens too. 16k leaves headroom (model max is 128k).
 */
const MAX_TOKENS = 16_000;
/**
 * Per attempt. The route deadline (270 s) bounds the total, so the single
 * retry only helps fast failures (429/5xx), which is intended.
 */
const TIMEOUT_MS = 240_000;

function buildFileBlock(file: AnalyzeInput["file"]): Anthropic.ContentBlockParam {
  if (file.mimeType === "application/pdf") {
    return {
      type: "document",
      source: {
        type: "base64",
        media_type: "application/pdf",
        data: toBase64(file.bytes),
      },
    };
  }
  if (file.mimeType === "text/plain") {
    return { type: "text", text: wrapDocumentText(file.bytes) };
  }
  return {
    type: "image",
    source: {
      type: "base64",
      media_type: file.mimeType,
      data: toBase64(file.bytes),
    },
  };
}

async function analyze(input: AnalyzeInput): Promise<unknown> {
  // One client per request: the key is never kept in module scope.
  const client = new Anthropic({
    apiKey: input.apiKey,
    timeout: TIMEOUT_MS,
    maxRetries: 1,
  });

  const response = await client.messages.create(
    {
      model: input.model ?? claude.defaultModel,
      max_tokens: MAX_TOKENS,
      // No temperature / top_p / top_k: they return 400 on the 5.5 models.
      // No forced tool_choice either (400 on Sonnet/Opus 5.5): structured
      // outputs via output_config.format instead.
      system: input.systemPrompt,
      output_config: {
        // Adaptive thinking stays on; "medium" for judgement quality across
        // ~24 items (low was unverified for this).
        effort: "medium",
        format: { type: "json_schema", schema: input.jsonSchema },
      },
      messages: [
        {
          role: "user",
          content: [
            buildFileBlock(input.file),
            { type: "text", text: input.userPrompt },
          ],
        },
      ],
    },
    { signal: input.signal },
  );

  // A refusal arrives as HTTP 200 and may not match the schema.
  if (response.stop_reason === "refusal") throw new AnalyzeError("BLOCKED");
  if (response.stop_reason !== "end_turn" && response.stop_reason !== "stop_sequence") {
    // max_tokens, model_context_window_exceeded, tool_use, pause_turn
    throw new AnalyzeError("BAD_RESPONSE");
  }
  const block = response.content.find((b) => b.type === "text");
  if (!block || block.type !== "text" || !block.text.trim()) {
    throw new AnalyzeError("BAD_RESPONSE");
  }
  return parseModelJson(block.text);
}

function mapError(error: unknown): ProviderErrorCode {
  if (error instanceof AnalyzeError) return error.code;
  // Our own deadline (route AbortSignal) surfaces as APIUserAbortError.
  if (error instanceof Anthropic.APIUserAbortError) return "TIMEOUT";
  if (error instanceof Anthropic.APIConnectionTimeoutError) return "TIMEOUT";
  if (error instanceof Anthropic.APIConnectionError) return "UNKNOWN";
  if (error instanceof Anthropic.APIError) {
    const { status, type, errorCode } = error;
    if (status === 401 || status === 403) return "INVALID_KEY";
    if (status === 402 || type === "billing_error") return "NO_CREDIT";
    if (status === 429) {
      return errorCode === "enforced_spend_limit_reached" ||
        errorCode === "contract_spend_limit_reached"
        ? "NO_CREDIT"
        : "RATE_LIMITED";
    }
    // UNVERIFIED wording: a depleted prepaid balance historically came back
    // as 400 invalid_request_error "credit balance is too low".
    if (status === 400 && /credit balance/i.test(error.apiMessage ?? "")) {
      return "NO_CREDIT";
    }
    if (status === 504 || type === "timeout_error") return "TIMEOUT";
    if (
      status === 529 ||
      status === 503 ||
      status === 500 ||
      type === "overloaded_error"
    ) {
      return "OVERLOADED";
    }
    return "UNKNOWN";
  }
  return "UNKNOWN";
}

export const claude: Provider = {
  id: "claude",
  get defaultModel() {
    return process.env.CLAUDE_MODEL?.trim() || CLAUDE_FALLBACK_MODEL;
  },
  envKey: "ANTHROPIC_API_KEY",
  analyze,
  mapError,
  looksLikeKey: (key) => KEY_PATTERNS.claude.test(key),
};
