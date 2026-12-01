import { getChecklist } from "@/lib/checklist";
import {
  API_KEY_HEADER,
  MAX_TEXT_CHARS,
  MAX_UPLOAD_BYTES,
  MIN_TEXT_CHARS,
  SUPPORTED_MIME_TYPES,
} from "@/lib/constants";
import { readProducer } from "@/lib/pdfMeta";
import { buildPrompts } from "@/lib/prompt";
import { getProvider, isProviderId, serverKeyFor } from "@/lib/providers";
import { checkRateLimit, clientIp } from "@/lib/rateLimit";
import { redactAnalysis } from "@/lib/redact";
import { buildReport } from "@/lib/report";
import { AiAnalysisSchema, getAnalysisJsonSchema } from "@/lib/schema";
import { errorResponse } from "@/lib/server/http";
import { sniffMimeType } from "@/lib/server/sniff";
import type {
  ApiErrorCode,
  Locale,
  Market,
  ProducerInfo,
  ProviderId,
  SupportedMimeType,
} from "@/lib/types";

// 300 s is the Hobby maximum with fluid compute (research/ai-integration.md §7).
export const maxDuration = 300;

/** Our own deadline, shorter than maxDuration so we answer with TIMEOUT. */
const DEADLINE_MS = 270_000;
/** Multipart framing overhead allowed on top of the file size. */
const BODY_OVERHEAD_BYTES = 512 * 1024;

/**
 * Logs only a stable code, the provider and the HTTP status. Never the
 * error object, message, headers, key, file or text.
 */
function logFailure(
  code: ApiErrorCode,
  provider: ProviderId | null,
  error: unknown,
) {
  const raw = (error as { status?: unknown } | null)?.status;
  const status = typeof raw === "number" ? raw : undefined;
  console.error("analyze failed", { code, provider, status });
}

function cleanFileName(name: string): string | null {
  const cleaned = name.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 200);
  return cleaned || null;
}

export async function POST(request: Request): Promise<Response> {
  let provider: ProviderId | undefined;
  try {
    // 1. Request body
    const declared = Number(request.headers.get("content-length") ?? 0);
    if (declared > MAX_UPLOAD_BYTES + BODY_OVERHEAD_BYTES) {
      return errorResponse("FILE_TOO_LARGE");
    }

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return errorResponse("BAD_REQUEST");
    }

    const locale = form.get("locale");
    const market = form.get("market");
    const providerField = form.get("provider");
    if (locale !== "de" && locale !== "en") return errorResponse("BAD_REQUEST");
    if (market !== "DE" && market !== "UK") return errorResponse("BAD_REQUEST");
    if (!isProviderId(providerField)) return errorResponse("BAD_REQUEST");
    provider = providerField;

    const fileField = form.get("file");
    const textField = form.get("text");
    const hasFile = typeof fileField === "object" && fileField !== null && fileField.size > 0;
    const hasText = typeof textField === "string" && textField.length > 0;
    if (hasFile === hasText) return errorResponse("NO_FILE"); // none or both

    let bytes: Uint8Array;
    let mimeType: SupportedMimeType;
    let fileName: string | null = null;

    if (hasFile) {
      const file = fileField as File;
      if (file.size > MAX_UPLOAD_BYTES) return errorResponse("FILE_TOO_LARGE");
      if (!SUPPORTED_MIME_TYPES.includes(file.type as SupportedMimeType)) {
        return errorResponse("UNSUPPORTED_TYPE");
      }
      bytes = new Uint8Array(await file.arrayBuffer());
      const sniffed = sniffMimeType(bytes);
      // Claimed type and real content must agree.
      if (!sniffed || sniffed !== file.type) {
        return errorResponse("UNSUPPORTED_TYPE");
      }
      mimeType = sniffed;
      fileName = cleanFileName(file.name);
    } else {
      const text = (textField as string).trim();
      if (text.length < MIN_TEXT_CHARS) return errorResponse("TEXT_TOO_SHORT");
      if (text.length > MAX_TEXT_CHARS) return errorResponse("TEXT_TOO_LONG");
      bytes = new TextEncoder().encode(text);
      mimeType = "text/plain";
    }

    // 2. Key: the header wins, then the server's own key.
    const impl = getProvider(provider);
    const headerKey = request.headers.get(API_KEY_HEADER)?.trim();
    let apiKey: string;
    if (headerKey) {
      if (!impl.looksLikeKey(headerKey)) return errorResponse("INVALID_KEY");
      apiKey = headerKey;
    } else {
      const serverKey = serverKeyFor(provider);
      if (!serverKey) return errorResponse("NO_KEY");
      apiKey = serverKey;
    }

    // 3. Rate limit (best effort, per instance). Only for the SERVER's own
    // key: with a user-supplied key the user pays, and several reviewers may
    // share one office IP.
    if (!headerKey) {
      const limit = checkRateLimit(clientIp(request.headers));
      if (!limit.allowed) {
        return errorResponse("TOO_MANY_REQUESTS", {
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        });
      }
    }

    // 4. Prompts, AI call and PDF metadata in parallel
    const checklist = getChecklist(market as Market);
    const { systemPrompt, userPrompt } = buildPrompts({
      market: market as Market,
      locale: locale as Locale,
      checklist,
      inputKind: hasFile ? "file" : "text",
    });
    const model = impl.defaultModel;

    const producerPromise: Promise<ProducerInfo | null> =
      mimeType === "application/pdf"
        ? readProducer(bytes).catch(() => null)
        : Promise.resolve(null);

    let raw: unknown;
    try {
      raw = await impl.analyze({
        file: { bytes, mimeType },
        systemPrompt,
        userPrompt,
        jsonSchema: getAnalysisJsonSchema(),
        apiKey,
        model,
        signal: AbortSignal.any([
          request.signal,
          AbortSignal.timeout(DEADLINE_MS),
        ]),
      });
    } catch (error) {
      const code = impl.mapError(error);
      if (code === "UNKNOWN" || code === "BAD_RESPONSE" || code === "TIMEOUT") {
        logFailure(code, provider, error);
      }
      return errorResponse(code);
    }

    // 5. Validate
    const parsed = AiAnalysisSchema.safeParse(raw);
    if (!parsed.success) {
      logFailure("BAD_RESPONSE", provider, null);
      return errorResponse("BAD_RESPONSE");
    }
    // Remove the customer data the AI listed from every text, even where the
    // AI did not follow the redaction rule itself.
    const analysis = redactAnalysis(parsed.data, locale as Locale);
    if (!analysis.isQuote) {
      return errorResponse("NOT_A_QUOTE", {
        detail: (analysis.notQuoteReason ?? "").slice(0, 200),
      });
    }
    if (analysis.items.length === 0) {
      // A quote without any assessed item would turn into an all-"missing" report.
      logFailure("BAD_RESPONSE", provider, null);
      return errorResponse("BAD_RESPONSE");
    }

    // 6. Report
    const producer = await producerPromise;
    const report = buildReport(analysis, {
      market: market as Market,
      locale: locale as Locale,
      source: provider,
      model,
      fileName,
      producer,
    });
    return Response.json(report, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    logFailure("UNKNOWN", provider ?? null, error);
    return errorResponse("UNKNOWN");
  }
}
