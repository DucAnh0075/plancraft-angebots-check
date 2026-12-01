import { CATEGORY_ORDER, GRADE, STATUS_FACTOR } from "./constants";
import type {
  CategoryScore,
  ChecklistItem,
  Grade,
  ItemStatus,
  ScoreResult,
} from "./types";

/**
 * Implements the rule documented at STATUS_FACTOR in lib/constants.ts.
 * Pure function, no I/O.
 */
export interface ScoredInput {
  id: string;
  category: ChecklistItem["category"];
  weight: ChecklistItem["weight"];
  status: ItemStatus;
}

export function itemPoints(
  weight: number,
  status: ItemStatus,
): { earned: number; max: number } {
  if (status === "na") return { earned: 0, max: 0 };
  return { earned: weight * STATUS_FACTOR[status], max: weight };
}

function percent(earned: number, max: number): number {
  return max === 0 ? 100 : Math.round((100 * earned) / max);
}

export function gradeFor(total: number): Grade {
  return total >= GRADE.good ? "good" : total >= GRADE.fair ? "fair" : "poor";
}

export function computeScore(items: ScoredInput[]): ScoreResult {
  const sums = new Map<string, { earned: number; max: number }>(
    CATEGORY_ORDER.map((id) => [id, { earned: 0, max: 0 }]),
  );
  let earned = 0;
  let max = 0;
  const issues: { id: string; lost: number; weight: number; index: number }[] =
    [];

  items.forEach((item, index) => {
    const p = itemPoints(item.weight, item.status);
    earned += p.earned;
    max += p.max;
    const cat = sums.get(item.category);
    if (cat) {
      cat.earned += p.earned;
      cat.max += p.max;
    }
    if (item.status === "weak" || item.status === "missing") {
      issues.push({
        id: item.id,
        lost: p.max - p.earned,
        weight: item.weight,
        index,
      });
    }
  });

  const total = percent(earned, max);
  const categories: CategoryScore[] = CATEGORY_ORDER.map((id) => {
    const s = sums.get(id) ?? { earned: 0, max: 0 };
    return { id, earned: s.earned, max: s.max, percent: percent(s.earned, s.max) };
  });
  issues.sort(
    (a, b) => b.lost - a.lost || b.weight - a.weight || a.index - b.index,
  );

  return {
    total,
    grade: gradeFor(total),
    categories,
    topIssueIds: issues.slice(0, 3).map((i) => i.id),
  };
}
