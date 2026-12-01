import { describe, expect, it } from "vitest";
import { getChecklist } from "./checklist";
import { buildReport, type BuildReportOptions } from "./report";
import type { AiAnalysis, AiItemAssessment } from "./types";

const opts: BuildReportOptions = {
  market: "DE",
  locale: "de",
  source: "claude",
  model: "test-model",
  fileName: "a.pdf",
  producer: null,
  now: "2026-12-01T00:00:00.000Z",
};

const item = (
  id: string,
  status: AiItemAssessment["status"] = "ok",
  extra: Partial<AiItemAssessment> = {},
): AiItemAssessment => ({
  id,
  status,
  evidence: "quote",
  finding: `finding ${id}`,
  suggestion: status === "ok" ? null : "do better",
  ...extra,
});

const analysis = (
  items: AiItemAssessment[],
  extra: Partial<AiAnalysis> = {},
): AiAnalysis => ({
  isQuote: true,
  notQuoteReason: null,
  trade: "Maler",
  customerType: "private",
  summary: "sum",
  items,
  rewrite: null,
  ...extra,
});

const deIds = getChecklist("DE").map((i) => i.id);

describe("buildReport", () => {
  it("returns every market item in checklist order and ignores unknown ids", () => {
    const r = buildReport(
      analysis([item("nope"), ...[...deIds].reverse().map((id) => item(id)), item("uk_total_price_vat")]),
      opts,
    );
    expect(r.items.map((i) => i.id)).toEqual(deIds);
    expect(r.items.every((i) => i.status === "ok")).toBe(true);
  });

  it("takes the first duplicate", () => {
    const r = buildReport(
      analysis([item("validity_period", "weak"), item("validity_period", "ok")]),
      opts,
    );
    expect(r.items.find((i) => i.id === "validity_period")?.status).toBe("weak");
  });

  it("adds skipped ids as missing with a localized generic finding", () => {
    const de = buildReport(analysis([]), opts);
    const first = de.items.find((i) => i.id === "validity_period")!;
    expect(first).toMatchObject({
      status: "missing",
      evidence: null,
      suggestion: null,
      finding: "Nicht im Angebot gefunden.",
      earned: 0,
      max: 4,
    });
    const en = buildReport(analysis([]), { ...opts, locale: "en" });
    expect(en.items.find((i) => i.id === "validity_period")?.finding).toBe(
      "Not found in the quote.",
    );
  });

  it("forces na for business customers and clears the suggestion", () => {
    const r = buildReport(
      analysis([item("gross_price_consumer_de", "missing")], { customerType: "business" }),
      opts,
    );
    const g = r.items.find((i) => i.id === "gross_price_consumer_de")!;
    expect(g).toMatchObject({ status: "na", suggestion: null, evidence: null, earned: 0, max: 0 });
    expect(r.items.find((i) => i.id === "withdrawal_info")?.status).toBe("na");
    // na items do not drag the score down
    const full = buildReport(
      analysis(deIds.map((id) => item(id)), { customerType: "business" }),
      opts,
    );
    expect(full.score.total).toBe(100);
  });

  it("treats an AI na on an always-applicable item as missing", () => {
    const r = buildReport(
      analysis(deIds.map((id) => item(id, "na", { suggestion: "x" }))),
      opts,
    );
    const scope = r.items.find((i) => i.id === "scope_description")!;
    expect(scope).toMatchObject({
      status: "missing",
      evidence: null,
      suggestion: null,
      finding: "Nicht im Angebot gefunden.",
      max: 5,
    });
    // items that can be na keep the AI answer
    expect(r.items.find((i) => i.id === "gross_price_consumer_de")?.status).toBe("na");
    expect(r.score.total).toBeLessThan(10);
  });

  it("forces na for private-only items when the customer is unknown, with an unknown-specific finding", () => {
    const r = buildReport(
      analysis([item("gross_price_consumer_de", "missing")], { customerType: "unknown" }),
      opts,
    );
    const g = r.items.find((i) => i.id === "gross_price_consumer_de")!;
    expect(g).toMatchObject({ status: "na", suggestion: null, evidence: null, max: 0 });
    expect(g.finding).toBe("Gilt nur, falls dein Kunde privat ist – aus dem Angebot nicht erkennbar.");
    const en = buildReport(analysis([], { customerType: "unknown" }), { ...opts, locale: "en" });
    expect(en.items.find((i) => i.id === "withdrawal_info")?.finding).toMatch(/private individual/);
    // items for both customer types stay applicable
    expect(r.items.find((i) => i.id === "scope_description")?.status).toBe("missing");
  });

  it("keeps the AI's own finding when it already answered na for an unknown customer", () => {
    const r = buildReport(
      analysis([item("gross_price_consumer_de", "na", { finding: "Kundentyp unklar, Hinweis X" })], {
        customerType: "unknown",
      }),
      opts,
    );
    expect(r.items.find((i) => i.id === "gross_price_consumer_de")).toMatchObject({
      status: "na",
      finding: "Kundentyp unklar, Hinweis X",
    });
  });

  it("keeps the generic text when a known customer type forces na", () => {
    const r = buildReport(
      analysis([item("gross_price_consumer_de", "missing")], { customerType: "business" }),
      opts,
    );
    expect(r.items.find((i) => i.id === "gross_price_consumer_de")?.finding).toBe(
      "Trifft auf dieses Angebot nicht zu.",
    );
  });

  it("resolves localized texts", () => {
    const de = buildReport(analysis([]), opts);
    const en = buildReport(analysis([]), { ...opts, locale: "en" });
    expect(de.items[0].title).toBe("Absender vollständig angegeben");
    expect(en.items[0].title).toBe("Complete sender details");
    expect(en.locale).toBe("en");
    expect(en.items[0].whyItMatters).toMatch(/register court/);
  });

  it("copies metadata and computes the score", () => {
    const r = buildReport(
      analysis(deIds.map((id) => item(id, "weak")), {
        rewrite: { original: "a", improved: "b", explanation: "c" },
      }),
      opts,
    );
    expect(r).toMatchObject({
      version: 1,
      source: "claude",
      model: "test-model",
      market: "DE",
      fileName: "a.pdf",
      trade: "Maler",
      customerType: "private",
      summary: "sum",
      createdAt: "2026-12-01T00:00:00.000Z",
    });
    expect(r.rewrite?.improved).toBe("b");
    expect(r.score.total).toBe(50);
    expect(r.score.categories).toHaveLength(5);
  });

  it("uses the UK checklist for market UK", () => {
    const r = buildReport(analysis([]), { ...opts, market: "UK" });
    expect(r.items).toHaveLength(23);
    expect(r.items.some((i) => i.id === "sender_identity_de")).toBe(false);
  });

  it("defaults createdAt to now", () => {
    const r = buildReport(analysis([]), { ...opts, now: undefined });
    expect(Number.isNaN(Date.parse(r.createdAt))).toBe(false);
  });
});
