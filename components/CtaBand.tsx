import { registerUrl } from "@/lib/constants";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { btnPrimary } from "./ui";

export function CtaBand({ t, locale }: { t: Dictionary; locale: Locale }) {
  return (
    <section className="container-large pt-16 sm:pt-28 print:hidden">
      <h2 className="grad-text inline-block pb-1 text-[length:var(--pc-h2)]">{t.ctaBand.title}</h2>
      <p className="mt-4 max-w-xl text-lg text-muted">{t.ctaBand.text}</p>
      <a
        href={registerUrl(locale, "cta-band")}
        target="_blank"
        rel="noopener noreferrer"
        className={`${btnPrimary} mt-8`}
      >
        {t.ctaBand.button}
      </a>
    </section>
  );
}
