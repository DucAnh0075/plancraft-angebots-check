import type { ChecklistItem, CustomerType, Market } from "./types";

/**
 * OWNER: B3 (domain logic). Fill from research/checklist.md.
 * Contract: ids are stable snake_case, every item belongs to exactly one
 * CategoryId, order here = display order inside a category.
 */
export const CHECKLIST: ChecklistItem[] = [];

/** Items that apply to a market, in checklist order. */
export function getChecklist(market: Market): ChecklistItem[] {
  return CHECKLIST.filter((item) => item.markets.includes(market));
}

/**
 * True when an item cannot apply to the detected customer type
 * (e.g. a business-only item on a private-customer quote).
 * Used by lib/report.ts to force status "na".
 */
export function isNotApplicable(
  item: ChecklistItem,
  customerType: CustomerType,
): boolean {
  if (item.appliesTo === "both" || customerType === "unknown") return false;
  return item.appliesTo !== customerType;
}
