"use client";

import { useId } from "react";
import { MAX_TEXT_CHARS, MIN_TEXT_CHARS } from "@/lib/constants";
import { fmt, type Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { fieldClass } from "./ui";

interface Props {
  t: Dictionary;
  locale: Locale;
  value: string;
  onChange: (v: string) => void;
}

export function TextInput({ t, locale, value, onChange }: Props) {
  const id = useId();
  const numLocale = locale === "de" ? "de-DE" : "en-GB";
  const count = value.trim().length;
  const tooLong = count > MAX_TEXT_CHARS;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {t.upload.pasteLabel}
      </label>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t.upload.pastePlaceholder}
        aria-describedby={`${id}-hint`}
        rows={9}
        className={`${fieldClass} min-h-56 resize-y py-3 leading-relaxed ${
          tooLong ? "!border-error" : ""
        }`}
      />
      <div id={`${id}-hint`} className="mt-2 flex flex-wrap justify-between gap-x-4 text-[13px] text-muted">
        <span>{t.upload.pasteHint}</span>
        <span
          className={tooLong ? "text-error" : count > 0 && count < MIN_TEXT_CHARS ? "text-warning" : ""}
        >
          {fmt(t.upload.pasteCounter, {
            count: count.toLocaleString(numLocale),
            max: MAX_TEXT_CHARS.toLocaleString(numLocale),
          })}
        </span>
      </div>
    </div>
  );
}
