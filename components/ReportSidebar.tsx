"use client";

import Image from "next/image";
import type { Dictionary } from "@/lib/i18n";
import type { QuoteReport } from "@/lib/types";
import { useCountUp } from "./hooks";
import { GRADE_COLOR, GRADE_TEXT, LEVEL_COLOR, LEVEL_TEXT, levelOf } from "./level";
import { ScoreRing } from "./ScoreRing";

interface Props {
  t: Dictionary;
  report: QuoteReport;
  name: string;
}

export function ReportSidebar({ t, report, name }: Props) {
  const { score } = report;
  const shown = useCountUp(score.total, 800, 30);
  const grade = t.report.grade[score.grade];

  return (
    <aside
      className="border-b border-border bg-surface-deep p-6 sm:p-7 lg:sticky lg:top-0 lg:h-dvh lg:w-[300px] lg:shrink-0 lg:self-start lg:overflow-y-auto lg:border-b-0 lg:border-r print:static print:h-auto print:w-full print:border-b print:bg-white"
      aria-label={t.report.scoreLabel}
    >
      <Image
        src="/plancraft-logo.svg"
        alt="plancraft"
        width={128}
        height={35}
        unoptimized
        className="h-8 w-auto print:hidden"
      />
      <div className="mt-7 border-b border-border pb-5 lg:mt-9">
        <p className="eyebrow !text-[11px] !tracking-[0.14em]">{t.scan.reportEyebrow}</p>
        <p className="mt-1.5 break-words text-lg font-semibold" title={name}>
          <span className="line-clamp-2">{name}</span>
        </p>
      </div>

      <div className="mx-auto mt-8 flex max-w-[16rem] flex-col items-center text-center sm:max-w-none lg:max-w-none print:mt-3 print:[zoom:0.6]">
        <ScoreRing
          value={score.total}
          color={GRADE_COLOR[score.grade]}
          size={196}
          stroke={13}
          delay={30}
          label={`${t.report.scoreLabel}: ${score.total} / 100`}
        >
          <div>
            <div className="font-heading text-[4rem] font-bold leading-none tabular-nums">{shown}</div>
            <div className="mt-1 text-sm text-muted">/ 100</div>
          </div>
        </ScoreRing>
        <p className="eyebrow mt-6 !text-[11px] !tracking-[0.14em]">{t.report.scoreLabel}</p>
        <p className={`mt-1.5 font-heading text-lg font-semibold ${GRADE_TEXT[score.grade]}`}>{grade.headline}</p>
        <p className="mt-1.5 max-w-[15rem] text-[13px] text-muted">{grade.text}</p>
      </div>

      <ul className="mt-7 space-y-1 border-t border-border pt-5 print:hidden">
        {score.categories.map((c, i) => {
          const level = levelOf(c.percent);
          const cat = t.report.categories[c.id];
          return (
            <li key={c.id}>
              <a
                href={`#cat-${c.id}`}
                className="-mx-2 flex min-h-12 items-center gap-3 rounded-control px-2 py-1.5 transition-colors duration-200 hover:bg-white/5"
              >
                <ScoreRing
                  value={c.percent}
                  color={LEVEL_COLOR[level]}
                  size={32}
                  stroke={3.5}
                  delay={200 + i * 40}
                  label={`${cat.name}: ${c.percent} / 100`}
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold leading-tight">{cat.name}</span>
                  <span className={`block text-xs ${LEVEL_TEXT[level]}`}>{t.report.levels[level]}</span>
                </span>
                <span className="text-xs tabular-nums text-muted">{c.percent}/100</span>
              </a>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
