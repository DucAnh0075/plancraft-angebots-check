import type { ChecklistItem, ItemStatus, ScoreResult } from "./types";

/**
 * OWNER: B3 (domain logic). Implements the rule documented at SCORING in
 * lib/constants.ts. Pure function, no I/O, fully unit-tested.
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
  void weight;
  void status;
  throw new Error("not implemented");
}

export function computeScore(items: ScoredInput[]): ScoreResult {
  void items;
  throw new Error("not implemented");
}
