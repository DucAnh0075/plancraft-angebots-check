import { registerUrl } from "@/lib/constants";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { btnPrimary } from "./ui";

export function ResultCta({ t, locale }: { t: Dictionary; locale: Locale }) {
  return (
    <section
      className="print-avoid-break relative overflow-hidden rounded-card border border-brand/30 bg-gradient-to-br from-brand/[0.12] via-surface to-surface p-6 sm:p-9 print:hidden"
      aria-labelledby="result-cta-title"
    >
      <h3 id="result-cta-title" className="max-w-xl text-[1.75rem] sm:text-3xl">
        {t.report.ctaTitle}
      </h3>
      <p className="mt-3 max-w-xl text-lg text-muted">{t.report.ctaText}</p>
      <a
        href={registerUrl(locale, "result-panel")}
        target="_blank"
        rel="noopener noreferrer"
        className={`${btnPrimary} mt-7`}
      >
        {t.report.ctaButton}
      </a>
      <p className="mt-3 text-sm text-muted">{t.report.ctaSubline}</p>
    </section>
  );
}
