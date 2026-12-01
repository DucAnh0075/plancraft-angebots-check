import type {
  AiAnalysis,
  Locale,
  Market,
  ProducerInfo,
  QuoteReport,
  ReportSource,
} from "./types";

/**
 * OWNER: B3 (domain logic).
 * Turns a validated AiAnalysis into a self-contained QuoteReport:
 *  - keeps only items whose id is in getChecklist(market), in checklist order
 *  - adds an item with status "missing" and a generic finding for every
 *    checklist id the AI skipped (never silently drop an item)
 *  - forces status "na" where isNotApplicable(item, customerType)
 *  - resolves title / whyItMatters / fixExample to `locale`
 *  - computes points and the score with lib/score.ts
 * Pure function, no I/O.
 */
export interface BuildReportOptions {
  market: Market;
  locale: Locale;
  source: ReportSource;
  model: string | null;
  fileName: string | null;
  producer: ProducerInfo | null;
  /** Injectable for tests. Defaults to new Date().toISOString(). */
  now?: string;
}

export function buildReport(
  analysis: AiAnalysis,
  options: BuildReportOptions,
): QuoteReport {
  void analysis;
  void options;
  throw new Error("not implemented");
}
