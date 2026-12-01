"use client";

import Image from "next/image";
import { registerUrl } from "@/lib/constants";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { btnPrimarySm } from "./ui";

interface Props {
  t: Dictionary;
  locale: Locale;
  onLocaleChange: (l: Locale) => void;
}

export function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-pill border border-border px-3 py-1 text-xs text-muted font-normal whitespace-nowrap">
      {children}
    </span>
  );
}

export function LanguageSwitch({ t, locale, onLocaleChange }: Props) {
  const next: Locale = locale === "de" ? "en" : "de";
  const item = (l: Locale) =>
    `px-2 py-1 rounded-pill font-heading text-sm ${
      locale === l ? "bg-white text-brand-ink" : "text-muted"
    }`;
  return (
    <button
      type="button"
      onClick={() => onLocaleChange(next)}
      lang={next}
      aria-label={t.nav.switchLanguage}
      title={t.nav.switchLanguage}
      className="inline-flex min-h-11 items-center gap-0.5 rounded-pill border border-border px-1.5 hover:bg-white/10 cursor-pointer transition-colors"
    >
      <span className={item("de")}>DE</span>
      <span className={item("en")}>EN</span>
    </button>
  );
}

export function Navbar(props: Props) {
  const { t, locale } = props;
  const home = locale === "de" ? "https://plancraft.com/de-de" : "https://plancraft.com/en-gb";
  return (
    <header className="print:hidden">
      <div className="container-large flex items-center justify-between gap-3 pt-5 sm:pt-6">
        <a
          href={home}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="plancraft"
          className="inline-flex min-h-11 items-center"
        >
          <Image
            src="/plancraft-logo.svg"
            alt="plancraft"
            width={128}
            height={35}
            unoptimized
            priority
            className="h-8 w-auto sm:h-[35px]"
          />
        </a>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex">
            <Badge>{t.nav.prototypeBadge}</Badge>
          </span>
          <span className="hidden sm:inline-flex">
            <LanguageSwitch {...props} />
          </span>
          <a
            href={registerUrl(locale, "navbar")}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btnPrimarySm} !px-3.5 text-[13px] sm:!px-4 sm:text-sm`}
          >
            {t.nav.cta}
          </a>
        </div>
      </div>
      <div className="container-large mt-2 flex items-center justify-between sm:hidden">
        <Badge>{t.nav.prototypeBadge}</Badge>
        <LanguageSwitch {...props} />
      </div>
    </header>
  );
}
