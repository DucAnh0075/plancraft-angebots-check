"use client";

import { useEffect, useId, useRef, useState } from "react";
import { KEY_PATTERNS } from "@/lib/constants";
import { fmt, type Dictionary } from "@/lib/i18n";
import type { ProviderId } from "@/lib/types";
import { readKey, removeKey, writeKey } from "./store";
import {
  btnGhost,
  btnPrimary,
  btnSecondary,
  fieldClass,
  IconEye,
  IconEyeOff,
  IconExternal,
  IconX,
} from "./ui";

interface Props {
  t: Dictionary;
  initialProvider: ProviderId;
  onSaved: (provider: ProviderId) => void;
  onClose: () => void;
  /** Shown at the top, e.g. "key rejected". */
  notice?: string;
  onUseExample: () => void;
}

const PROVIDERS: ProviderId[] = ["claude", "gemini"];

/**
 * Modal built on the native <dialog>: showModal() gives a focus trap, inert
 * background and Esc handling. The key never leaves sessionStorage.
 */
export function KeyDialog({ t, notice, initialProvider, onSaved, onClose, onUseExample }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const inputId = useId();
  const errId = useId();
  const [provider, setProvider] = useState<ProviderId>(initialProvider);
  const [value, setValue] = useState(() => readKey(initialProvider) ?? "");
  const [stored, setStored] = useState(() => readKey(initialProvider) !== null);
  const [show, setShow] = useState(false);
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    inputRef.current?.focus();
  }, []);

  const choose = (p: ProviderId) => {
    const k = readKey(p);
    setProvider(p);
    setValue(k ?? "");
    setStored(k !== null);
    setInvalid(false);
    setShow(false);
  };

  const save = () => {
    const trimmed = value.trim();
    if (!KEY_PATTERNS[provider].test(trimmed)) {
      setInvalid(true);
      inputRef.current?.focus();
      return;
    }
    writeKey(provider, trimmed);
    onSaved(provider);
  };

  const remove = () => {
    removeKey(provider);
    setValue("");
    setStored(false);
    setInvalid(false);
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close();
      }}
      className="m-auto w-[min(32rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-card border border-border bg-surface-deep p-0 text-fg backdrop:bg-black/70"
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-2xl">
            {t.keyDialog.title}
          </h2>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label={t.keyDialog.cancel}
            className="-mr-2 -mt-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-muted hover:bg-white/10"
          >
            <IconX />
          </button>
        </div>
        {notice && (
          <p role="alert" className="mt-3 rounded-control border border-error/40 bg-error/10 p-3 text-sm">
            {notice}
          </p>
        )}
        <p className="mt-3 text-muted">{t.keyDialog.intro}</p>

        <div
          role="radiogroup"
          aria-label={t.upload.providerLabel}
          className="mt-6 grid grid-cols-2 gap-1 rounded-control border border-border p-1"
        >
          {PROVIDERS.map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={provider === p}
              onClick={() => choose(p)}
              className={`min-h-11 cursor-pointer rounded-[0.5rem] px-2 font-heading text-sm font-medium ${
                provider === p ? "bg-white text-brand-ink" : "text-muted hover:text-fg"
              }`}
            >
              {t.upload.providers[p]}
            </button>
          ))}
        </div>

        <label htmlFor={inputId} className="mb-2 mt-5 block text-sm font-medium">
          {t.keyDialog.keyLabel}
        </label>
        <div className="relative">
          <input
            ref={inputRef}
            id={inputId}
            type={show ? "text" : "password"}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setInvalid(false);
            }}
            placeholder={t.keyDialog.keyPlaceholder[provider]}
            autoComplete="new-password"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                save();
              }
            }}
            data-1p-ignore
            data-lpignore="true"
            aria-invalid={invalid}
            aria-describedby={invalid ? errId : undefined}
            className={`${fieldClass} pr-12 font-mono text-sm ${invalid ? "!border-error" : ""}`}
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-pressed={show}
            aria-label={show ? t.keyDialog.hideKey : t.keyDialog.showKey}
            className="absolute right-1 top-1/2 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted hover:text-fg"
          >
            {show ? <IconEyeOff /> : <IconEye />}
          </button>
        </div>
        {invalid && (
          <p id={errId} role="alert" className="mt-2 text-sm text-error">
            {fmt(t.keyDialog.invalidFormat, { provider: t.upload.providers[provider] })}
          </p>
        )}

        <a
          href={t.keyDialog.getKeyUrl[provider]}
          target="_blank"
          rel="noopener noreferrer"
          className={`${btnGhost} mt-2`}
        >
          {t.keyDialog.getKeyLink[provider]}
          <IconExternal width={14} height={14} />
        </a>

        {provider === "gemini" && (
          <p
            data-testid="gemini-note"
            className="mt-3 rounded-control border border-warning/40 bg-warning/10 p-3 text-[13px] text-fg"
          >
            {t.keyDialog.geminiNote}
          </p>
        )}

        <p className="mt-3 text-[13px] text-muted">{t.keyDialog.storageNote}</p>
        <p className="mt-1 text-[13px] text-muted">{t.keyDialog.costNote}</p>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => ref.current?.close()} className={btnSecondary}>
            {t.keyDialog.cancel}
          </button>
          <button type="button" onClick={save} className={`${btnPrimary} !min-h-12`}>
            {t.keyDialog.save}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 border-t border-border pt-3">
          <button type="button" onClick={onUseExample} className={btnGhost}>
            {t.keyDialog.useExampleInstead}
          </button>
          {stored && (
            <button type="button" onClick={remove} className={`${btnGhost} !text-error`}>
              {t.keyDialog.remove}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
