import { REDACTION_TOKEN } from "./constants";
import type { AiAnalysis, Locale } from "./types";

/**
 * Server-side safety net for customer privacy.
 *
 * The prompt asks the AI to replace customer data with REDACTION_TOKEN, but
 * models do not always do it (seen live: an address block quoted verbatim as
 * evidence). The AI therefore also lists the customer's data in
 * `customerData`, and this module removes those strings from every text the
 * report shows. The list itself never leaves the server.
 */

/** Shorter entries are ignored to avoid replacing common fragments. */
const MIN_ENTRY_LENGTH = 4;
/** Upper bound on entries, keeps the pattern small. */
const MAX_ENTRIES = 30;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * One case-insensitive pattern for all entries. Words may be separated by
 * any mix of whitespace, line breaks and commas, so "Lindenstraße 5, 50667
 * Köln" also matches an address quoted across two lines. Entries only match
 * as whole words ("Becker" does not touch "Beckerweg").
 */
export function buildRedactionPattern(
  entries: readonly string[],
  token: string,
): RegExp | null {
  const alternatives = [...new Set(entries.map((e) => e.trim()))]
    .filter((e) => e.length >= MIN_ENTRY_LENGTH && e !== token)
    .slice(0, MAX_ENTRIES)
    .map((e) =>
      e
        .split(/[\s,]+/)
        .filter(Boolean)
        .map(escapeRegExp)
        .join("[\\s,]+"),
    )
    .filter(Boolean)
    // Longest first, so a full address wins over a part of it.
    .sort((a, b) => b.length - a.length);
  if (alternatives.length === 0) return null;
  return new RegExp(
    `(?<![\\p{L}\\p{N}])(?:${alternatives.join("|")})(?![\\p{L}\\p{N}])`,
    "giu",
  );
}

/**
 * Replaces every match with the token, then merges tokens that only have
 * separators between them ("[Kunde]\n[Kunde]" becomes "[Kunde]").
 */
export function redactText(text: string, pattern: RegExp, token: string): string {
  const t = escapeRegExp(token);
  return text
    .replace(pattern, token)
    .replace(new RegExp(`${t}(?:[\\s,;]*${t})+`, "g"), token);
}

/**
 * Returns the analysis with customer data removed from all texts and without
 * the `customerData` field.
 */
export function redactAnalysis(analysis: AiAnalysis, locale: Locale): AiAnalysis {
  const { customerData = [], ...rest } = analysis;
  const token = REDACTION_TOKEN[locale];
  const pattern = buildRedactionPattern(customerData, token);
  if (!pattern) return rest;

  const r = (s: string) => redactText(s, pattern, token);
  const rn = (s: string | null) => (s === null ? null : r(s));

  return {
    ...rest,
    notQuoteReason: rn(rest.notQuoteReason),
    summary: r(rest.summary),
    items: rest.items.map((item) => ({
      ...item,
      evidence: rn(item.evidence),
      finding: r(item.finding),
      suggestion: rn(item.suggestion),
    })),
    rewrite: rest.rewrite && {
      original: r(rest.rewrite.original),
      improved: r(rest.rewrite.improved),
      explanation: r(rest.rewrite.explanation),
    },
  };
}
