import { describe, expect, it } from "vitest";
import { buildRedactionPattern, redactAnalysis, redactText } from "./redact";
import type { AiAnalysis } from "./types";

const DE = "[Kunde]";

function analysis(overrides: Partial<AiAnalysis> = {}): AiAnalysis {
  return {
    isQuote: true,
    notQuoteReason: null,
    trade: "Elektro",
    customerType: "private",
    customerData: [],
    summary: "Summary",
    items: [
      { id: "customer_object_site", status: "weak", evidence: "e", finding: "f", suggestion: "s" },
    ],
    rewrite: null,
    ...overrides,
  };
}

function redact(text: string, entries: string[], token = DE): string {
  const pattern = buildRedactionPattern(entries, token);
  return pattern ? redactText(text, pattern, token) : text;
}

describe("redactText", () => {
  it("replaces an address block quoted across lines and merges the tokens", () => {
    // Seen live with Claude on a photo of a quote.
    expect(
      redact("Familie Becker\nLindenstraße 5\n50667 Köln", ["Familie Becker", "Lindenstraße 5"]),
    ).toBe("[Kunde]\n50667 Köln");
  });

  it("matches across line breaks and commas between words", () => {
    expect(redact("Lindenstraße 5\n50667 Köln", ["Lindenstraße 5, 50667 Köln"])).toBe("[Kunde]");
    expect(redact("Lindenstraße 5,50667 Köln", ["Lindenstraße 5 50667 Köln"])).toBe("[Kunde]");
  });

  it("is case-insensitive", () => {
    expect(redact("FRAU ERIKA BEISPIEL", ["Frau Erika Beispiel"])).toBe("[Kunde]");
  });

  it("matches whole words only", () => {
    expect(redact("Becker und Beckerweg", ["Becker"])).toBe("[Kunde] und Beckerweg");
  });

  it("prefers the longest entry", () => {
    expect(redact("Frau Erika Beispiel", ["Beispiel", "Frau Erika Beispiel"])).toBe("[Kunde]");
  });

  it("ignores short entries and the token itself", () => {
    expect(buildRedactionPattern(["Ab", "  ", DE], DE)).toBeNull();
    expect(redact("Ab sofort", ["Ab"])).toBe("Ab sofort");
  });

  it("escapes regex characters in entries", () => {
    expect(redact("Tel. (0221) 123-456 oder +49 221", ["(0221) 123-456"])).toBe(
      "Tel. [Kunde] oder +49 221",
    );
    expect(redact("a.b@c.de, abxb@c.de", ["a.b@c.de"])).toBe("[Kunde], abxb@c.de");
  });

  it("merges tokens the AI already wrote next to a replaced one", () => {
    expect(redact("[Kunde], Lindenstraße 5, 50667 Köln", ["Lindenstraße 5"])).toBe(
      "[Kunde], 50667 Köln",
    );
  });

  it("works with the English token", () => {
    expect(redact("Mrs Sarah Collins, 14 Elm Road", ["Mrs Sarah Collins", "14 Elm Road"], "[Customer]")).toBe(
      "[Customer]",
    );
  });
});

describe("redactAnalysis", () => {
  it("removes listed customer data from every text and drops the list", () => {
    const result = redactAnalysis(
      analysis({
        customerData: ["Familie Becker", "Lindenstraße 5"],
        notQuoteReason: "Brief an Familie Becker",
        summary: "Angebot für Familie Becker.",
        items: [
          {
            id: "customer_object_site",
            status: "weak",
            evidence: "Familie Becker\nLindenstraße 5",
            finding: "Familie Becker ist genannt.",
            suggestion: "Betreff: Einfamilienhaus [Kunde], Lindenstraße 5, 50667 Köln",
          },
          { id: "validity_period", status: "missing", evidence: null, finding: "Fehlt.", suggestion: null },
        ],
        rewrite: {
          original: "Lindenstraße 5",
          improved: "Sehr geehrte Familie Becker",
          explanation: "Familie Becker",
        },
      }),
      "de",
    );

    expect(result).not.toHaveProperty("customerData");
    expect(result.notQuoteReason).toBe("Brief an [Kunde]");
    expect(result.summary).toBe("Angebot für [Kunde].");
    expect(result.items[0]).toEqual({
      id: "customer_object_site",
      status: "weak",
      evidence: "[Kunde]",
      finding: "[Kunde] ist genannt.",
      suggestion: "Betreff: Einfamilienhaus [Kunde], 50667 Köln",
    });
    expect(result.items[1]).toEqual({
      id: "validity_period",
      status: "missing",
      evidence: null,
      finding: "Fehlt.",
      suggestion: null,
    });
    expect(result.rewrite).toEqual({
      original: "[Kunde]",
      improved: "Sehr geehrte [Kunde]",
      explanation: "[Kunde]",
    });
    expect(JSON.stringify(result)).not.toMatch(/Becker|Lindenstra/);
  });

  it("returns the texts unchanged when nothing is listed", () => {
    const input = analysis({ customerData: [] });
    const result = redactAnalysis(input, "de");
    expect(result).not.toHaveProperty("customerData");
    expect(result).toEqual({ ...input, customerData: undefined });
    expect(redactAnalysis(analysis({ customerData: undefined }), "de")).not.toHaveProperty("customerData");
  });

  it("uses the token of the locale", () => {
    const result = redactAnalysis(analysis({ customerData: ["Sarah Collins"], summary: "For Sarah Collins." }), "en");
    expect(result.summary).toBe("For [Customer].");
  });
});
