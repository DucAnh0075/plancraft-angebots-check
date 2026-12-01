import { z } from "zod";

/**
 * Zod schema for the raw AI output (AiAnalysis in lib/types.ts).
 * The shape is a contract. B2 (AI backend) may change how the JSON Schema
 * is derived for a provider (e.g. strip unsupported keywords), but not the
 * shape itself.
 */
export const AiItemAssessmentSchema = z.object({
  id: z.string(),
  status: z.enum(["ok", "weak", "missing", "na"]),
  evidence: z.string().nullable(),
  finding: z.string(),
  suggestion: z.string().nullable(),
});

export const AiRewriteSchema = z.object({
  original: z.string(),
  improved: z.string(),
  explanation: z.string(),
});

export const AiAnalysisSchema = z.object({
  isQuote: z.boolean(),
  notQuoteReason: z.string().nullable(),
  trade: z.string().nullable(),
  customerType: z.enum(["private", "business", "unknown"]),
  // Before the texts on purpose: the model lists the customer's data first,
  // the server then removes these strings from every text (lib/redact.ts).
  customerData: z.array(z.string()),
  summary: z.string(),
  items: z.array(AiItemAssessmentSchema),
  rewrite: AiRewriteSchema.nullable(),
});

export type AiAnalysisParsed = z.infer<typeof AiAnalysisSchema>;

/**
 * JSON Schema sent to the providers as the structured-output schema.
 * Derived from AiAnalysisSchema (single source of truth). Every object has
 * `additionalProperties: false` and all keys are required, which is the
 * subset both Claude (`output_config.format`) and Gemini
 * (`responseJsonSchema`) accept. The top-level `$schema` key is removed
 * because neither API documents it.
 */
export function getAnalysisJsonSchema(): Record<string, unknown> {
  const schema = z.toJSONSchema(AiAnalysisSchema, { io: "output" }) as Record<
    string,
    unknown
  >;
  delete schema.$schema;
  return schema;
}
