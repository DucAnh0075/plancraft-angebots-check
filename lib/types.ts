/**
 * Shared contracts for the Angebots-Check prototype.
 *
 * Every module builds against these types. Changing a type here is a
 * contract change: it needs the orchestrator's approval and must be noted
 * in the pull request description.
 */

/** UI language and language of all AI-generated texts. */
export type Locale = "de" | "en";

/** Legal market the checklist is evaluated against. */
export type Market = "DE" | "UK";

export type ProviderId = "claude" | "gemini";

/** Where a report came from. `demo` = stored result, no AI call. */
export type ReportSource = ProviderId | "demo";

/**
 * text/plain = quote text pasted by the user (the low-friction, privacy-
 * friendly alternative to uploading a document with customer data).
 */
export type SupportedMimeType =
  | "application/pdf"
  | "image/jpeg"
  | "image/png"
  | "text/plain";

/** The five report categories, in display order (see CATEGORY_ORDER). */
export type CategoryId =
  | "completeness" // Vollständigkeit
  | "clarity" // Klarheit der Leistung
  | "pricing" // Preis und Zahlungsbedingungen
  | "protection" // Absicherung des Betriebs
  | "impression"; // Wirkung beim Kunden

/**
 * Result of one checklist item.
 * - ok:      fulfilled
 * - weak:    present but unclear, incomplete or risky
 * - missing: not in the document
 * - na:      does not apply to this quote (e.g. business-only item on a
 *            private-customer quote). Excluded from the score.
 */
export type ItemStatus = "ok" | "weak" | "missing" | "na";

export type LegalBasis = "LAW-QUOTE" | "LAW-RELATED" | "BEST-PRACTICE";

export type CustomerType = "private" | "business" | "unknown";

export type Localized = Record<Locale, string>;

// ---------------------------------------------------------------------------
// Checklist (static data, owned by lib/checklist.ts)
// ---------------------------------------------------------------------------

export interface ChecklistItem {
  /** Stable snake_case id, e.g. "validity_period". Never rename. */
  id: string;
  category: CategoryId;
  markets: Market[];
  /** 1 (nice to have) … 5 (costs jobs or money if missing). */
  weight: 1 | 2 | 3 | 4 | 5;
  appliesTo: "private" | "business" | "both";
  basis: LegalBasis;
  title: Localized;
  /** English instruction to the AI: what counts as ok / weak / missing. */
  lookFor: string;
  /** One sentence, addressed to the tradesperson ("du" / "you"). */
  whyItMatters: Localized;
  /** A sentence the tradesperson could paste into the quote. */
  fixExample: Localized;
  sources: string[];
}

// ---------------------------------------------------------------------------
// Raw AI output (validated with lib/schema.ts, never trusted unvalidated)
// ---------------------------------------------------------------------------

export interface AiItemAssessment {
  /** Must be one of the checklist ids sent in the prompt. */
  id: string;
  status: ItemStatus;
  /** Verbatim quote from the document, or null if nothing to quote. */
  evidence: string | null;
  /** One sentence: what the AI found, in the requested locale. */
  finding: string;
  /** Concrete improvement in the requested locale, null if status is ok/na. */
  suggestion: string | null;
}

export interface AiRewrite {
  /** Verbatim weakest passage / line item from the document. */
  original: string;
  /** Improved version, ready to paste. */
  improved: string;
  /** One sentence why the improved version wins more jobs. */
  explanation: string;
}

export interface AiAnalysis {
  /** False if the upload is not a quote/offer/estimate at all. */
  isQuote: boolean;
  /** Short reason when isQuote is false, otherwise null. */
  notQuoteReason: string | null;
  /** Detected trade, e.g. "Maler", "Roofer". Null if unclear. */
  trade: string | null;
  customerType: CustomerType;
  /**
   * Strings from the document that identify the customer (name forms,
   * street, phone, email), as listed by the AI. Required in the AI output
   * schema; the server replaces them in every text with REDACTION_TOKEN and
   * drops this field before building the report (lib/redact.ts).
   */
  customerData?: string[];
  /** Two- or three-sentence overall assessment in the requested locale. */
  summary: string;
  items: AiItemAssessment[];
  rewrite: AiRewrite | null;
}

// ---------------------------------------------------------------------------
// PDF metadata (owned by lib/pdfMeta.ts)
// ---------------------------------------------------------------------------

export type ProducerTool =
  | "word"
  | "excel"
  | "libreoffice"
  | "pages"
  | "google-docs"
  | "trade-software"
  | "scanner"
  | "unknown";

export interface ProducerInfo {
  /** Raw /Creator value from the PDF info dictionary. */
  creator: string | null;
  /** Raw /Producer value from the PDF info dictionary. */
  producer: string | null;
  tool: ProducerTool;
  /** Human-readable product name, e.g. "Microsoft Word". Null if unknown. */
  label: string | null;
}

// ---------------------------------------------------------------------------
// Final report (built by lib/report.ts, rendered by components/*)
// The report is self-contained: the UI never needs the checklist to render it.
// ---------------------------------------------------------------------------

export interface ReportItem {
  id: string;
  category: CategoryId;
  weight: ChecklistItem["weight"];
  basis: LegalBasis;
  /** Already resolved to the report locale. */
  title: string;
  whyItMatters: string;
  fixExample: string;
  status: ItemStatus;
  evidence: string | null;
  finding: string;
  suggestion: string | null;
  /** Points earned (see SCORING in lib/constants.ts). */
  earned: number;
  /** Points possible. 0 when status is "na". */
  max: number;
}

export interface CategoryScore {
  id: CategoryId;
  earned: number;
  max: number;
  /** 0–100, rounded. 100 when max is 0. */
  percent: number;
}

export type Grade = "good" | "fair" | "poor";

export interface ScoreResult {
  /** 0–100, rounded. */
  total: number;
  grade: Grade;
  /** Always all five categories, in CATEGORY_ORDER. */
  categories: CategoryScore[];
  /** Up to three item ids with the most lost points (see lib/score.ts). */
  topIssueIds: string[];
}

export interface QuoteReport {
  version: 1;
  source: ReportSource;
  /** Model id used, null for demo. */
  model: string | null;
  market: Market;
  locale: Locale;
  fileName: string | null;
  producer: ProducerInfo | null;
  trade: string | null;
  customerType: CustomerType;
  summary: string;
  items: ReportItem[];
  rewrite: AiRewrite | null;
  score: ScoreResult;
  /** ISO timestamp. */
  createdAt: string;
}

// ---------------------------------------------------------------------------
// HTTP API
// ---------------------------------------------------------------------------

/**
 * POST /api/analyze
 *   Body: multipart/form-data, exactly one of:
 *     file      File (PDF/JPEG/PNG, max MAX_UPLOAD_BYTES)
 *     text      string (pasted quote text, MIN_TEXT_CHARS..MAX_TEXT_CHARS)
 *   and:
 *     locale    Locale
 *     market    Market
 *     provider  ProviderId
 *   Header: API_KEY_HEADER (optional when the server has its own key)
 *   200: QuoteReport
 *   4xx/5xx: ApiErrorBody
 *
 * GET /api/config
 *   200: AppConfig
 */
export type ApiErrorCode =
  // request problems
  | "NO_FILE"
  | "TEXT_TOO_SHORT"
  | "TEXT_TOO_LONG"
  | "UNSUPPORTED_TYPE"
  | "FILE_TOO_LARGE"
  | "BAD_REQUEST"
  | "NO_KEY"
  | "NOT_A_QUOTE"
  | "TOO_MANY_REQUESTS"
  // provider problems (see lib/providers/types.ts)
  | ProviderErrorCode;

export type ProviderErrorCode =
  | "INVALID_KEY"
  | "NO_CREDIT"
  /** Gemini free tier quota used up (per minute or per day). */
  | "FREE_TIER_LIMIT"
  | "RATE_LIMITED"
  | "OVERLOADED"
  | "BLOCKED"
  | "TIMEOUT"
  | "BAD_RESPONSE"
  | "UNKNOWN";

export interface ApiErrorBody {
  error: {
    code: ApiErrorCode;
    /** Optional detail for NOT_A_QUOTE (the AI's reason). Never contains keys. */
    detail?: string;
  };
}

export interface AppConfig {
  /** Providers for which the server has its own key (no key dialog needed). */
  serverProviders: ProviderId[];
  /** Default model per provider, for display only. */
  models: Record<ProviderId, string>;
}
