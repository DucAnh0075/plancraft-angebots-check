"use client";

import { useId, useRef } from "react";
import { CATEGORY_ORDER } from "@/lib/constants";
import type { Dictionary } from "@/lib/i18n";
import type { ApiErrorCode, Locale, Market, ProviderId } from "@/lib/types";
import { TextInput } from "./TextInput";
import { UploadZone } from "./UploadZone";
import {
  btnPrimary,
  btnSecondary,
  cardClass,
  fieldClass,
  IconAlert,
  IconChevron,
  IconShield,
} from "./ui";

export type InputTab = "file" | "text";
export interface ErrorState {
  code: ApiErrorCode | "network";
  detail?: string;
}

const VALIDATION_CODES: ReadonlyArray<ErrorState["code"]> = [
  "NO_FILE",
  "TEXT_TOO_SHORT",
  "TEXT_TOO_LONG",
  "UNSUPPORTED_TYPE",
  "FILE_TOO_LARGE",
];

/** Retrying would repeat a paid call with the same outcome. */
const NO_RETRY: ReadonlyArray<ErrorState["code"]> = ["INVALID_KEY", "NO_KEY", "NOT_A_QUOTE"];
/** Errors where entering another key (or switching provider) helps. */
const KEY_ACTION: ReadonlyArray<ErrorState["code"]> = [
  "INVALID_KEY",
  "NO_KEY",
  "NO_CREDIT",
  "FREE_TIER_LIMIT",
];

interface Props {
  t: Dictionary;
  busy: boolean;
  locale: Locale;
  tab: InputTab;
  onTab: (t: InputTab) => void;
  file: File | null;
  compressed: boolean;
  preparing: boolean;
  onFile: (f: File) => void;
  text: string;
  onText: (v: string) => void;
  market: Market;
  onMarket: (m: Market) => void;
  provider: ProviderId;
  onProvider: (p: ProviderId) => void;
  error: ErrorState | null;
  onAnalyze: () => void;
  onExample: () => void;
  onOpenKey: () => void;
}

function SelectField<V extends string>(props: {
  label: string;
  value: V;
  options: Record<V, string>;
  onChange: (v: V) => void;
}) {
  const id = useId();
  return (
    <div className="flex-1 min-w-0">
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {props.label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={props.value}
          onChange={(e) => props.onChange(e.target.value as V)}
          className={`${fieldClass} cursor-pointer appearance-none pr-11`}
        >
          {(Object.keys(props.options) as V[]).map((k) => (
            <option key={k} value={k} className="bg-surface text-fg">
              {props.options[k]}
            </option>
          ))}
        </select>
        <IconChevron className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted" />
      </div>
    </div>
  );
}

function Tabs({ t, tab, onTab }: Pick<Props, "t" | "tab" | "onTab">) {
  const refs = useRef<Record<InputTab, HTMLButtonElement | null>>({ file: null, text: null });
  const tabs: InputTab[] = ["file", "text"];
  const label = (k: InputTab) => (k === "file" ? t.upload.tabFile : t.upload.tabText);
  const onKey = (e: React.KeyboardEvent) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const next: InputTab =
      e.key === "Home" ? "file" : e.key === "End" ? "text" : tab === "file" ? "text" : "file";
    onTab(next);
    refs.current[next]?.focus();
  };
  return (
    <div
      role="tablist"
      aria-label={`${t.upload.tabFile} / ${t.upload.tabText}`}
      onKeyDown={onKey}
      className="grid grid-cols-2 gap-1 rounded-control border border-border p-1"
    >
      {tabs.map((k) => (
        <button
          key={k}
          ref={(el) => {
            refs.current[k] = el;
          }}
          role="tab"
          type="button"
          id={`tab-${k}`}
          aria-selected={tab === k}
          aria-controls={`panel-${k}`}
          tabIndex={tab === k ? 0 : -1}
          onClick={() => onTab(k)}
          className={`min-h-11 cursor-pointer rounded-[0.5rem] px-3 font-heading text-sm font-medium ${
            tab === k ? "bg-white text-brand-ink" : "text-muted hover:text-fg"
          }`}
        >
          {label(k)}
        </button>
      ))}
    </div>
  );
}

export function InputCard(p: Props) {
  const { t, error } = p;
  const errId = useId();
  const showActions = error && !VALIDATION_CODES.includes(error.code);
  const message = error
    ? error.code === "network"
      ? t.errors.network
      : (t.errors[error.code] ?? t.errors.generic)
    : "";

  return (
    <section className="container-large pb-4">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_416px] lg:items-start">
        <div className={`${cardClass} p-5 sm:p-8`}>
          <Tabs t={t} tab={p.tab} onTab={p.onTab} />

          <div className="mt-6">
            <div id="panel-file" role="tabpanel" aria-labelledby="tab-file" hidden={p.tab !== "file"}>
              <UploadZone
                t={t}
                file={p.file}
                compressed={p.compressed}
                busy={p.preparing}
                onFile={p.onFile}
              />
            </div>
            <div id="panel-text" role="tabpanel" aria-labelledby="tab-text" hidden={p.tab !== "text"}>
              <TextInput t={t} locale={p.locale} value={p.text} onChange={p.onText} />
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-4 sm:flex-row">
            <SelectField
              label={t.upload.marketLabel}
              value={p.market}
              options={t.upload.markets}
              onChange={p.onMarket}
            />
            <SelectField
              label={t.upload.providerLabel}
              value={p.provider}
              options={t.upload.providers}
              onChange={p.onProvider}
            />
          </div>

          {error && (
            <div
              role="alert"
              id="analysis-error"
              tabIndex={-1}
              className="mt-6 flex gap-3 rounded-control border border-error/40 bg-error/10 p-4 outline-none"
            >
              <IconAlert className="mt-0.5 shrink-0 text-error" />
              <div className="min-w-0 flex-1">
                <p className="font-normal text-fg">
                  {message}
                  {error.code === "NOT_A_QUOTE" && error.detail ? ` ${error.detail}` : ""}
                </p>
                {showActions && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {!NO_RETRY.includes(error.code) && (
                      <button type="button" onClick={p.onAnalyze} disabled={p.busy} className={btnSecondary}>
                        {t.errors.retry}
                      </button>
                    )}
                    <button type="button" onClick={p.onExample} className={btnSecondary}>
                      {t.errors.useExample}
                    </button>
                    {KEY_ACTION.includes(error.code) && (
                      <button type="button" onClick={p.onOpenKey} className={btnSecondary}>
                        {t.keyDialog.title}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-start">
            <button
              type="button"
              onClick={p.onAnalyze}
              disabled={p.preparing || p.busy}
              id="analyze-button"
              aria-describedby={error ? "analysis-error" : undefined}
              className={`${btnPrimary} w-full sm:w-auto`}
            >
              {t.upload.analyze}
            </button>
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={p.onExample}
                disabled={p.busy}
                aria-describedby={`${errId}-example-hint`}
                className={`${btnSecondary} !min-h-12 w-full !px-8 !text-base sm:w-auto`}
              >
                {t.upload.tryExample}
              </button>
              <span
                id={`${errId}-example-hint`}
                className="text-center text-[13px] text-muted sm:text-left sm:pl-2"
              >
                {t.upload.tryExampleHint}
              </span>
            </div>
          </div>

          <div className="mt-8 space-y-3 border-t border-border pt-6 text-sm text-muted">
            <p className="flex gap-2.5">
              <IconShield className="mt-0.5 shrink-0 text-brand" width={18} height={18} />
              <span>{t.upload.privacyNote}</span>
            </p>
            <p className="pl-[1.625rem]">{t.upload.redactionHint}</p>
            <details className="group pl-[1.625rem]">
              <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1 text-fg underline underline-offset-4 decoration-brand [&::-webkit-details-marker]:hidden">
                {t.upload.privacyDetailsLink}
                <IconChevron width={16} height={16} className="transition-transform group-open:rotate-180" />
              </summary>
              <ul className="mt-1 list-disc space-y-1.5 pl-5">
                {t.upload.privacyDetails.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </details>
          </div>
        </div>

        <aside className={`${cardClass} p-6 sm:p-8 lg:sticky lg:top-6`} aria-labelledby="preview-title">
          <h2 id="preview-title" className="eyebrow mb-5">
            {t.report.categoriesTitle}
          </h2>
          <ol className="space-y-5">
            {CATEGORY_ORDER.map((id, i) => (
              <li key={id} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand font-heading text-sm font-medium text-brand-ink">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-lg leading-tight">{t.report.categories[id].name}</h3>
                  <p className="mt-1 text-sm text-muted">{t.report.categories[id].description}</p>
                </div>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </section>
  );
}
