"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MAX_TEXT_CHARS, MIN_TEXT_CHARS } from "@/lib/constants";
import { ApiClientError, analyzeQuote, fetchConfig, prepareFile } from "@/lib/client";
import { DEMO_FILE_NAME, getDemoReport } from "@/lib/demo";
import { getSampleReport } from "@/lib/fixtures/sample-report";
import { getDictionary } from "@/lib/i18n";
import type { ApiErrorCode, AppConfig, Locale, ProviderId, QuoteReport } from "@/lib/types";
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
import { readKey, removeKey, useLocale, useMarket, useProvider } from "./store";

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
  } catch (e) {
    console.warn("getDemoReport failed, using the bundled sample report", e);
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
  const [market, setMarket] = useMarket();
  const [error, setError] = useState<ErrorState | null>(null);
  const [keyOpen, setKeyOpen] = useState(false);
  const [scan, setScan] = useState<ScanState | null>(null);
  const [report, setReport] = useState<QuoteReport | null>(null);
  const [reportName, setReportName] = useState("");

  const configRef = useRef<Promise<AppConfig> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const runCounter = useRef(0);
  const busyRef = useRef(false);
  const pendingErrorFocus = useRef(false);
  const [submitting, setSubmitting] = useState(false);
  const [keyNotice, setKeyNotice] = useState<ApiErrorCode | null>(null);
  const claim = () => {
    if (busyRef.current) return false;
    busyRef.current = true;
    setSubmitting(true);
    return true;
  };
  const release = () => {
    busyRef.current = false;
    setSubmitting(false);
  };

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    configRef.current = fetchConfig();
  }, []);

  useEffect(() => {
    if (phase === "input" && pendingErrorFocus.current) {
      pendingErrorFocus.current = false;
      const el = document.getElementById("analysis-error");
      if (el) {
        el.scrollIntoView({ block: "center" });
        el.focus({ preventScroll: true });
        return;
      }
    }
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
      setFile(null);
      setCompressed(false);
      if (e instanceof ApiClientError) setError({ code: e.code });
      else setError({ code: "UNSUPPORTED_TYPE" });
    } finally {
      setPreparing(false);
    }
  }, []);

  const startExample = () => {
    if (!claim()) return;
    setKeyOpen(false);
    setKeyNotice(null);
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
    if (!claim()) return;
    const prov = providerOverride ?? provider;
    setError(null);
    const fail = (e: ErrorState) => {
      release();
      setError(e);
    };

    let source: ScanSource;
    let name: string;
    if (tab === "file") {
      if (!file) return fail({ code: "NO_FILE" });
      source = { kind: "file", file };
      name = file.name;
    } else {
      const trimmed = text.trim();
      if (trimmed.length < MIN_TEXT_CHARS) return fail({ code: "TEXT_TOO_SHORT" });
      if (trimmed.length > MAX_TEXT_CHARS) return fail({ code: "TEXT_TOO_LONG" });
      source = { kind: "text", text: trimmed };
      name = t.scan.pastedTextName;
    }

    const config = await (configRef.current ?? fetchConfig());
    const apiKey = readKey(prov) ?? undefined;
    if (!config.serverProviders.includes(prov) && !apiKey) {
      release();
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
      if (controller.signal.aborted || runId !== runCounter.current) return;
      release();
      setScan(null);
      const err: ErrorState =
        e instanceof ApiClientError ? { code: e.code, detail: e.detail } : { code: "UNKNOWN" };
      setError(err);
      if (err.code === "INVALID_KEY" || err.code === "NO_KEY") {
        // Forget the rejected key and ask for a new one right away.
        removeKey(prov);
        setKeyNotice(err.code);
        setKeyOpen(true);
      } else {
        pendingErrorFocus.current = true;
      }
      setPhase("input");
    }
  };

  const cancelScan = () => {
    abortRef.current?.abort();
    release();
    setScan(null);
    setPhase("input");
  };

  const completeScan = () => {
    if (!scan?.result) return;
    setReport(scan.result);
    setReportName(scan.result.fileName ?? scan.name);
    release();
    setScan(null);
    setPhase("report");
  };

  const startOver = () => {
    release();
    setReport(null);
    setError(null);
    setPhase("input");
  };

  /** Back from a report: a clean input (market, provider, language and key stay). */
  const checkAnother = () => {
    setFile(null);
    setCompressed(false);
    setText("");
    startOver();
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
              locale={locale}
              busy={submitting}
              tab={tab}
              onTab={setTab}
              file={file}
              compressed={compressed}
              preparing={preparing}
              onFile={handleFile}
              text={text}
              onText={setText}
              market={market}
              onMarket={setMarket}
              provider={provider}
              onProvider={setProvider}
              error={error}
              onAnalyze={() => void analyze()}
              onExample={startExample}
              onOpenKey={() => setKeyOpen(true)}
            />
            <Faq t={t} />
            <CtaBand t={t} locale={locale} />
          </main>
          <Footer t={t} locale={locale} />
        </>
      )}

      {phase === "scan" && scan && (
        <ScanView
          key={scan.runId}
          t={t}
          locale={locale}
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
            onStartOver={checkAnother}
          />
          <div className="bg-bg">{below}</div>
        </>
      )}

      {keyOpen && (
        <KeyDialog
          t={t}
          notice={keyNotice ? t.errors[keyNotice] : undefined}
          initialProvider={provider}
          onSaved={(p) => {
            setProvider(p);
            setKeyOpen(false);
            setKeyNotice(null);
            setError(null);
            void analyze(p);
          }}
          onClose={() => {
            setKeyOpen(false);
            setKeyNotice(null);
            // The dialog was opened programmatically, so the browser has no
            // sensible element to hand focus back to: use the error alert,
            // or the analyse button.
            window.setTimeout(() => {
              const el =
                document.getElementById("analysis-error") ??
                document.getElementById("analyze-button");
              el?.focus();
            }, 0);
          }}
          onUseExample={startExample}
        />
      )}
    </>
  );
}
