import { describe, expect, it } from "vitest";
import { CATEGORY_ORDER } from "./constants";
import { computeScore, itemPoints, type ScoredInput } from "./score";

const mk = (
  id: string,
  weight: ScoredInput["weight"],
  status: ScoredInput["status"],
  category: ScoredInput["category"] = "pricing",
): ScoredInput => ({ id, weight, status, category });

describe("itemPoints", () => {
  it("scores ok, weak, missing and na", () => {
    expect(itemPoints(4, "ok")).toEqual({ earned: 4, max: 4 });
    expect(itemPoints(4, "weak")).toEqual({ earned: 2, max: 4 });
    expect(itemPoints(4, "missing")).toEqual({ earned: 0, max: 4 });
    expect(itemPoints(4, "na")).toEqual({ earned: 0, max: 0 });
  });
});

describe("computeScore", () => {
  it("all ok = 100, good", () => {
    const s = computeScore([mk("a", 5, "ok"), mk("b", 2, "ok")]);
    expect(s.total).toBe(100);
    expect(s.grade).toBe("good");
    expect(s.topIssueIds).toEqual([]);
  });

  it("all missing = 0, poor", () => {
    const s = computeScore([mk("a", 5, "missing"), mk("b", 2, "missing")]);
    expect(s.total).toBe(0);
    expect(s.grade).toBe("poor");
  });

  it("weak counts half", () => {
    expect(computeScore([mk("a", 4, "weak")]).total).toBe(50);
  });

  it("excludes na from the denominator", () => {
    expect(computeScore([mk("a", 5, "na"), mk("b", 3, "ok")]).total).toBe(100);
    expect(computeScore([mk("a", 5, "na"), mk("b", 3, "missing")]).total).toBe(0);
  });

  it("empty input and all-na input = 100", () => {
    expect(computeScore([]).total).toBe(100);
    expect(computeScore([mk("a", 3, "na")]).total).toBe(100);
  });

  it("rounds the total", () => {
    // 1 of 3 = 33.33 -> 33 ; 2 of 3 = 66.67 -> 67
    expect(computeScore([mk("a", 1, "ok"), mk("b", 2, "missing")]).total).toBe(33);
    expect(computeScore([mk("a", 2, "ok"), mk("b", 1, "missing")]).total).toBe(67);
  });

  it("applies grade boundaries at 80 and 55", () => {
    // 80/100: weights 4 ok + 1 missing
    expect(computeScore([mk("a", 4, "ok"), mk("b", 1, "missing")])).toMatchObject({ total: 80, grade: "good" });
    // 79: build 79 via weights 79 is impossible (max 5), use ratios: 11/14 = 78.6 -> 79
    expect(
      computeScore([mk("a", 5, "ok"), mk("b", 5, "ok"), mk("c", 1, "ok"), mk("d", 3, "missing")]),
    ).toMatchObject({ total: 79, grade: "fair" });
    // 55: 11/20
    expect(
      computeScore([mk("a", 5, "ok"), mk("b", 5, "ok"), mk("c", 1, "ok"), mk("d", 5, "missing"), mk("e", 4, "missing")]),
    ).toMatchObject({ total: 55, grade: "fair" });
    // 54: 7/13 = 53.8 -> 54
    expect(
      computeScore([mk("a", 5, "ok"), mk("b", 2, "ok"), mk("c", 5, "missing"), mk("d", 1, "missing")]),
    ).toMatchObject({ total: 54, grade: "poor" });
  });

  it("always returns all five categories in order", () => {
    const s = computeScore([mk("a", 3, "ok", "clarity")]);
    expect(s.categories.map((c) => c.id)).toEqual(CATEGORY_ORDER);
    const clarity = s.categories.find((c) => c.id === "clarity");
    expect(clarity).toMatchObject({ earned: 3, max: 3, percent: 100 });
    const empty = s.categories.find((c) => c.id === "impression");
    expect(empty).toMatchObject({ earned: 0, max: 0, percent: 100 });
    expect(computeScore([]).categories).toHaveLength(5);
  });

  it("computes category percent rounded", () => {
    const s = computeScore([mk("a", 1, "ok", "clarity"), mk("b", 2, "missing", "clarity")]);
    expect(s.categories.find((c) => c.id === "clarity")?.percent).toBe(33);
  });

  it("orders topIssueIds by lost points, then weight, then input order, max 3", () => {
    const s = computeScore([
      mk("weak5", 5, "weak"), // lost 2.5
      mk("miss2", 2, "missing"), // lost 2
      mk("miss3", 3, "missing"), // lost 3
      mk("weak4", 4, "weak"), // lost 2
      mk("miss2b", 2, "missing"), // lost 2
      mk("fine", 5, "ok"),
      mk("na", 5, "na"),
    ]);
    // lost: miss3 3, weak5 2.5, then ties at 2: weak4 (weight 4) beats miss2, miss2b
    expect(s.topIssueIds).toEqual(["miss3", "weak5", "weak4"]);
    const tie = computeScore([mk("x", 2, "missing"), mk("y", 2, "missing"), mk("z", 2, "missing"), mk("w", 2, "missing")]);
    expect(tie.topIssueIds).toEqual(["x", "y", "z"]);
  });
});
