import { ApiError, GoogleGenAI, ThinkingLevel } from "@google/genai";
import { KEY_PATTERNS } from "../constants";
import { toBase64, wrapDocumentText } from "../server/document";
import { AnalyzeError } from "../server/errors";
import { parseModelJson } from "../server/json";
import type { ProviderErrorCode } from "../types";
import type { AnalyzeInput, Provider } from "./types";

export const GEMINI_FALLBACK_MODEL = "gemini-4-hydrogen";

/** Includes thinking tokens; too small yields truncated or empty output. */
const MAX_OUTPUT_TOKENS = 16_000;
/** Per attempt; the route deadline (270 s) bounds the total. */
const TIMEOUT_MS = 240_000;

function buildFilePart(file: AnalyzeInput["file"]) {
  if (file.mimeType === "text/plain") {
    return { text: wrapDocumentText(file.bytes) };
  }
  return {
    inlineData: { mimeType: file.mimeType, data: toBase64(file.bytes) },
  };
}

async function analyze(input: AnalyzeInput): Promise<unknown> {
  // One client per request: the key is never kept in module scope.
  // Without retryOptions the JS SDK does not retry at all; attempts includes
  // the first call. Timeout is per attempt, the route signal bounds the total.
  const ai = new GoogleGenAI({
    apiKey: input.apiKey,
    httpOptions: { timeout: TIMEOUT_MS, retryOptions: { attempts: 2 } },
  });

  const response = await ai.models.generateContent({
    model: input.model ?? gemini.defaultModel,
    contents: [
      {
        role: "user",
        parts: [buildFilePart(input.file), { text: input.userPrompt }],
      },
    ],
    config: {
      systemInstruction: input.systemPrompt,
      responseMimeType: "application/json",
      responseJsonSchema: input.jsonSchema,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      // No temperature / top_p / top_k on Gemini 3.x+/4. thinkingLevel MEDIUM is
      // valid for the Gemini 4 and 3.x ids; UNVERIFIED for 2.5 models (they
      // use thinkingBudget), so a GEMINI_MODEL override must be a 3.x/4 id.
      thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
      abortSignal: input.signal,
    },
  });

  if (response.promptFeedback?.blockReason) throw new AnalyzeError("BLOCKED");
  const candidate = response.candidates?.[0];
  if (!candidate) throw new AnalyzeError("BAD_RESPONSE");
  const finish = candidate.finishReason;
  if (finish === "MAX_TOKENS") throw new AnalyzeError("BAD_RESPONSE");
  if (finish && finish !== "STOP") {
    // SAFETY, RECITATION, BLOCKLIST, PROHIBITED_CONTENT, SPII, OTHER, ...
    // UNVERIFIED: that every non-STOP reason is best shown as BLOCKED.
    throw new AnalyzeError("BLOCKED");
  }
  const text = response.text;
  if (!text || !text.trim()) throw new AnalyzeError("BAD_RESPONSE");
  return parseModelJson(text);
}

interface GeminiErrorBody {
  error?: {
    status?: string;
    message?: string;
    details?: Array<{ reason?: string }>;
  };
}

function mapError(error: unknown): ProviderErrorCode {
  if (error instanceof AnalyzeError) return error.code;
  if (error instanceof ApiError) {
    // ApiError.message is the JSON-stringified response body (verified in
    // the SDK source of 3.6.1); ApiError.status is the HTTP code.
    let grpcStatus = "";
    let reason = "";
    let message = "";
    try {
      const body = JSON.parse(error.message) as GeminiErrorBody;
      grpcStatus = body.error?.status ?? "";
      message = body.error?.message ?? "";
      reason = body.error?.details?.find((d) => d.reason)?.reason ?? "";
    } catch {
      message = error.message;
    }
    const http = error.status;
    if (reason === "API_KEY_INVALID" || /API key not valid/i.test(message)) {
      return "INVALID_KEY";
    }
    if (http === 401 || http === 403) return "INVALID_KEY";
    if (http === 402) return "NO_CREDIT";
    // UNVERIFIED: documented as "free tier unavailable, enable billing".
    if (http === 400 && grpcStatus === "FAILED_PRECONDITION") return "NO_CREDIT";
    if (http === 429) {
      // Verified live (2026-12): a free-tier key that hits its quota gets
      // "Quota exceeded for metric: ...generate_content_free_tier_requests"
      // and the text also says "check your plan and billing details", so this
      // check must come before the billing one.
      if (/free[_ ]tier/i.test(message)) return "FREE_TIER_LIMIT";
      // UNVERIFIED wording of spend-cap 429s; plain RPM/TPM/RPD is RATE_LIMITED.
      return /billing|prepay|spend/i.test(message) ? "NO_CREDIT" : "RATE_LIMITED";
    }
    if (http === 503 || http === 500) return "OVERLOADED";
    if (http === 504 || http === 499 || grpcStatus === "DEADLINE_EXCEEDED") {
      return "TIMEOUT";
    }
    return "UNKNOWN";
  }
  // UNVERIFIED: the exact class thrown on client-side abort/timeout in
  // @google/genai 3.6.1, so this check is defensive (name and message).
  if (error instanceof Error) {
    if (error.name === "AbortError" || error.name === "TimeoutError") return "TIMEOUT";
    if (/abort|timed? ?out/i.test(error.message)) return "TIMEOUT";
  }
  return "UNKNOWN";
}

export const gemini: Provider = {
  id: "gemini",
  get defaultModel() {
    return process.env.GEMINI_MODEL?.trim() || GEMINI_FALLBACK_MODEL;
  },
  envKey: "GEMINI_API_KEY",
  analyze,
  mapError,
  looksLikeKey: (key) => KEY_PATTERNS.gemini.test(key),
};
