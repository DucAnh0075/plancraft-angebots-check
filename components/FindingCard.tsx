"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { ItemStatus, ReportItem } from "@/lib/types";
import { IconChevron, IconCheck, IconCopy } from "./ui";

const STATUS_STYLE: Record<ItemStatus, string> = {
  ok: "bg-brand/15 text-brand",
  weak: "bg-warning/15 text-warning",
  missing: "bg-error/15 text-error",
  na: "bg-white/10 text-muted",
};

export function StatusPill({ status, t }: { status: ItemStatus; t: Dictionary }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-pill px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[status]}`}
    >
      {t.report.status[status]}
    </span>
  );
}

export function CopyButton({ text, t }: { text: string; t: Dictionary }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        /* ignore */
      }
      ta.remove();
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-pill border border-border px-3.5 text-sm font-medium text-fg transition-colors duration-200 hover:bg-white/10 print:hidden"
    >
      {copied ? <IconCheck width={16} height={16} className="text-brand" /> : <IconCopy width={16} height={16} />}
      <span aria-live="polite">{copied ? t.report.copied : t.report.copy}</span>
    </button>
  );
}

interface Props {
  t: Dictionary;
  item: ReportItem;
  idPrefix: string;
  defaultOpen: boolean;
  rank?: number;
  /** Print only: skip the card (top issues are already printed once above). */
  printHidden?: boolean;
}

export function FindingCard({ t, item, idPrefix, defaultOpen, rank, printHidden }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const uid = useId();
  const bodyId = `${uid}-body`;
  const showFix = item.status === "weak" || item.status === "missing";
  // Print: ok / n.a. items shrink to one line (title + status).
  const compactPrint = !showFix;

  return (
    <article
      id={`${idPrefix}${item.id}`}
      className={`print-avoid-break rounded-card border bg-surface print:rounded-lg ${
        rank ? "border-error/30" : "border-transparent"
      } ${printHidden ? "print:hidden" : ""}`}
    >
      <h4 className="text-base">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full min-h-14 cursor-pointer items-center gap-3 rounded-card px-4 py-3.5 text-left transition-colors duration-200 hover:bg-white/[0.03] sm:px-6 print:min-h-0 print:px-3 print:py-1"
        >
          {rank && (
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-error/15 font-heading text-sm font-semibold text-error">
              {rank}
            </span>
          )}
          <span className="min-w-0 flex-1 font-heading font-medium">{item.title}</span>
          <span className="hidden shrink-0 rounded-pill border border-border px-2.5 py-0.5 text-xs font-normal text-muted sm:inline-flex">
            {t.report.basis[item.basis]}
          </span>
          <StatusPill status={item.status} t={t} />
          <IconChevron
            className={`shrink-0 text-muted transition-transform duration-200 print:hidden ${open ? "rotate-180" : ""}`}
          />
        </button>
      </h4>
      <div
        id={bodyId}
        hidden={!open}
        className={`finding-body space-y-5 px-4 pb-6 pt-1 sm:px-6 print:space-y-1.5 print:px-3 print:pb-2 ${compactPrint ? "print-compact" : ""}`}
      >
        <span className="inline-flex rounded-pill border border-border px-2.5 py-0.5 text-xs text-muted sm:hidden">
          {t.report.basis[item.basis]}
        </span>
        <div className={rank ? "" : "print:hidden"}>
          <p className="eyebrow mb-2 !text-[11px]">{t.report.evidenceLabel}</p>
          {item.evidence ? (
            <blockquote className="border-l-2 border-white/30 pl-4 text-fg italic">
              {item.evidence}
            </blockquote>
          ) : (
            <p className="text-muted italic">{t.report.noEvidence}</p>
          )}
        </div>
        <p className="text-fg">{item.finding}</p>
        <div className={rank ? "" : "print:hidden"}>
          <p className="eyebrow mb-1.5 !text-[11px]">{t.report.whyLabel}</p>
          <p className="text-muted">{item.whyItMatters}</p>
        </div>
        {showFix && item.suggestion && (
          <div data-print-block="suggestion">
            <p className="eyebrow mb-1.5 !text-[11px]">{t.report.suggestionLabel}</p>
            <p className="text-fg">{item.suggestion}</p>
          </div>
        )}
        {showFix && (
          <div className="rounded-control border border-brand/25 bg-brand/[0.06] p-4 print:p-2">
            <div className="flex items-start justify-between gap-3">
              <p className="eyebrow !text-[11px] !text-brand">{t.report.fixExampleLabel}</p>
              <CopyButton text={item.fixExample} t={t} />
            </div>
            <p className="mt-1 text-fg">{item.fixExample}</p>
          </div>
        )}
      </div>
    </article>
  );
}
