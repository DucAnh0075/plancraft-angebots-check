"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MAX_TEXT_CHARS, MIN_TEXT_CHARS } from "@/lib/constants";
import { ApiClientError, analyzeQuote, fetchConfig, prepareFile } from "@/lib/client";
import { DEMO_FILE_NAME, getDemoReport } from "@/lib/demo";
import { getSampleReport } from "@/lib/fixtures/sample-report";
import { getDictionary } from "@/lib/i18n";
import type { AppConfig, Locale, Market, ProviderId, QuoteReport } from "@/lib/types";
import { CtaBand } from "./CtaBand";
import type { ScanSource } from "./DocumentStage";
import { Faq } from "./Faq";
import { Footer } from "./Footer";
import { Hero } from "./Hero";
import { InputCard, type ErrorState, type InputTab } from "./InputCard";
import { KeyDialog } from "./KeyDialog";
import { Navbar } from "./Navbar";
import { Report } from "./Report";
import { ScanView } from "./ScanView";
import { readKey, useLocale, useProvider } from "./store";

type Phase = "input" | "scan" | "report";

interface ScanState {
  runId: number;
  source: ScanSource;
  name: string;
  mode: "demo" | "real";
  result: QuoteReport | null;
}

function loadDemo(locale: Locale): QuoteReport {
  try {
    return getDemoReport(locale);
  } catch {
    return getSampleReport(locale);
  }
}

export default function QuoteCheckApp() {
  const [locale, setLocale] = useLocale();
  const [provider, setProvider] = useProvider();
  const t = getDictionary(locale);

  const [phase, setPhase] = useState<Phase>("input");
  const [tab, setTab] = useState<InputTab>("file");
  const [file, setFile] = useState<File | null>(null);
  const [compressed, setCompressed] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [text, setText] = useState("");
  const [marketChoice, setMarketChoice] = useState<Market | null>(null);
  const [error, setError] = useState<ErrorState | null>(null);
  const [keyOpen, setKeyOpen] = useState(false);
  const [scan, setScan] = useState<ScanState | null>(null);
  const [report, setReport] = useState<QuoteReport | null>(null);
  const [reportName, setReportName] = useState("");

  const configRef = useRef<Promise<AppConfig> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const runCounter = useRef(0);
  const market: Market = marketChoice ?? (locale === "de" ? "DE" : "UK");

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    configRef.current = fetchConfig();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [phase]);

  const changeLocale = (l: Locale) => {
    setLocale(l);
    if (report?.source === "demo") setReport(loadDemo(l));
    setScan((s) => (s && s.mode === "demo" && s.result ? { ...s, result: loadDemo(l) } : s));
  };

  const handleFile = useCallback(async (f: File) => {
    setPreparing(true);
    setError(null);
    try {
      const prepared = await prepareFile(f);
      setFile(prepared.file);
      setCompressed(prepared.compressed);
    } catch (e) {
      if (e instanceof ApiClientError) setError({ code: e.code });
      else setError({ code: "UNSUPPORTED_TYPE" });
    } finally {
      setPreparing(false);
    }
  }, []);

  const startExample = () => {
    setKeyOpen(false);
    setError(null);
    setScan({
      runId: ++runCounter.current,
      source: { kind: "demo" },
      name: DEMO_FILE_NAME,
      mode: "demo",
      result: loadDemo(locale),
    });
    setPhase("scan");
  };

  const analyze = async (providerOverride?: ProviderId) => {
    const prov = providerOverride ?? provider;
    setError(null);

    let source: ScanSource;
    let name: string;
    if (tab === "file") {
      if (!file) return setError({ code: "NO_FILE" });
      source = { kind: "file", file };
      name = file.name;
    } else {
      const trimmed = text.trim();
      if (trimmed.length < MIN_TEXT_CHARS) return setError({ code: "TEXT_TOO_SHORT" });
      if (trimmed.length > MAX_TEXT_CHARS) return setError({ code: "TEXT_TOO_LONG" });
      source = { kind: "text", text: trimmed };
      name = t.scan.pastedTextName;
    }

    const config = await (configRef.current ?? fetchConfig());
    const apiKey = readKey(prov) ?? undefined;
    if (!config.serverProviders.includes(prov) && !apiKey) {
      setKeyOpen(true);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    const runId = ++runCounter.current;
    setScan({ runId, source, name, mode: "real", result: null });
    setPhase("scan");

    try {
      const result = await analyzeQuote({
        input: source.kind === "file" ? { kind: "file", file: source.file } : { kind: "text", text: (source as { text: string }).text },
        locale,
        market,
        provider: prov,
        apiKey,
        signal: controller.signal,
      });
      setScan((s) => (s && s.runId === runId ? { ...s, result } : s));
    } catch (e) {
      if (controller.signal.aborted) return;
      setPhase("input");
      setScan(null);
      if (e instanceof ApiClientError) setError({ code: e.code, detail: e.detail });
      else setError({ code: "UNKNOWN" });
    }
  };

  const cancelScan = () => {
    abortRef.current?.abort();
    setScan(null);
    setPhase("input");
  };

  const completeScan = () => {
    if (!scan?.result) return;
    setReport(scan.result);
    setReportName(scan.result.fileName ?? scan.name);
    setScan(null);
    setPhase("report");
  };

  const startOver = () => {
    setReport(null);
    setError(null);
    setPhase("input");
  };

  const below = (
    <>
      <Faq t={t} />
      <CtaBand t={t} locale={locale} />
      <Footer t={t} locale={locale} />
    </>
  );

  return (
    <>
      {phase === "input" && (
        <>
          <Navbar t={t} locale={locale} onLocaleChange={changeLocale} />
          <main>
            <Hero t={t} />
            <InputCard
              t={t}
              tab={tab}
              onTab={setTab}
              file={file}
              compressed={compressed}
              preparing={preparing}
              onFile={handleFile}
              text={text}
              onText={setText}
              market={market}
              onMarket={setMarketChoice}
              provider={provider}
              onProvider={setProvider}
              error={error}
              onAnalyze={() => void analyze()}
              onExample={startExample}
              onOpenKey={() => setKeyOpen(true)}
            />
            {below}
          </main>
        </>
      )}

      {phase === "scan" && scan && (
        <ScanView
          key={scan.runId}
          t={t}
          source={scan.source}
          name={scan.name}
          mode={scan.mode}
          result={scan.result}
          onComplete={completeScan}
          onCancel={scan.mode === "demo" ? startOver : cancelScan}
        />
      )}

      {phase === "report" && report && (
        <>
          <Report
            t={t}
            locale={locale}
            report={report}
            name={reportName}
            onLocaleChange={changeLocale}
            onStartOver={startOver}
          />
          <div className="bg-bg">{below}</div>
        </>
      )}

      {keyOpen && (
        <KeyDialog
          t={t}
          initialProvider={provider}
          onSaved={(p) => {
            setProvider(p);
            setKeyOpen(false);
            void analyze(p);
          }}
          onClose={() => setKeyOpen(false)}
          onUseExample={startExample}
        />
      )}
    </>
  );
}
