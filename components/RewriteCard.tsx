import type { Dictionary } from "@/lib/i18n";
import type { AiRewrite } from "@/lib/types";
import { CopyButton } from "./FindingCard";
import { cardClass } from "./ui";

export function RewriteCard({ t, rewrite }: { t: Dictionary; rewrite: AiRewrite }) {
  return (
    <section className={`${cardClass} print-avoid-break p-5 sm:p-8`} aria-labelledby="rewrite-title">
      <h3 id="rewrite-title" className="text-2xl">
        {t.report.rewriteTitle}
      </h3>
      <p className="mt-2 text-muted">{t.report.rewriteIntro}</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-control border border-error/30 bg-error/[0.06] p-4">
          <p className="eyebrow mb-2 !text-[11px] !text-error">{t.report.before}</p>
          <p className="whitespace-pre-wrap text-fg">{rewrite.original}</p>
        </div>
        <div className="rounded-control border border-brand/30 bg-brand/[0.07] p-4">
          <div className="mb-2 flex items-start justify-between gap-3">
            <p className="eyebrow !text-[11px] !text-brand">{t.report.after}</p>
            <CopyButton text={rewrite.improved} t={t} />
          </div>
          <p className="whitespace-pre-wrap text-fg">{rewrite.improved}</p>
        </div>
      </div>
      <p className="mt-5 text-muted">{rewrite.explanation}</p>
    </section>
  );
}
