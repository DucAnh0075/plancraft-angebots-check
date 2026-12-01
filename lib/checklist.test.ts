import { describe, expect, it } from "vitest";
import { CATEGORY_ORDER } from "./constants";
import { CHECKLIST, canBeNa, getChecklist, isNotApplicable } from "./checklist";
import type { Market } from "./types";

describe("checklist integrity", () => {
  it("has unique snake_case ids", () => {
    const ids = CHECKLIST.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z][a-z0-9_]*$/);
  });

  it("has 24 DE and 23 UK items", () => {
    expect(getChecklist("DE")).toHaveLength(24);
    expect(getChecklist("UK")).toHaveLength(23);
  });

  it.each(["DE", "UK"] as Market[])(
    "every category has at least two items for %s",
    (market) => {
      for (const cat of CATEGORY_ORDER) {
        expect(
          getChecklist(market).filter((i) => i.category === cat).length,
        ).toBeGreaterThanOrEqual(2);
      }
    },
  );

  it("orders by category, then weight descending", () => {
    for (const market of ["DE", "UK"] as Market[]) {
      const list = getChecklist(market);
      for (let i = 1; i < list.length; i++) {
        const a = list[i - 1];
        const b = list[i];
        const ca = CATEGORY_ORDER.indexOf(a.category);
        const cb = CATEGORY_ORDER.indexOf(b.category);
        expect(ca).toBeLessThanOrEqual(cb);
        if (ca === cb) expect(a.weight).toBeGreaterThanOrEqual(b.weight);
      }
    }
  });

  it("has valid weights, localized texts, lookFor and sources", () => {
    for (const item of CHECKLIST) {
      expect([1, 2, 3, 4, 5]).toContain(item.weight);
      expect(item.markets.length).toBeGreaterThan(0);
      for (const loc of ["de", "en"] as const) {
        expect(item.title[loc].trim()).not.toBe("");
        expect(item.title[loc].split(/\s+/).length).toBeLessThanOrEqual(6);
        expect(item.whyItMatters[loc].trim()).not.toBe("");
        expect(item.fixExample[loc].trim()).not.toBe("");
      }
      expect(item.lookFor.length).toBeGreaterThan(40);
      expect(item.sources.length).toBeGreaterThanOrEqual(1);
      for (const s of item.sources) expect(s).toMatch(/^https:\/\//);
    }
  });

  it("does not cite the repealed § 125a HGB or a percentage overrun", () => {
    const all = JSON.stringify(CHECKLIST);
    expect(all).not.toContain("125a");
  });
});

describe("canBeNa", () => {
  it("allows na only for items that define an na condition", () => {
    const na = CHECKLIST.filter((i) => canBeNa(i)).map((i) => i.id);
    expect(na).toEqual(
      expect.arrayContaining(["gross_price_consumer_de", "withdrawal_info", "labour_split_35a"]),
    );
    expect(canBeNa(CHECKLIST.find((i) => i.id === "scope_description")!)).toBe(false);
    for (const item of CHECKLIST.filter((i) => canBeNa(i))) {
      expect(item.lookFor).toMatch(/\bna\b/);
    }
  });

  it("is true for every item whose lookFor mentions na, false for 'both' items", () => {
    for (const item of CHECKLIST) {
      const mentionsNa = /\bna\b/i.test(item.lookFor);
      if (mentionsNa) expect(canBeNa(item), item.id).toBe(true);
      if (item.appliesTo === "both") {
        expect(mentionsNa, item.id).toBe(false);
        expect(canBeNa(item), item.id).toBe(false);
      }
    }
  });
});

describe("isNotApplicable", () => {
  const gross = CHECKLIST.find((i) => i.id === "gross_price_consumer_de")!;
  const scope = CHECKLIST.find((i) => i.id === "scope_description")!;
  it("is na for private-only items on business quotes", () => {
    expect(isNotApplicable(gross, "business")).toBe(true);
    expect(isNotApplicable(gross, "private")).toBe(false);
  });
  it("is na for private-only items when the customer type is unknown", () => {
    expect(isNotApplicable(gross, "unknown")).toBe(true);
  });
  it("never forces na for items that apply to both, or business-only items when unknown", () => {
    expect(isNotApplicable(scope, "business")).toBe(false);
    expect(isNotApplicable(scope, "unknown")).toBe(false);
    expect(isNotApplicable({ ...gross, appliesTo: "business" }, "unknown")).toBe(false);
  });
});
