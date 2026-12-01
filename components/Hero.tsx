import type { Dictionary } from "@/lib/i18n";

/**
 * The dictionary has no marker for the highlighted phrase. Highlight the part
 * after the first dash ("... – ohne dass du es merkst?"), else the last two words.
 */
function splitTitle(title: string): [string, string] {
  const dash = title.search(/\s[–—-]\s/);
  if (dash > 0) {
    const m = title.slice(dash).match(/^\s[–—-]\s/);
    const len = m ? m[0].length : 3;
    return [title.slice(0, dash + len), title.slice(dash + len)];
  }
  const comma = title.indexOf(", ");
  if (comma > 0) return [title.slice(0, comma + 2), title.slice(comma + 2)];
  const words = title.split(" ");
  if (words.length < 4) return [title, ""];
  return [words.slice(0, -2).join(" ") + " ", words.slice(-2).join(" ")];
}

export function Hero({ t }: { t: Dictionary }) {
  const [plain, highlight] = splitTitle(t.hero.title);
  return (
    <section className="container-large pt-10 sm:pt-14 pb-8 sm:pb-12">
      <p className="eyebrow mb-4">{t.hero.eyebrow}</p>
      <h1 className="max-w-[22ch] text-[length:var(--pc-h1)] sm:max-w-[24ch] text-balance">
        {plain}
        {highlight && <span className="grad-text">{highlight}</span>}
      </h1>
      <p className="mt-5 max-w-[46rem] text-lg text-muted">{t.hero.subtitle}</p>
      <p className="mt-5 inline-flex items-center gap-2 text-sm font-normal">
        <span aria-hidden="true" className="size-2 rounded-full bg-brand" />
        {t.hero.trustLine}
      </p>
    </section>
  );
}
