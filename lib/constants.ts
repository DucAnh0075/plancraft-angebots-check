import type { CategoryId, ItemStatus, Locale, SupportedMimeType } from "./types";

/**
 * Vercel functions reject request bodies above 4.5 MB. Keep a margin for
 * multipart overhead. Images above this size are downscaled in the browser
 * before upload (see components/UploadZone.tsx).
 */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export const SUPPORTED_MIME_TYPES: SupportedMimeType[] = [
  "application/pdf",
  "image/jpeg",
  "image/png",
];

/** Request header that carries a user-supplied API key. Never log it. */
export const API_KEY_HEADER = "x-provider-key";

/** sessionStorage keys used by the browser (per tab, cleared on close). */
export const STORAGE_KEYS = {
  apiKey: (provider: string) => `angebots-check:key:${provider}`,
  provider: "angebots-check:provider",
  locale: "angebots-check:locale",
} as const;

export const CATEGORY_ORDER: CategoryId[] = [
  "completeness",
  "clarity",
  "pricing",
  "protection",
  "impression",
];

/**
 * Scoring rule (implemented in lib/score.ts):
 *   item.max    = weight, or 0 when status is "na"
 *   item.earned = weight * STATUS_FACTOR[status]
 *   total       = round(100 * Σearned / Σmax), 100 when Σmax is 0
 *   grade       = total >= GRADE.good ? "good" : total >= GRADE.fair ? "fair" : "poor"
 *   topIssueIds = items with status weak|missing, sorted by lost points
 *                 (max - earned) desc, then weight desc, then checklist order;
 *                 first 3
 */
export const STATUS_FACTOR: Record<ItemStatus, number> = {
  ok: 1,
  weak: 0.5,
  missing: 0,
  na: 0,
};

export const GRADE = { good: 80, fair: 55 } as const;

/** Target of every "try plancraft" call to action. */
export function registerUrl(
  locale: Locale,
  placement: "navbar" | "result-panel" | "cta-band",
): string {
  const path = locale === "de" ? "/de-de/register" : "/en-gb/register";
  const params = new URLSearchParams({
    tool: "quote-check",
    tool_placement: placement,
  });
  return `https://plancraft.com${path}?${params.toString()}`;
}
