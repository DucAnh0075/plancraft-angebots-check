import type {
  ApiErrorCode,
  CategoryId,
  Grade,
  ItemStatus,
  LegalBasis,
  Locale,
  ProducerTool,
} from "./types";

/**
 * OWNER: B4 (copy). All user-facing UI strings live here.
 * The key structure (the Dictionary type) is a contract: B1 renders these
 * keys. B4 may change values freely; adding or removing keys needs the
 * orchestrator. Placeholders use {name} and are filled with fmt().
 * Values below are orchestrator drafts for B4 to rewrite.
 */
export interface Dictionary {
  meta: { title: string; description: string };
  nav: { prototypeBadge: string; cta: string; switchLanguage: string };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    trustLine: string;
  };
  upload: {
    tabFile: string;
    tabText: string;
    dropTitle: string;
    dropHint: string;
    chooseFile: string;
    pasteLabel: string;
    pastePlaceholder: string;
    pasteHint: string;
    pasteCounter: string;
    or: string;
    tryExample: string;
    tryExampleHint: string;
    privacyNote: string;
    redactionHint: string;
    privacyDetailsLink: string;
    privacyDetails: string[];
    marketLabel: string;
    markets: Record<"DE" | "UK", string>;
    providerLabel: string;
    providers: Record<"claude" | "gemini", string>;
    analyze: string;
    replaceFile: string;
    imageCompressed: string;
  };
  keyDialog: {
    title: string;
    intro: string;
    keyLabel: string;
    keyPlaceholder: Record<"claude" | "gemini", string>;
    getKeyLink: Record<"claude" | "gemini", string>;
    getKeyUrl: Record<"claude" | "gemini", string>;
    storageNote: string;
    costNote: string;
    save: string;
    cancel: string;
    remove: string;
    invalidFormat: string;
    useExampleInstead: string;
  };
  analyzing: { title: string; steps: string[]; slowHint: string };
  report: {
    title: string;
    scoreLabel: string;
    outOf: string;
    grade: Record<Grade, { headline: string; text: string }>;
    summaryTitle: string;
    tradeLabel: string;
    customerTypeLabel: string;
    customerTypes: Record<"private" | "business" | "unknown", string>;
    topIssuesTitle: string;
    topIssuesIntro: string;
    categoriesTitle: string;
    categories: Record<CategoryId, { name: string; description: string }>;
    status: Record<ItemStatus, string>;
    basis: Record<LegalBasis, string>;
    evidenceLabel: string;
    noEvidence: string;
    whyLabel: string;
    suggestionLabel: string;
    fixExampleLabel: string;
    copy: string;
    copied: string;
    showAll: string;
    showLess: string;
    rewriteTitle: string;
    rewriteIntro: string;
    before: string;
    after: string;
    producerLine: string;
    producerPitch: Record<ProducerTool, string>;
    sourceDemo: string;
    sourceAi: string;
    print: string;
    startOver: string;
    ctaTitle: string;
    ctaText: string;
    ctaButton: string;
    ctaSubline: string;
  };
  errors: Record<ApiErrorCode, string> & {
    generic: string;
    network: string;
    retry: string;
    useExample: string;
  };
  faq: { title: string; items: { q: string; a: string }[] };
  ctaBand: { title: string; text: string; button: string };
  footer: { disclaimer: string; prototypeNote: string; privacy: string };
}

const de: Dictionary = {
  meta: {
    title: "Angebots-Check für Handwerker: Gewinnt dein Angebot den Auftrag?",
    description:
      "Lade dein Angebot hoch und sieh in 60 Sekunden, was fehlt, was unklar ist und was dich Aufträge kostet.",
  },
  nav: {
    prototypeBadge: "Konzept-Prototyp",
    cta: "plancraft kostenlos testen",
    switchLanguage: "English",
  },
  hero: {
    eyebrow: "KI-gestützter Angebots-Check für Handwerker",
    title: "Kostet dein Angebot dich den Auftrag – ohne dass du es merkst?",
    subtitle:
      "Lade dein letztes Angebot hoch. Die KI prüft es auf Pflichtangaben, unklare Positionen und riskante Zahlungsbedingungen und zeigt dir für jeden Punkt die bessere Formulierung.",
    trustLine: "60 Sekunden. Kostenlos. Keine Anmeldung.",
  },
  upload: {
    tabFile: "Datei hochladen",
    tabText: "Text einfügen",
    dropTitle: "Angebot hierher ziehen",
    dropHint: "PDF, JPG oder PNG, max. 4 MB",
    chooseFile: "Datei auswählen",
    pasteLabel: "Angebotstext",
    pastePlaceholder:
      "Kopiere den Text deines Angebots hierher – Positionen, Preise, Zahlungsbedingungen …",
    pasteHint: "Tipp: Lass Kundenname und Adresse einfach weg.",
    pasteCounter: "{count} / {max} Zeichen",
    or: "oder",
    tryExample: "Beispiel-Angebot testen",
    tryExampleHint: "Ohne Upload, ohne API-Key",
    privacyNote:
      "Wir speichern weder deine Datei noch deinen API-Key. Für die Analyse wird das Angebot an den gewählten KI-Anbieter gesendet.",
    redactionHint:
      "Tipp: Schwärze Name und Adresse deines Kunden vor dem Upload – für die Prüfung brauchen wir sie nicht.",
    privacyDetailsLink: "Was passiert mit meinen Daten?",
    privacyDetails: [
      "Die Datei wird nur im Arbeitsspeicher verarbeitet und nach der Antwort verworfen.",
      "Der KI-Anbieter erhält das Dokument über seine API. Es gelten dessen API-Bedingungen.",
      "Personenbezogene Kundendaten werden im Report durch [Kunde] ersetzt.",
    ],
    marketLabel: "Rechtsraum",
    markets: { DE: "Deutschland", UK: "Vereinigtes Königreich" },
    providerLabel: "KI-Anbieter",
    providers: { claude: "Claude (Anthropic)", gemini: "Gemini (Google)" },
    analyze: "Angebot prüfen",
    replaceFile: "Andere Datei",
    imageCompressed: "Bild wurde für den Upload verkleinert.",
  },
  keyDialog: {
    title: "Eigenen API-Key eintragen",
    intro:
      "Dieser Prototyp nutzt deinen eigenen KI-Zugang. Trage einen API-Key von Anthropic oder Google ein.",
    keyLabel: "API-Key",
    keyPlaceholder: { claude: "sk-ant-…", gemini: "AIza…" },
    getKeyLink: {
      claude: "Key bei Anthropic erstellen",
      gemini: "Key bei Google AI Studio erstellen",
    },
    getKeyUrl: {
      claude: "https://console.anthropic.com/settings/keys",
      gemini: "https://aistudio.google.com/apikey",
    },
    storageNote:
      "Der Key bleibt nur in diesem Browser-Tab und wird nicht gespeichert.",
    costNote: "Eine Analyse kostet je nach Modell wenige Cent.",
    save: "Speichern und prüfen",
    cancel: "Abbrechen",
    remove: "Key entfernen",
    invalidFormat: "Das sieht nicht wie ein gültiger Key für {provider} aus.",
    useExampleInstead: "Lieber erst das Beispiel ansehen",
  },
  analyzing: {
    title: "Dein Angebot wird geprüft",
    steps: [
      "Dokument lesen",
      "Pflichtangaben prüfen",
      "Positionen und Preise bewerten",
      "Verbesserungen formulieren",
    ],
    slowHint: "Das dauert bei längeren Angeboten etwas länger.",
  },
  report: {
    title: "Dein Angebots-Check",
    scoreLabel: "Angebots-Score",
    outOf: "von 100",
    grade: {
      good: {
        headline: "Starkes Angebot",
        text: "Dein Angebot ist solide. Mit wenigen Änderungen wird es noch überzeugender.",
      },
      fair: {
        headline: "Ausbaufähig",
        text: "Einige Punkte kosten dich Vertrauen oder Geld. Die wichtigsten stehen ganz oben.",
      },
      poor: {
        headline: "Hier gehen Aufträge verloren",
        text: "Wichtige Angaben fehlen. Kunden vergleichen – und entscheiden sich oft für das klarere Angebot.",
      },
    },
    summaryTitle: "Zusammenfassung",
    tradeLabel: "Gewerk",
    customerTypeLabel: "Kunde",
    customerTypes: {
      private: "Privatkunde",
      business: "Geschäftskunde",
      unknown: "nicht erkennbar",
    },
    topIssuesTitle: "Deine drei teuersten Schwächen",
    topIssuesIntro: "Diese Punkte kosten dich am meisten Punkte – und im Zweifel den Auftrag.",
    categoriesTitle: "Alle Prüfpunkte",
    categories: {
      completeness: {
        name: "Vollständigkeit",
        description: "Sind alle Angaben drin, die ein Angebot braucht?",
      },
      clarity: {
        name: "Klarheit der Leistung",
        description: "Versteht der Kunde, was er bekommt?",
      },
      pricing: {
        name: "Preis und Zahlung",
        description: "Sind Preise und Zahlungsbedingungen klar und sicher?",
      },
      protection: {
        name: "Absicherung",
        description: "Schützt dich das Angebot vor Streit und Mehrkosten?",
      },
      impression: {
        name: "Wirkung beim Kunden",
        description: "Wirkt das Angebot professionell und macht es die Zusage leicht?",
      },
    },
    status: { ok: "Erfüllt", weak: "Schwach", missing: "Fehlt", na: "Nicht relevant" },
    basis: {
      "LAW-QUOTE": "Gesetzliche Pflicht",
      "LAW-RELATED": "Rechtlich relevant",
      "BEST-PRACTICE": "Bewährte Praxis",
    },
    evidenceLabel: "Im Angebot",
    noEvidence: "Nicht gefunden",
    whyLabel: "Warum das zählt",
    suggestionLabel: "So machst du es besser",
    fixExampleLabel: "Formulierung zum Übernehmen",
    copy: "Kopieren",
    copied: "Kopiert",
    showAll: "Alle {count} Punkte anzeigen",
    showLess: "Weniger anzeigen",
    rewriteTitle: "Vorher / Nachher",
    rewriteIntro: "Deine schwächste Stelle, neu formuliert:",
    before: "Vorher",
    after: "Nachher",
    producerLine: "Erstellt mit: {tool}",
    producerPitch: {
      word: "Du schreibst Angebote in Word? In plancraft baust du sie aus Vorlagen und Preislisten – mit allen Pflichtangaben automatisch.",
      excel:
        "Du kalkulierst in Excel? In plancraft rechnest du Positionen, Zuschläge und Lohnanteile direkt im Angebot.",
      libreoffice:
        "Du schreibst Angebote im Textprogramm? In plancraft entstehen sie aus Vorlagen – mit allen Pflichtangaben automatisch.",
      pages:
        "Du schreibst Angebote in Pages? plancraft läuft auch auf Mac und iPad – mit Vorlagen und allen Pflichtangaben.",
      "google-docs":
        "Du schreibst Angebote in Google Docs? In plancraft entstehen sie aus Vorlagen und Preislisten.",
      "trade-software":
        "Du nutzt schon eine Handwerkersoftware. Vergleich, wie schnell dein Angebot in plancraft fertig ist.",
      scanner:
        "Dein Angebot ist ein Scan. In plancraft erstellst du es digital und verschickst es direkt.",
      unknown:
        "In plancraft erstellst du Angebote aus Vorlagen und Preislisten – mit allen Pflichtangaben automatisch.",
    },
    sourceDemo: "Beispiel-Ergebnis für ein fiktives Malerangebot",
    sourceAi: "Analysiert mit {model}",
    print: "Report drucken / als PDF",
    startOver: "Anderes Angebot prüfen",
    ctaTitle: "Dieses Angebot in plancraft neu aufbauen",
    ctaText:
      "Übernimm die Verbesserungen direkt in ein professionelles Angebot – mit Vorlagen, Preislisten und allen Pflichtangaben.",
    ctaButton: "7 Tage kostenlos testen",
    ctaSubline: "Ohne Zahlungsinfo. Jederzeit kündbar.",
  },
  errors: {
    NO_FILE: "Bitte wähle eine Datei aus oder füge den Angebotstext ein.",
    TEXT_TOO_SHORT: "Der Text ist zu kurz für eine Prüfung. Füge das ganze Angebot ein.",
    TEXT_TOO_LONG: "Der Text ist zu lang. Maximal 20.000 Zeichen.",
    UNSUPPORTED_TYPE: "Bitte lade eine PDF-, JPG- oder PNG-Datei hoch.",
    FILE_TOO_LARGE: "Die Datei ist zu groß. Maximal 4 MB.",
    BAD_REQUEST: "Die Anfrage war unvollständig. Bitte versuche es erneut.",
    NO_KEY: "Für eigene Uploads brauchst du einen API-Key.",
    NOT_A_QUOTE: "Das sieht nicht nach einem Angebot aus.",
    TOO_MANY_REQUESTS: "Zu viele Prüfungen in kurzer Zeit. Bitte warte eine Minute.",
    INVALID_KEY: "Der API-Key wurde abgelehnt. Bitte prüfe ihn.",
    NO_CREDIT: "Dein KI-Konto hat kein Guthaben mehr.",
    RATE_LIMITED: "Der KI-Anbieter bremst gerade. Bitte versuche es gleich noch einmal.",
    OVERLOADED: "Der KI-Anbieter ist gerade überlastet. Bitte versuche es gleich noch einmal.",
    BLOCKED: "Der KI-Anbieter hat die Analyse abgelehnt.",
    TIMEOUT: "Die Analyse hat zu lange gedauert. Bitte versuche es erneut.",
    BAD_RESPONSE: "Die KI hat ein unvollständiges Ergebnis geliefert. Bitte versuche es erneut.",
    UNKNOWN: "Etwas ist schiefgelaufen.",
    generic: "Etwas ist schiefgelaufen.",
    network: "Keine Verbindung. Bitte prüfe dein Internet.",
    retry: "Erneut versuchen",
    useExample: "Beispiel ansehen",
  },
  faq: {
    title: "Häufige Fragen",
    items: [
      { q: "Was prüft der Angebots-Check?", a: "…" },
      { q: "Was passiert mit meiner Datei?", a: "…" },
      { q: "Ist das eine Rechtsberatung?", a: "…" },
    ],
  },
  ctaBand: {
    title: "Bessere Angebote. Mehr Aufträge.",
    text: "Mit plancraft erstellst du Angebote schnell und vollständig. Teste es direkt für 7 Tage kostenlos.",
    button: "plancraft kostenlos testen",
  },
  footer: {
    disclaimer:
      "Der Angebots-Check ist eine automatische Einschätzung und keine Rechts- oder Steuerberatung.",
    prototypeNote: "Konzept-Prototyp. Kein offizielles plancraft-Produkt.",
    privacy: "Dateien und API-Keys werden nicht gespeichert.",
  },
};

const en: Dictionary = {
  ...de,
  meta: {
    title: "Quote Check for Tradespeople: Does Your Quote Win the Job?",
    description:
      "Upload your quote and see in 60 seconds what is missing, what is unclear and what is costing you jobs.",
  },
  nav: { prototypeBadge: "Concept prototype", cta: "Try plancraft for free", switchLanguage: "Deutsch" },
  hero: {
    eyebrow: "AI-powered quote check for trade businesses",
    title: "Is your quote costing you the job – without you realising?",
    subtitle:
      "Upload your latest quote. The AI checks it for missing details, vague line items and risky payment terms, and shows you a better wording for every point.",
    trustLine: "60 seconds. Free. No sign-up.",
  },
};

export const DICTIONARIES: Record<Locale, Dictionary> = { de, en };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}

/** Replaces {name} placeholders. Unknown placeholders are left as-is. */
export function fmt(
  template: string,
  vars: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  );
}
