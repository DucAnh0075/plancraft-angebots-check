import Image from "next/image";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export function Footer({ t, locale }: { t: Dictionary; locale: Locale }) {
  const home = locale === "de" ? "https://plancraft.com/de-de" : "https://plancraft.com/en-gb";
  return (
    <footer className="mt-16 border-t border-border print:hidden">
      <div className="container-large py-10">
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
            className="h-8 w-auto"
          />
        </a>
        <div className="mt-4 max-w-3xl space-y-2 text-sm text-muted">
          <p>{t.footer.disclaimer}</p>
          <p>{t.footer.prototypeNote}</p>
          <p>{t.footer.privacy}</p>
        </div>
      </div>
    </footer>
  );
}
