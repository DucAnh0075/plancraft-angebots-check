import type { Locale, QuoteReport } from "./types";

/**
 * OWNER: B3 (domain logic).
 * The sample quote (public/beispiel-angebot.pdf, a fictional painting
 * business, market DE) with a stored AiAnalysis per locale, turned into a
 * report with buildReport(..., { source: "demo", model: null }).
 * Must work without any API key or network access.
 */
export const DEMO_PDF_PATH = "/beispiel-angebot.pdf";
export const DEMO_FILE_NAME = "beispiel-angebot.pdf";

export function getDemoReport(locale: Locale): QuoteReport {
  void locale;
  throw new Error("not implemented");
}
