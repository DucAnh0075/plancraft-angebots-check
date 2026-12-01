import type { Grade } from "@/lib/types";

export type LevelKey = "top" | "good" | "needsWork" | "critical";

/** Category level: >=90 top, >=75 good, >=50 needs work, else critical. */
export function levelOf(percent: number): LevelKey {
  if (percent >= 90) return "top";
  if (percent >= 75) return "good";
  if (percent >= 50) return "needsWork";
  return "critical";
}

export const LEVEL_COLOR: Record<LevelKey, string> = {
  top: "var(--color-brand)",
  good: "var(--color-brand)",
  needsWork: "var(--color-warning)",
  critical: "var(--color-error)",
};

export const LEVEL_TEXT: Record<LevelKey, string> = {
  top: "text-brand",
  good: "text-brand",
  needsWork: "text-warning",
  critical: "text-error",
};

export const GRADE_COLOR: Record<Grade, string> = {
  good: "var(--color-brand)",
  fair: "var(--color-warning)",
  poor: "var(--color-error)",
};

export const GRADE_TEXT: Record<Grade, string> = {
  good: "text-brand",
  fair: "text-warning",
  poor: "text-error",
};
