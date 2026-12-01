"use client";

import { useEffect, useRef } from "react";
import { CATEGORY_ORDER, registerUrl } from "@/lib/constants";
import { fmt, type Dictionary } from "@/lib/i18n";
import type { Locale, QuoteReport } from "@/lib/types";
import { FindingCard } from "./FindingCard";
import { LEVEL_TEXT, levelOf } from "./level";
import { Badge, LanguageSwitch } from "./Navbar";
import { ReportSidebar } from "./ReportSidebar";
import { ResultCta } from "./ResultCta";
import { RewriteCard } from "./RewriteCard";
import { btnPrimarySm, btnSecondary, cardClass, IconPrint } from "./ui";

interface Props {
  t: Dictionary;
  locale: Locale;
  report: QuoteReport;
  name: string;
  onLocaleChange: (l: Locale) => void;
  onStartOver: () => void;
}

function Reveal({ children, className = "" }: { i?: number; children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

function Chip({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-pill border border-border px-3 py-1 text-sm">
      <span className="text-muted">{label}</span>
      <span className="font-medium">{value}</span>
    </span>
  );
}

export function Report({ t, locale, report, name, onLocaleChange, onStartOver }: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  const byId = new Map(report.items.map((i) => [i.id, i]));
  const top = report.score.topIssueIds.map((id) => byId.get(id)).filter((x) => x !== undefined);
  const producer = report.producer;
  const toolLabel = producer?.label ?? null;

  return (
    <div className="bg-bg lg:flex">
      <ReportSidebar t={t} report={report} name={name} />

      <main className="min-w-0 flex-1 px-5 pb-16 pt-6 sm:px-8 lg:px-12 lg:pt-8 print:px-0">
        <div className="mx-auto max-w-[56rem]">
          <div className="mb-8 flex flex-wrap items-center justify-end gap-3 print:hidden">
            <Badge>{t.nav.prototypeBadge}</Badge>
            <LanguageSwitch t={t} locale={locale} onLocaleChange={onLocaleChange} />
            <a
              href={registerUrl(locale, "navbar")}
              target="_blank"
              rel="noopener noreferrer"
              className={btnPrimarySm}
            >
              {t.nav.cta}
            </a>
          </div>

          <Reveal i={0}>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-[length:var(--pc-h2)] outline-none"
            >
              {t.report.title}
            </h1>
            <p className="mt-2 text-sm text-muted">
              {report.source === "demo"
                ? t.report.sourceDemo
                : fmt(t.report.sourceAi, { model: report.model ?? report.source })}
            </p>
          </Reveal>

          <Reveal i={1} className="mt-8">
            <section className={`${cardClass} p-5 sm:p-8`} aria-labelledby="summary-title">
              <h2 id="summary-title" className="text-2xl">
                {t.report.summaryTitle}
              </h2>
              <p className="mt-3 text-lg">{report.summary}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {report.trade && <Chip label={t.report.tradeLabel} value={report.trade} />}
                <Chip
                  label={t.report.customerTypeLabel}
                  value={t.report.customerTypes[report.customerType]}
                />
              </div>
              {producer && (
                <div className="mt-6 border-t border-border pt-5 text-sm">
                  {toolLabel && (
                    <p className="font-medium">{fmt(t.report.producerLine, { tool: toolLabel })}</p>
                  )}
                  <p className="mt-1 text-muted">{t.report.producerPitch[producer.tool]}</p>
                </div>
              )}
            </section>
          </Reveal>

          {top.length > 0 && (
            <Reveal i={2} className="mt-12">
              <section aria-labelledby="top-title">
                <h2 id="top-title" className="text-2xl sm:text-3xl">
                  {t.report.topIssuesTitle}
                </h2>
                <p className="mt-2 text-muted">{t.report.topIssuesIntro}</p>
                <div className="mt-5 space-y-3">
                  {top.map((item, i) => (
                    <FindingCard
                      key={item.id}
                      t={t}
                      item={item}
                      idPrefix="top-"
                      rank={i + 1}
                      defaultOpen
                    />
                  ))}
                </div>
              </section>
            </Reveal>
          )}

          <Reveal i={3} className="mt-14">
            <h2 className="text-2xl sm:text-3xl">{t.report.categoriesTitle}</h2>
          </Reveal>
          <div className="mt-6 space-y-12">
            {CATEGORY_ORDER.map((id) => {
              const items = report.items.filter((i) => i.category === id);
              const score = report.score.categories.find((c) => c.id === id);
              if (items.length === 0) return null;
              const cat = t.report.categories[id];
              const level = score ? levelOf(score.percent) : null;
              return (
                <section key={id} id={`cat-${id}`} aria-labelledby={`cat-title-${id}`} className="scroll-mt-6">
                  <div className="mb-4 flex items-end justify-between gap-4 border-b border-border pb-3">
                    <div>
                      <h3 id={`cat-title-${id}`} className="text-xl">
                        {cat.name}
                      </h3>
                      <p className="mt-1 text-sm text-muted">{cat.description}</p>
                    </div>
                    {score && level && (
                      <p className="shrink-0 text-right">
                        <span className="font-heading text-2xl font-semibold tabular-nums">{score.percent}%</span>
                        <span className={`block text-xs ${LEVEL_TEXT[level]}`}>{t.report.levels[level]}</span>
                      </p>
                    )}
                  </div>
                  <div className="space-y-2.5">
                    {items.map((item) => (
                      <FindingCard
                        key={item.id}
                        t={t}
                        item={item}
                        idPrefix="item-"
                        defaultOpen={item.status === "weak" || item.status === "missing"}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>

          {report.rewrite && (
            <div className="mt-14">
              <RewriteCard t={t} rewrite={report.rewrite} />
            </div>
          )}

          <div className="mt-14">
            <ResultCta t={t} locale={locale} />
          </div>

          <div className="mt-8 flex flex-wrap gap-3 print:hidden">
            <button type="button" onClick={() => window.print()} className={btnSecondary}>
              <IconPrint width={18} height={18} />
              {t.report.print}
            </button>
            <button type="button" onClick={onStartOver} className={btnSecondary}>
              {t.report.startOver}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
