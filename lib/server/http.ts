import type { ApiErrorBody, ApiErrorCode } from "../types";

export const HTTP_STATUS: Record<ApiErrorCode, number> = {
  NO_FILE: 400,
  TEXT_TOO_SHORT: 400,
  TEXT_TOO_LONG: 400,
  UNSUPPORTED_TYPE: 415,
  FILE_TOO_LARGE: 413,
  BAD_REQUEST: 400,
  NO_KEY: 401,
  NOT_A_QUOTE: 422,
  TOO_MANY_REQUESTS: 429,
  INVALID_KEY: 401,
  NO_CREDIT: 402,
  FREE_TIER_LIMIT: 429,
  RATE_LIMITED: 429,
  OVERLOADED: 503,
  BLOCKED: 422,
  TIMEOUT: 504,
  BAD_RESPONSE: 502,
  UNKNOWN: 500,
};

/**
 * Error response with exactly the ApiErrorBody shape. Only fixed codes and
 * the (truncated) NOT_A_QUOTE reason ever go in here, never keys, headers,
 * documents or provider messages.
 */
export function errorResponse(
  code: ApiErrorCode,
  options: { detail?: string; headers?: Record<string, string> } = {},
): Response {
  const body: ApiErrorBody = {
    error:
      options.detail !== undefined
        ? { code, detail: options.detail }
        : { code },
  };
  return Response.json(body, {
    status: HTTP_STATUS[code],
    headers: { "Cache-Control": "no-store", ...options.headers },
  });
}
