import { canBeNa, getChecklist, isNotApplicable } from "./checklist";
import { computeScore, itemPoints } from "./score";
import type {
  AiAnalysis,
  AiItemAssessment,
  ItemStatus,
  Locale,
  Market,
  ProducerInfo,
  QuoteReport,
  ReportItem,
  ReportSource,
} from "./types";

/**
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

const NOT_FOUND: Record<Locale, string> = {
  de: "Nicht im Angebot gefunden.",
  en: "Not found in the quote.",
};
const NOT_APPLICABLE_UNKNOWN: Record<Locale, string> = {
  de: "Gilt nur, falls dein Kunde privat ist – aus dem Angebot nicht erkennbar.",
  en: "Only applies if your customer is a private individual – not clear from the quote.",
};
const NOT_APPLICABLE: Record<Locale, string> = {
  de: "Trifft auf dieses Angebot nicht zu.",
  en: "Does not apply to this quote.",
};

export function buildReport(
  analysis: AiAnalysis,
  options: BuildReportOptions,
): QuoteReport {
  const { market, locale } = options;
  const byId = new Map<string, AiItemAssessment>();
  for (const a of analysis.items) {
    if (!byId.has(a.id)) byId.set(a.id, a);
  }

  const items: ReportItem[] = getChecklist(market).map((def) => {
    const ai = byId.get(def.id);
    let status: ItemStatus = ai ? ai.status : "missing";
    let evidence = ai ? ai.evidence : null;
    let finding = ai ? ai.finding : NOT_FOUND[locale];
    let suggestion = ai ? ai.suggestion : null;

    if (status === "na" && !canBeNa(def)) {
      // An item that always applies cannot be na: treat as not found.
      status = "missing";
      evidence = null;
      finding = NOT_FOUND[locale];
      suggestion = null;
    }
    if (isNotApplicable(def, analysis.customerType)) {
      if (status !== "na") {
        finding =
          analysis.customerType === "unknown"
            ? NOT_APPLICABLE_UNKNOWN[locale]
            : NOT_APPLICABLE[locale];
        evidence = null;
      }
      status = "na";
    }
    if (status === "na") suggestion = null;

    const { earned, max } = itemPoints(def.weight, status);
    return {
      id: def.id,
      category: def.category,
      weight: def.weight,
      basis: def.basis,
      title: def.title[locale],
      whyItMatters: def.whyItMatters[locale],
      fixExample: def.fixExample[locale],
      status,
      evidence,
      finding,
      suggestion,
      earned,
      max,
    };
  });

  return {
    version: 1,
    source: options.source,
    model: options.model,
    market,
    locale,
    fileName: options.fileName,
    producer: options.producer,
    trade: analysis.trade,
    customerType: analysis.customerType,
    summary: analysis.summary,
    items,
    rewrite: analysis.rewrite,
    score: computeScore(items),
    createdAt: options.now ?? new Date().toISOString(),
  };
}
