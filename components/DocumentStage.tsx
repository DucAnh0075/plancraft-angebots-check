"use client";

import { useEffect, useState } from "react";
import { DEMO_PDF_PATH } from "@/lib/demo";
import { fmt, type Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export type ScanSource =
  | { kind: "file"; file: File }
  | { kind: "text"; text: string }
  | { kind: "demo" };

type Doc =
  | { state: "loading" }
  | { state: "image"; url: string }
  | { state: "pdf"; pages: string[]; total: number }
  | { state: "skeleton" };

function useDocument(source: ScanSource): Doc {
  const [doc, setDoc] = useState<Doc>({ state: "loading" });

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;
    const set = (d: Doc) => {
      if (!cancelled) setDoc(d);
    };

    async function loadPdf(read: () => Promise<ArrayBuffer>) {
      try {
        const { renderPdfPages } = await import("./pdfRender");
        const r = await renderPdfPages(await read(), () => cancelled);
        set({ state: "pdf", pages: r.pages, total: r.totalPages });
      } catch {
        set({ state: "skeleton" });
      }
    }

    if (source.kind === "text") {
      set({ state: "skeleton" });
    } else if (source.kind === "file" && source.file.type.startsWith("image/")) {
      objectUrl = URL.createObjectURL(source.file);
      set({ state: "image", url: objectUrl });
    } else if (source.kind === "file") {
      void loadPdf(() => source.file.arrayBuffer());
    } else {
      void loadPdf(async () => {
        const res = await fetch(DEMO_PDF_PATH);
        const type = res.headers.get("content-type") ?? "";
        if (!res.ok || !type.includes("pdf")) throw new Error("no demo pdf");
        return res.arrayBuffer();
      });
    }
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [source]);

  return doc;
}

function Skeleton({ name }: { name: string }) {
  const widths = [92, 100, 78, 96, 60, 100, 88, 70, 100, 84, 52, 94];
  return (
    <div className="w-full rounded-md bg-white p-6 sm:p-8" aria-hidden="true">
      <p className="mb-5 truncate font-heading text-sm font-medium text-neutral-800">{name}</p>
      <div className="space-y-3">
        {widths.map((w, i) => (
          <div key={i} className="h-2 rounded-full bg-neutral-200" style={{ width: `${w}%` }} />
        ))}
      </div>
    </div>
  );
}

interface Props {
  locale: Locale;
  t: Dictionary;
  source: ScanSource;
  name: string;
}

export function DocumentStage({ t, locale, source, name }: Props) {
  const doc = useDocument(source);

  let detail = "";
  if (source.kind === "text") {
    detail = fmt(t.scan.charactersDetected, { count: source.text.trim().length.toLocaleString(locale === "de" ? "de-DE" : "en-GB") });
  } else if (doc.state === "pdf") {
    detail = doc.total === 1 ? t.scan.pageDetected : fmt(t.scan.pagesDetected, { count: doc.total });
  } else if (doc.state === "image") {
    detail = name;
  }

  return (
    <div className="mx-auto w-full max-w-[26rem] md:max-w-[44rem]">
      <p className="mb-4 text-center text-[11px] font-normal uppercase tracking-[0.18em] text-muted">
        {t.scan.reading}
      </p>
      <div className="relative overflow-hidden rounded-lg bg-white/5 shadow-[0_0_0_1px_rgb(255_255_255/0.08)]">
        <div className="flex max-h-[min(62dvh,640px)] items-start justify-center gap-3 overflow-hidden p-0">
          {source.kind === "text" && (
            <div className="w-full bg-white p-6 text-[12px] leading-relaxed text-neutral-800 sm:p-9">
              <p className="line-clamp-[22] whitespace-pre-wrap break-words">{source.text.trim()}</p>
            </div>
          )}
          {doc.state === "image" && source.kind === "file" && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={doc.url}
              alt=""
              className="max-h-[min(62dvh,640px)] w-auto max-w-full object-contain"
            />
          )}
          {doc.state === "pdf" &&
            doc.pages.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={src}
                alt=""
                className={`max-h-[min(62dvh,640px)] w-auto min-w-0 max-w-full bg-white object-contain ${
                  i > 0 ? "hidden md:block" : ""
                }`}
              />
            ))}
          {doc.state === "skeleton" && source.kind !== "text" && <Skeleton name={name} />}
          {doc.state === "loading" && source.kind !== "text" && (
            <div className="h-[min(50dvh,420px)] w-full animate-pulse bg-white/10" />
          )}
        </div>
        <div className="scan-line" aria-hidden="true" />
      </div>
      <p className="mt-4 min-h-5 text-center text-sm text-muted">{detail}</p>
    </div>
  );
}
