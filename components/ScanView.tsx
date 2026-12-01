"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CATEGORY_ORDER } from "@/lib/constants";
import type { Dictionary } from "@/lib/i18n";
import type { Locale, QuoteReport } from "@/lib/types";
import { DocumentStage, type ScanSource } from "./DocumentStage";
import { useReducedMotion } from "./hooks";
import { btnSecondary, IconCheck } from "./ui";

const DEMO_MS = 6500;
const DEMO_MS_REDUCED = 1500;
const REAL_STEP_MS = 7000;
const SLOW_HINT_MS = 25000;
const FINISH_MS = 650;

interface Props {
  t: Dictionary;
  locale: Locale;
  source: ScanSource;
  name: string;
  mode: "demo" | "real";
  /** Set when the response (or the stored demo report) is available. */
  result: QuoteReport | null;
  onComplete: () => void;
  onCancel: () => void;
}

function StepIcon({ state }: { state: "done" | "active" | "pending" }) {
  if (state === "done") {
    return (
      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand text-brand-ink">
        <IconCheck width={13} height={13} strokeWidth={3.2} />
      </span>
    );
  }
  if (state === "active") {
    return (
      <svg width="20" height="20" viewBox="0 0 20 20" className="animate-spin-slow shrink-0" aria-hidden="true">
        <circle cx="10" cy="10" r="8" fill="none" stroke="rgb(255 255 255 / 0.14)" strokeWidth="2" />
        <path d="M10 2a8 8 0 018 8" fill="none" stroke="var(--color-brand)" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return <span className="size-5 shrink-0 rounded-full border border-white/25" aria-hidden="true" />;
}

export function ScanView({ t, locale, source, name, mode, result, onComplete, onCancel }: Props) {
  const reduced = useReducedMotion();
  const [elapsed, setElapsed] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const mobileHeadingRef = useRef<HTMLHeadingElement>(null);
  const completeRef = useRef(onComplete);
  useEffect(() => {
    completeRef.current = onComplete;
  });

  const minMs = mode === "demo" ? (reduced ? DEMO_MS_REDUCED : DEMO_MS) : 0;

  // Elapsed clock
  useEffect(() => {
    const start = performance.now();
    const id = setInterval(() => setElapsed(performance.now() - start), 200);
    return () => clearInterval(id);
  }, []);

  // Finish when the result has arrived (and the demo minimum has passed)
  const ready = result !== null && elapsed >= minMs;
  useEffect(() => {
    if (!ready) return;
    const done = setTimeout(() => setFinishing(true), 0);
    const next = setTimeout(() => completeRef.current(), reduced ? 150 : FINISH_MS);
    return () => {
      clearTimeout(done);
      clearTimeout(next);
    };
  }, [ready, reduced]);

  const labels = [t.analyzing.steps[0], ...CATEGORY_ORDER.map((c) => t.report.categories[c].name)];
  const total = labels.length;
  const stepMs = mode === "demo" ? (reduced ? DEMO_MS_REDUCED : DEMO_MS) / total : REAL_STEP_MS;
  const active = finishing ? total : Math.min(total - 1, Math.floor(elapsed / stepMs));
  const progress = finishing
    ? 1
    : mode === "demo"
      ? Math.min(0.97, elapsed / (reduced ? DEMO_MS_REDUCED : DEMO_MS))
      : 0.9 * (1 - Math.exp(-elapsed / 14000));
  const seconds = Math.floor(elapsed / 1000);
  const slow = mode === "real" && elapsed > SLOW_HINT_MS && !finishing;
  const state = (i: number) => (i < active ? "done" : i === active ? "active" : "pending");

  useEffect(() => {
    const visible = [headingRef.current, mobileHeadingRef.current].find((el) => el && el.offsetParent !== null);
    visible?.focus({ preventScroll: true });
  }, []);

  const bar = (
    <div
      role="progressbar"
      aria-label={t.scan.analysingLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      className="h-1 w-full overflow-hidden rounded-full bg-white/10"
    >
      <div
        className="h-full rounded-full bg-brand transition-[width] duration-500 ease-out"
        style={{ width: `${Math.round(progress * 100)}%` }}
      />
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-col bg-stage lg:h-dvh lg:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden w-[300px] shrink-0 flex-col border-r border-border bg-surface-deep p-7 lg:flex">
        <Image src="/plancraft-logo.svg" alt="plancraft" width={128} height={35} unoptimized className="h-8 w-auto self-start" />
        <div className="mt-9 border-b border-border pb-5">
          <p className="text-[13px] text-muted">{t.scan.sidebarLabel}</p>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="mt-1 break-words text-xl font-semibold outline-none"
            title={name}
          >
            <span className="line-clamp-2">{name}</span>
          </h1>
        </div>
        <ol className="mt-6 space-y-4">
          {labels.map((label, i) => {
            const s = state(i);
            return (
              <li
                key={label}
                aria-current={s === "active" ? "step" : undefined}
                className={`flex items-center gap-3 text-sm transition-colors duration-200 ${
                  s === "pending" ? "text-muted" : "text-fg"
                } ${s === "active" ? "font-medium" : ""}`}
              >
                <StepIcon state={s} />
                {label}
              </li>
            );
          })}
        </ol>
        <div className="mt-auto pt-8">
          {slow && (
            <p className="mb-4 text-sm text-muted" role="status">
              {t.analyzing.slowHint}
            </p>
          )}
          <button type="button" onClick={onCancel} className={`${btnSecondary} mb-5 w-full`}>
            {t.scan.cancel}
          </button>
          <div className="mb-2 flex items-baseline justify-between text-xs">
            <span className="text-muted">{t.scan.analysingLabel}</span>
            <span className="font-heading font-medium tabular-nums text-brand">{seconds}s</span>
          </div>
          {bar}
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="border-b border-border bg-surface-deep px-5 pb-4 pt-4 lg:hidden">
        <div className="flex items-center justify-between">
          <Image src="/plancraft-logo.svg" alt="plancraft" width={128} height={35} unoptimized className="h-7 w-auto" />
          <span className="font-heading text-sm font-medium tabular-nums text-brand">{seconds}s</span>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="flex min-w-0 items-center gap-2.5 text-sm">
            <StepIcon state={finishing ? "done" : "active"} />
            <span className="truncate font-medium">{labels[Math.min(active, total - 1)]}</span>
          </p>
          <button type="button" onClick={onCancel} className="min-h-11 shrink-0 cursor-pointer px-2 text-sm text-muted underline underline-offset-4">
            {t.scan.cancel}
          </button>
        </div>
        <div className="mt-2">{bar}</div>
        {slow && (
          <p className="mt-3 text-sm text-muted" role="status">
            {t.analyzing.slowHint}
          </p>
        )}
      </div>

      {/* Stage */}
      <main className="grid flex-1 place-items-center overflow-hidden px-5 py-8 sm:px-8 lg:py-10">
        <h2 ref={mobileHeadingRef} className="sr-only lg:hidden outline-none" tabIndex={-1}>
          {t.analyzing.title}: {name}
        </h2>
        <DocumentStage t={t} locale={locale} source={source} name={name} />
      </main>

      <div className="sr-only" aria-live="polite" role="status">
        {finishing ? t.scan.done : labels[Math.min(active, total - 1)]}
      </div>
    </div>
  );
}
