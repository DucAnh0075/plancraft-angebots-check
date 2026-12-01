import { describe, expect, it } from "vitest";
import { getChecklist } from "./checklist";
import { REDACTION_TOKEN } from "./constants";
import {
  DEMO_FILE_NAME,
  DEMO_PDF_PATH,
  getDemoReport,
  sampleQuoteText,
} from "./demo";

const norm = (s: string) => s.replace(/\s+/g, " ").trim();
const sample = norm(sampleQuoteText());

describe("demo report", () => {
  it.each(["de", "en"] as const)("builds for %s", (locale) => {
    const r = getDemoReport(locale);
    expect(r.source).toBe("demo");
    expect(r.model).toBeNull();
    expect(r.market).toBe("DE");
    expect(r.locale).toBe(locale);
    expect(r.fileName).toBe(DEMO_FILE_NAME);
    expect(DEMO_PDF_PATH).toBe(`/${DEMO_FILE_NAME}`);
    expect(r.producer?.tool).toBe("word");
    expect(r.customerType).toBe("private");
    expect(r.rewrite).not.toBeNull();
    expect(r.summary.length).toBeGreaterThan(40);
    expect(r.createdAt).toBe("2026-12-01T09:00:00.000Z");
    expect(r.score.categories).toHaveLength(5);
  });

  it("covers every DE checklist id", () => {
    const ids = getChecklist("DE").map((i) => i.id);
    for (const locale of ["de", "en"] as const) {
      expect(getDemoReport(locale).items.map((i) => i.id)).toEqual(ids);
    }
  });

  it("has a non-generic finding for every item", () => {
    for (const locale of ["de", "en"] as const) {
      for (const i of getDemoReport(locale).items) {
        expect(i.finding).not.toMatch(/Nicht im Angebot gefunden|Not found in the quote/);
        if (i.status === "weak" || i.status === "missing") {
          expect(i.suggestion).toBeTruthy();
        }
      }
    }
  });

  it("scores in the 35-65 range, identical in both locales", () => {
    const de = getDemoReport("de");
    const en = getDemoReport("en");
    expect(de.score.total).toBeGreaterThanOrEqual(35);
    expect(de.score.total).toBeLessThanOrEqual(65);
    expect(en.score).toEqual(de.score);
    expect(de.score.topIssueIds).toEqual([
      "gross_price_consumer_de",
      "exclusions_assumptions",
      "validity_period",
    ]);
  });

  it("keeps evidence verbatim and free of customer personal data", () => {
    for (const locale of ["de", "en"] as const) {
      for (const i of getDemoReport(locale).items) {
        if (!i.evidence) continue;
        expect(i.evidence).not.toMatch(/Erika|Beispielweg|Frau Beispiel/);
        const token = REDACTION_TOKEN[locale];
        for (const part of i.evidence.split(token)) {
          if (part.trim()) expect(sample).toContain(norm(part));
        }
      }
    }
  });

  it("rewrites a verbatim line item", () => {
    const r = getDemoReport("en");
    expect(sample).toContain(r.rewrite!.original);
  });
});
