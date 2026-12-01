import type { ProviderErrorCode } from "../types";

/**
 * Thrown by providers for failures that are not SDK errors (refusal,
 * truncation, invalid JSON, blocked input). The message is a fixed generic
 * string: it never contains provider text, the key or document content.
 */
export class AnalyzeError extends Error {
  readonly code: ProviderErrorCode;

  constructor(code: ProviderErrorCode) {
    super(code);
    this.name = "AnalyzeError";
    this.code = code;
  }
}
