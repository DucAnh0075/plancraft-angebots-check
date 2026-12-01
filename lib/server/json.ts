import { AnalyzeError } from "./errors";

/**
 * Parses the model's text output as JSON. Structured output normally
 * returns bare JSON; this also tolerates a markdown code fence or prose
 * around a single JSON object. Throws AnalyzeError("BAD_RESPONSE") on
 * anything else. The text is never included in the error.
 */
export function parseModelJson(text: string): unknown {
  let candidate = text.trim();
  const fence = candidate.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fence) candidate = fence[1].trim();
  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(candidate.slice(start, end + 1));
      } catch {
        /* fall through */
      }
    }
    throw new AnalyzeError("BAD_RESPONSE");
  }
}
