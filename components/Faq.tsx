import { useId } from "react";
import type { Dictionary } from "@/lib/i18n";
import { cardClass, IconPlus } from "./ui";

/** Native <details>: keyboard and screen-reader support for free, no height animation. */
export function Faq({ t }: { t: Dictionary }) {
  const base = useId();
  return (
    <section className="container-large pt-16 sm:pt-24 print:hidden" aria-labelledby={`${base}-title`}>
      <div className="grid gap-8 lg:grid-cols-[1fr_minmax(0,768px)]">
        <h2 id={`${base}-title`} className="text-[length:var(--pc-h2)]">
          {t.faq.title}
        </h2>
        <div className={`${cardClass} px-5 py-2 sm:px-8`}>
          {t.faq.items.map((item, i) => (
            <details key={i} className="group border-b border-border last:border-b-0">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 font-heading text-base font-medium [&::-webkit-details-marker]:hidden">
                <span>{item.q}</span>
                <span className="grid size-8 shrink-0 place-items-center rounded-full text-muted transition-transform duration-200 group-open:rotate-45">
                  <IconPlus />
                </span>
              </summary>
              <div className="pb-5 pr-10 text-muted">{item.a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
