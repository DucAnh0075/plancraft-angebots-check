import type { ProviderErrorCode, ProviderId, SupportedMimeType } from "../types";

export interface AnalyzeInput {
  file: { bytes: Uint8Array; mimeType: SupportedMimeType };
  systemPrompt: string;
  userPrompt: string;
  /** JSON Schema of AiAnalysis, from lib/schema.ts. */
  jsonSchema: Record<string, unknown>;
  /** User-supplied or server key. Never log, never persist, never echo. */
  apiKey: string;
  /** Defaults to Provider.defaultModel. */
  model?: string;
  signal?: AbortSignal;
}

export interface Provider {
  id: ProviderId;
  defaultModel: string;
  /** Server-side env var that may hold a key for this provider. */
  envKey: "ANTHROPIC_API_KEY" | "GEMINI_API_KEY";
  /**
   * Sends the document and returns the parsed JSON (unknown shape).
   * The caller validates it with AiAnalysisSchema.
   * Throws on any failure; the caller maps the error with mapError.
   */
  analyze(input: AnalyzeInput): Promise<unknown>;
  /** Maps any thrown value from analyze() to a stable code. */
  mapError(error: unknown): ProviderErrorCode;
  /** Cheap format check before sending, e.g. prefix. Not a validity check. */
  looksLikeKey(key: string): boolean;
}
