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
    /** Shown only while Gemini is selected. */
    geminiNote: string;
    save: string;
    cancel: string;
    remove: string;
    invalidFormat: string;
    useExampleInstead: string;
    showKey: string;
    hideKey: string;
  };
  analyzing: { title: string; steps: string[]; slowHint: string };
  scan: {
    sidebarLabel: string;
    reading: string;
    pageDetected: string;
    pagesDetected: string;
    charactersDetected: string;
    analysingLabel: string;
    cancel: string;
    pastedTextName: string;
    reportEyebrow: string;
    done: string;
  };
  report: {
    title: string;
    scoreLabel: string;
    outOf: string;
    levels: Record<"top" | "good" | "needsWork" | "critical", string>;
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
      "Lade dein Angebot hoch und sieh in etwa einer Minute, was fehlt, was unklar ist und was dich Aufträge kosten kann. Kostenlos, ohne Anmeldung.",
  },
  nav: {
    prototypeBadge: "Konzept-Prototyp",
    cta: "plancraft kostenlos testen",
    switchLanguage: "English",
  },
  hero: {
    eyebrow: "KI-Angebots-Check für Handwerker",
    title: "Gewinnt dein Angebot den Auftrag – oder kostet es dich ihn?",
    subtitle:
      "Lade dein Angebot hoch oder füge den Text ein. Die KI prüft, was fehlt, was unklar ist und wo du dich nicht absicherst. Für jede Schwäche bekommst du eine Formulierung zum Übernehmen.",
    trustLine: "Kostenlos. Keine Anmeldung. Ergebnis in etwa 60 Sekunden.",
  },
  upload: {
    tabFile: "Datei hochladen",
    tabText: "Text einfügen",
    dropTitle: "Angebot hierher ziehen",
    dropHint: "PDF, JPG oder PNG, max. 4 MB",
    chooseFile: "Datei auswählen",
    pasteLabel: "Text deines Angebots",
    pastePlaceholder:
      "Kopiere den Text deines Angebots hierher: Positionen, Preise, Zahlungsbedingungen …",
    pasteHint: "Am privatesten: Lass Name und Adresse deines Kunden einfach weg.",
    pasteCounter: "{count} / {max} Zeichen",
    or: "oder",
    tryExample: "Beispiel-Angebot ansehen",
    tryExampleHint: "Ohne Upload und ohne API-Key",
    privacyNote:
      "Wir speichern weder deine Datei noch deinen API-Key. Zur Analyse geht das Angebot an den KI-Anbieter, den du wählst.",
    redactionHint:
      "Tipp: Schwärze Name und Adresse deines Kunden vor dem Upload. Für die Prüfung brauchst du sie nicht.",
    privacyDetailsLink: "Was passiert mit meinen Daten?",
    privacyDetails: [
      "Wir speichern deine Datei nicht und schreiben sie nicht in Logs.",
      "Das Angebot wird über die API an den gewählten KI-Anbieter gesendet. Es gelten dessen API-Bedingungen.",
      "Die KI ist angewiesen, persönliche Kundendaten im Report durch [Kunde] zu ersetzen. Garantiert ist das nicht: Schwärze sie im Zweifel vorher.",
      "Am privatesten: Text einfügen und den Kundennamen weglassen.",
    ],
    marketLabel: "Rechtsraum",
    markets: { DE: "Deutschland", UK: "Vereinigtes Königreich" },
    providerLabel: "KI-Anbieter",
    providers: { claude: "Claude (Anthropic)", gemini: "Gemini (Google)" },
    analyze: "Angebot prüfen",
    replaceFile: "Andere Datei",
    imageCompressed: "Das Bild wurde für den Upload verkleinert.",
  },
  keyDialog: {
    title: "Deinen API-Key eintragen",
    intro:
      "Dieser Prototyp läuft mit deinem eigenen KI-Zugang. Trage einen API-Key von Anthropic (Claude) oder Google (Gemini) ein.",
    keyLabel: "API-Key",
    keyPlaceholder: { claude: "sk-ant-…", gemini: "Dein Gemini-API-Key" },
    getKeyLink: {
      claude: "Key bei Anthropic erstellen",
      gemini: "Key bei Google AI Studio erstellen",
    },
    getKeyUrl: {
      claude: "https://platform.claude.com/settings/keys",
      gemini: "https://aistudio.google.com/apikey",
    },
    storageNote:
      "Der Key wird nur in diesem Browser-Tab gespeichert und bei jeder Prüfung über unseren Server an den KI-Anbieter weitergegeben. Wir speichern ihn nicht und schreiben ihn nicht in Logs.",
    costNote:
      "Die Kosten trägt dein KI-Konto. Eine Analyse kostet meist nur wenige Cent, je nach Anbieter und Modell.",
    geminiNote:
      "Hinweis zu Gemini: Mit einem kostenlosen Key (Free Tier) reicht das Kontingent oft nur für wenige Prüfungen. Danach bricht die Analyse ab, bis Google das Limit zurücksetzt. Außerdem darf Google Eingaben im Free Tier zur Verbesserung seiner Dienste nutzen. Für zuverlässige Tests aktiviere die Abrechnung in Google AI Studio oder nutze einen Claude-Key.",
    save: "Speichern und prüfen",
    cancel: "Abbrechen",
    remove: "Key entfernen",
    invalidFormat: "Das sieht nicht wie ein gültiger Key für {provider} aus.",
    useExampleInstead: "Lieber erst das Beispiel ansehen",
    showKey: "Key anzeigen",
    hideKey: "Key verbergen",
  },
  analyzing: {
    title: "Dein Angebot wird geprüft",
    steps: [
      "Angebot lesen",
      "Wichtige Angaben prüfen",
      "Leistungen und Preise bewerten",
      "Verbesserungen formulieren",
    ],
    slowHint: "Längere Angebote brauchen etwas mehr Zeit.",
  },
  scan: {
    sidebarLabel: "Angebots-Check",
    reading: "Angebot wird gelesen …",
    pageDetected: "1 Seite erkannt",
    pagesDetected: "{count} Seiten erkannt",
    charactersDetected: "{count} Zeichen erkannt",
    analysingLabel: "Analysiere …",
    cancel: "Abbrechen",
    pastedTextName: "Eingefügter Text",
    reportEyebrow: "Dein persönlicher Report",
    done: "Fertig",
  },
  report: {
    title: "Dein Angebots-Check",
    scoreLabel: "Angebots-Score",
    outOf: "von 100",
    levels: { top: "Top", good: "Gut", needsWork: "Ausbaufähig", critical: "Kritisch" },
    grade: {
      good: {
        headline: "Starkes Angebot",
        text: "Dein Angebot ist solide. Mit ein paar Änderungen überzeugt es noch mehr.",
      },
      fair: {
        headline: "Da geht noch mehr",
        text: "Einige Punkte kosten dich Vertrauen oder Geld. Die wichtigsten stehen ganz oben.",
      },
      poor: {
        headline: "Hier riskierst du Aufträge",
        text: "Wichtiges fehlt oder ist unklar. Kunden vergleichen und nehmen oft das Angebot, das sie besser verstehen.",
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
    topIssuesTitle: "Deine teuersten Schwächen",
    topIssuesIntro: "Hier verlierst du die meisten Punkte. Fang damit an.",
    categoriesTitle: "Alle Prüfpunkte",
    categories: {
      completeness: {
        name: "Vollständigkeit",
        description: "Stehen alle wichtigen Angaben im Angebot?",
      },
      clarity: {
        name: "Klarheit der Leistung",
        description: "Weiß der Kunde genau, was er bekommt?",
      },
      pricing: {
        name: "Preis und Zahlung",
        description: "Sind Preise und Zahlungsbedingungen klar und fair abgesichert?",
      },
      protection: {
        name: "Absicherung",
        description: "Schützt dich das Angebot vor Streit und unbezahlten Mehrkosten?",
      },
      impression: {
        name: "Wirkung beim Kunden",
        description: "Wirkt das Angebot professionell und macht es die Zusage leicht?",
      },
    },
    status: { ok: "Passt", weak: "Schwach", missing: "Fehlt", na: "Nicht relevant" },
    basis: {
      "LAW-QUOTE": "Gesetzlich geregelt",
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
      word: "Dein Angebot kommt aus Word. In plancraft baust du Angebote mit eigenen Vorlagen und Nummernkreisen, ohne jedes Mal neu zu formatieren.",
      excel:
        "Dein Angebot kommt aus Excel. In plancraft stellst du Angebote per Drag-and-drop zusammen und kalkulierst mit der Tiefenkalkulation direkt im Angebot.",
      libreoffice:
        "Dein Angebot kommt aus LibreOffice. In plancraft baust du Angebote mit eigenen Vorlagen und Nummernkreisen.",
      pages:
        "Dein Angebot kommt aus Pages. plancraft läuft auch auf deinem Mac und iOS-Gerät, mit eigenen Vorlagen für deine Angebote.",
      "google-docs":
        "Dein Angebot kommt aus Google Docs. In plancraft nutzt du eigene Vorlagen und Nummernkreise und erstellst Angebote per Drag-and-drop.",
      "trade-software":
        "Du nutzt schon eine Handwerkersoftware. Teste in 7 Tagen, wie schnell dein Angebot in plancraft steht.",
      scanner:
        "Dein Angebot ist ein Scan oder Foto. In plancraft erstellst du es digital, mit Vorlagen und Stammdaten.",
      unknown:
        "In plancraft erstellst du Angebote mit eigenen Vorlagen und Stammdaten, per Drag-and-drop oder mit KI-Entwurf.",
    },
    sourceDemo: "Beispiel-Ergebnis für ein erfundenes Angebot",
    sourceAi: "Analysiert mit {model}",
    print: "Report drucken / als PDF",
    startOver: "Anderes Angebot prüfen",
    ctaTitle: "Dieses Angebot in plancraft neu aufbauen",
    ctaText:
      "Übernimm die Verbesserungen in ein sauberes Angebot. plancraft hilft dir mit Vorlagen, Stammdaten und einem KI-Entwurf.",
    ctaButton: "7 Tage kostenlos testen",
    ctaSubline: "Ohne Zahlungsinfo. Jederzeit kündbar.",
  },
  errors: {
    NO_FILE: "Wähle eine Datei aus oder füge den Text deines Angebots ein.",
    TEXT_TOO_SHORT: "Der Text ist zu kurz für eine Prüfung. Füge das ganze Angebot ein.",
    TEXT_TOO_LONG: "Der Text ist zu lang. Erlaubt sind maximal 20.000 Zeichen.",
    UNSUPPORTED_TYPE: "Dieser Dateityp geht nicht. Lade eine PDF-, JPG- oder PNG-Datei hoch.",
    FILE_TOO_LARGE: "Die Datei ist zu groß. Erlaubt sind maximal 4 MB.",
    BAD_REQUEST: "Die Anfrage war unvollständig. Bitte versuche es noch einmal.",
    NO_KEY: "Für eigene Angebote brauchst du in diesem Prototyp einen API-Key.",
    NOT_A_QUOTE: "Das sieht nicht nach einem Angebot aus.",
    TOO_MANY_REQUESTS: "Zu viele Prüfungen in kurzer Zeit. Warte bitte eine Minute.",
    INVALID_KEY: "Dein API-Key wurde abgelehnt. Prüfe ihn bitte.",
    NO_CREDIT: "Auf deinem KI-Konto ist kein Guthaben mehr.",
    FREE_TIER_LIMIT:
      "Das kostenlose Kontingent deines Gemini-Keys ist aufgebraucht. Warte ein paar Minuten (oder bis morgen), aktiviere die Abrechnung in Google AI Studio oder nutze einen Claude-Key.",
    RATE_LIMITED: "Der KI-Anbieter bremst gerade. Versuche es gleich noch einmal.",
    OVERLOADED: "Der KI-Anbieter ist gerade überlastet. Versuche es gleich noch einmal.",
    BLOCKED: "Der KI-Anbieter hat die Analyse abgelehnt.",
    TIMEOUT: "Die Analyse hat zu lange gedauert. Versuche es bitte noch einmal.",
    BAD_RESPONSE: "Die KI hat kein brauchbares Ergebnis geliefert. Versuche es bitte noch einmal.",
    UNKNOWN: "Etwas ist schiefgelaufen. Versuche es bitte noch einmal.",
    generic: "Etwas ist schiefgelaufen. Versuche es bitte noch einmal.",
    network: "Keine Verbindung. Prüfe bitte dein Internet.",
    retry: "Erneut versuchen",
    useExample: "Beispiel ansehen",
  },
  faq: {
    title: "Häufige Fragen",
    items: [
      {
        q: "Was prüft der Angebots-Check?",
        a: "Die KI geht eine feste Checkliste mit fünf Bereichen durch: Vollständigkeit, Klarheit der Leistung, Preis und Zahlung, Absicherung und Wirkung beim Kunden. Dazu gehören zum Beispiel Gültigkeitsdauer, genaue Leistungsbeschreibung, Zahlungsbedingungen und Hinweise zu Mehrkosten. Zu jedem Punkt siehst du die passende Stelle aus deinem Angebot und eine Formulierung zum Übernehmen.",
      },
      {
        q: "Wie entsteht der Score?",
        a: "Jeder Prüfpunkt hat ein Gewicht, je nachdem, wie viel er dich im Ernstfall kosten kann. „Passt“ gibt die volle Punktzahl, „Schwach“ die halbe, „Fehlt“ null. Prüfpunkte, die für dein Angebot nicht passen, zählen nicht mit. Aus allen Punkten ergibt sich ein Wert von 0 bis 100.",
      },
      {
        q: "Was passiert mit meinen Daten?",
        a: "Wir speichern weder deine Datei noch deinen API-Key. Das Angebot wird über die API an den KI-Anbieter geschickt, den du gewählt hast. Dessen API-Bedingungen gelten, prüfe sie bitte. Bei manchen kostenlosen Kontingenten, etwa bei Gemini, dürfen Eingaben zur Verbesserung der Dienste genutzt werden. Die KI ist angewiesen, persönliche Kundendaten im Report durch [Kunde] zu ersetzen. Garantiert ist das nicht: Schwärze sie im Zweifel vorher. Am privatesten ist es, den Text ohne Kundennamen einzufügen.",
      },
      {
        q: "Warum brauche ich einen API-Key?",
        a: "Das hier ist ein Konzept-Prototyp ohne eigenen KI-Zugang. Du nutzt deshalb deinen eigenen Key von Anthropic (Claude) oder Google (Gemini). Er wird nur in deinem Browser-Tab gespeichert und bei jeder Prüfung über unseren Server an den KI-Anbieter weitergegeben, wir speichern oder protokollieren ihn nicht. In einer fertigen Version stellt plancraft den KI-Zugang, du brauchst dann keinen eigenen Key. Das Beispiel-Angebot geht auch ohne Key.",
      },
      {
        q: "Ist das eine Rechtsberatung?",
        a: "Nein. Der Check ist eine automatische Einschätzung und keine Rechts- oder Steuerberatung. Für Angebote gibt es in Deutschland nur wenige feste Vorgaben, vieles ist bewährte Praxis. Die KI kann sich irren, prüfe jeden Vorschlag, bevor du ihn übernimmst. Bei rechtlichen Fragen hilft dir deine Handwerkskammer oder ein Anwalt.",
      },
      {
        q: "Welche Dateien kann ich prüfen lassen?",
        a: "Du kannst PDF, JPG und PNG bis 4 MB hochladen, auch ein Foto oder einen Scan. Alternativ fügst du den Text deines Angebots direkt ein, das geht am schnellsten. Große Bilder verkleinert dein Browser vor dem Upload.",
      },
      {
        q: "Funktioniert das für mein Gewerk?",
        a: "Der Check ist für Handwerksangebote gemacht, vom Maler bis zum Elektriker. Die KI erkennt dein Gewerk selbst und prüft, was für dein Angebot und deinen Kundentyp passt. Sehr spezielle Angebote, etwa mit langen Leistungsverzeichnissen, kann sie nur grob bewerten.",
      },
    ],
  },
  ctaBand: {
    title: "Bessere Angebote. Schneller geschrieben.",
    text: "Mit plancraft erstellst du Angebote und Rechnungen an einem Ort. Teste es direkt für 7 Tage kostenlos.",
    button: "plancraft kostenlos testen",
  },
  footer: {
    disclaimer:
      "Der Angebots-Check ist eine automatische Einschätzung und keine Rechts- oder Steuerberatung.",
    prototypeNote: "Konzept-Prototyp. Kein offizielles plancraft-Produkt.",
    privacy: "Wir speichern weder Dateien noch API-Keys.",
  },
};

const en: Dictionary = {
  meta: {
    title: "Quote Check for Tradespeople: Does Your Quote Win the Job?",
    description:
      "Upload your quote and see in about a minute what is missing, what is unclear and what could cost you jobs. Free, no sign-up.",
  },
  nav: {
    prototypeBadge: "Concept prototype",
    cta: "Start free trial",
    switchLanguage: "Deutsch",
  },
  hero: {
    eyebrow: "AI quote check for tradespeople",
    title: "Does your quote win the job, or lose it?",
    subtitle:
      "Upload your quote or paste the text. The AI checks what is missing, what is unclear and where you are not protected. For every weakness you get wording you can paste straight in.",
    trustLine: "Free. No sign-up. Result in about 60 seconds.",
  },
  upload: {
    tabFile: "Upload file",
    tabText: "Paste text",
    dropTitle: "Drop your quote here",
    dropHint: "PDF, JPG or PNG, max. 4 MB",
    chooseFile: "Choose file",
    pasteLabel: "Text of your quote",
    pastePlaceholder:
      "Paste the text of your quote here: line items, prices, payment terms …",
    pasteHint: "Most private: leave out your customer's name and address.",
    pasteCounter: "{count} / {max} characters",
    or: "or",
    tryExample: "See an example quote",
    tryExampleHint: "No upload, no API key",
    privacyNote:
      "We do not store your file or your API key. To analyse it, the quote is sent to the AI provider you choose.",
    redactionHint:
      "Tip: black out your customer's name and address before uploading. The check does not need them.",
    privacyDetailsLink: "What happens to my data?",
    privacyDetails: [
      "We do not store your file and do not write it to logs.",
      "The quote is sent to the AI provider you choose through its API. Its API terms apply.",
      "The AI is instructed to replace customer personal data in the report with [Customer]. This is not guaranteed, so black it out first if in doubt.",
      "Most private: paste the text and leave out the customer's name.",
    ],
    marketLabel: "Country rules",
    markets: { DE: "Germany", UK: "United Kingdom" },
    providerLabel: "AI provider",
    providers: { claude: "Claude (Anthropic)", gemini: "Gemini (Google)" },
    analyze: "Check my quote",
    replaceFile: "Other file",
    imageCompressed: "The image was resized for upload.",
  },
  keyDialog: {
    title: "Enter your API key",
    intro:
      "This prototype runs on your own AI access. Enter an API key from Anthropic (Claude) or Google (Gemini).",
    keyLabel: "API key",
    keyPlaceholder: { claude: "sk-ant-…", gemini: "Your Gemini API key" },
    getKeyLink: {
      claude: "Create a key at Anthropic",
      gemini: "Create a key at Google AI Studio",
    },
    getKeyUrl: {
      claude: "https://platform.claude.com/settings/keys",
      gemini: "https://aistudio.google.com/apikey",
    },
    storageNote:
      "The key is kept in this browser tab only and is passed through our server to the AI provider with each check. We do not store it or write it to logs.",
    costNote:
      "Your AI account pays for the usage. A check usually costs just a few pence, depending on provider and model.",
    geminiNote:
      "Note on Gemini: with a free key (free tier) the quota often covers only a few checks. After that the check fails until Google resets the limit. Google may also use free-tier inputs to improve its services. For reliable testing, enable billing in Google AI Studio or use a Claude key.",
    save: "Save and check",
    cancel: "Cancel",
    remove: "Remove key",
    invalidFormat: "That does not look like a valid {provider} key.",
    useExampleInstead: "See the example first instead",
    showKey: "Show key",
    hideKey: "Hide key",
  },
  analyzing: {
    title: "Checking your quote",
    steps: [
      "Reading your quote",
      "Checking the key details",
      "Rating the work and prices",
      "Writing improvements",
    ],
    slowHint: "Longer quotes take a little more time.",
  },
  scan: {
    sidebarLabel: "Quote Check",
    reading: "Reading your quote …",
    pageDetected: "1 page detected",
    pagesDetected: "{count} pages detected",
    charactersDetected: "{count} characters detected",
    analysingLabel: "Analysing …",
    cancel: "Cancel",
    pastedTextName: "Pasted text",
    reportEyebrow: "Your personal report",
    done: "Done",
  },
  report: {
    title: "Your Quote Check",
    scoreLabel: "Quote score",
    outOf: "out of 100",
    levels: { top: "Excellent", good: "Good", needsWork: "Needs work", critical: "Critical" },
    grade: {
      good: {
        headline: "Strong quote",
        text: "Your quote is solid. A few changes will make it even more convincing.",
      },
      fair: {
        headline: "Room to improve",
        text: "Some points cost you trust or money. The most important ones are at the top.",
      },
      poor: {
        headline: "You are risking jobs here",
        text: "Important details are missing or unclear. Customers compare quotes and often pick the one they understand best.",
      },
    },
    summaryTitle: "Summary",
    tradeLabel: "Trade",
    customerTypeLabel: "Customer",
    customerTypes: {
      private: "Private customer",
      business: "Business customer",
      unknown: "not clear",
    },
    topIssuesTitle: "Your costliest weaknesses",
    topIssuesIntro: "These lose you the most points. Start here.",
    categoriesTitle: "All checks",
    categories: {
      completeness: {
        name: "Completeness",
        description: "Are all the important details in the quote?",
      },
      clarity: {
        name: "Clarity of the work",
        description: "Does the customer know exactly what they get?",
      },
      pricing: {
        name: "Price and payment",
        description: "Are prices and payment terms clear and sensibly protected?",
      },
      protection: {
        name: "Protection",
        description: "Does the quote protect you from disputes and unpaid extras?",
      },
      impression: {
        name: "Impression on the customer",
        description: "Does the quote look professional and make it easy to say yes?",
      },
    },
    status: { ok: "OK", weak: "Weak", missing: "Missing", na: "Not relevant" },
    basis: {
      "LAW-QUOTE": "Covered by law",
      "LAW-RELATED": "Legally relevant",
      "BEST-PRACTICE": "Best practice",
    },
    evidenceLabel: "In your quote",
    noEvidence: "Not found",
    whyLabel: "Why it matters",
    suggestionLabel: "How to improve it",
    fixExampleLabel: "Wording to paste in",
    copy: "Copy",
    copied: "Copied",
    showAll: "Show all {count} checks",
    showLess: "Show less",
    rewriteTitle: "Before / after",
    rewriteIntro: "Your weakest passage, reworded:",
    before: "Before",
    after: "After",
    producerLine: "Created with: {tool}",
    producerPitch: {
      word: "Your quote comes from Word. In plancraft you build quotes with your own templates and quote numbering, without reformatting every time.",
      excel:
        "Your quote comes from Excel. In plancraft you put quotes together by drag and drop and calculate in detail right inside the quote.",
      libreoffice:
        "Your quote comes from LibreOffice. In plancraft you build quotes with your own templates and quote numbering.",
      pages:
        "Your quote comes from Pages. plancraft also works on your Mac and iOS device, with your own templates for quotes.",
      "google-docs":
        "Your quote comes from Google Docs. In plancraft you use your own templates and quote numbering and build quotes by drag and drop.",
      "trade-software":
        "You already use trade software. Start a free trial and see how fast your quote is done in plancraft.",
      scanner:
        "Your quote is a scan or photo. In plancraft you create it digitally, with templates and your saved materials and services.",
      unknown:
        "In plancraft you create quotes with your own templates and saved materials and services, by drag and drop or with an AI draft.",
    },
    sourceDemo: "Example result for a made-up quote",
    sourceAi: "Analysed with {model}",
    print: "Print report / save as PDF",
    startOver: "Check another quote",
    ctaTitle: "Rebuild this quote in plancraft",
    ctaText:
      "Put the improvements into a clean quote. plancraft helps with templates, saved materials and services, and an AI draft.",
    ctaButton: "Start free trial",
    ctaSubline: "Free, no-obligation trial.",
  },
  errors: {
    NO_FILE: "Choose a file or paste the text of your quote.",
    TEXT_TOO_SHORT: "The text is too short to check. Paste the whole quote.",
    TEXT_TOO_LONG: "The text is too long. The limit is 20,000 characters.",
    UNSUPPORTED_TYPE: "That file type does not work. Upload a PDF, JPG or PNG file.",
    FILE_TOO_LARGE: "The file is too large. The limit is 4 MB.",
    BAD_REQUEST: "The request was incomplete. Please try again.",
    NO_KEY: "To check your own quote, this prototype needs an API key.",
    NOT_A_QUOTE: "That does not look like a quote.",
    TOO_MANY_REQUESTS: "Too many checks in a short time. Please wait a minute.",
    INVALID_KEY: "Your API key was rejected. Please check it.",
    NO_CREDIT: "Your AI account has run out of credit.",
    FREE_TIER_LIMIT:
      "Your Gemini key's free quota is used up. Wait a few minutes (or until tomorrow), enable billing in Google AI Studio or use a Claude key.",
    RATE_LIMITED: "The AI provider is slowing requests down. Please try again shortly.",
    OVERLOADED: "The AI provider is overloaded right now. Please try again shortly.",
    BLOCKED: "The AI provider declined to analyse this.",
    TIMEOUT: "The check took too long. Please try again.",
    BAD_RESPONSE: "The AI did not return a usable result. Please try again.",
    UNKNOWN: "Something went wrong. Please try again.",
    generic: "Something went wrong. Please try again.",
    network: "No connection. Please check your internet.",
    retry: "Try again",
    useExample: "See the example",
  },
  faq: {
    title: "Frequently asked questions",
    items: [
      {
        q: "What does the Quote Check look at?",
        a: "The AI works through a fixed checklist in five areas: completeness, clarity of the work, price and payment, protection of your business, and the impression on the customer. That includes things like validity period, a precise description of the work, payment terms and notes on extra costs. For each point you see the matching passage from your quote and wording you can paste in.",
      },
      {
        q: "How is the score worked out?",
        a: "Each check carries a weight, based on how much it can cost you if it goes wrong. OK earns full points, weak earns half, missing earns none. Checks that do not apply to your quote are left out. All of this adds up to a score from 0 to 100.",
      },
      {
        q: "What happens to my data?",
        a: "We do not store your file or your API key. The quote is sent through the API to the AI provider you chose, and its API terms apply, so please read them. With some free tiers, such as Gemini's, inputs may be used to improve the provider's services. The AI is instructed to replace customer personal data in the report with [Customer]. This is not guaranteed, so black it out first if in doubt. The most private option is to paste the text without the customer's name.",
      },
      {
        q: "Why do I need an API key?",
        a: "This is a concept prototype without its own AI access, so it runs on your own key from Anthropic (Claude) or Google (Gemini). The key is kept in your browser tab only and is passed through our server to the AI provider with each check. We do not store or log it. In a finished version plancraft would provide the AI access, so you would not need a key. The example quote works without a key.",
      },
      {
        q: "Is this legal advice?",
        a: "No. The check is an automated assessment, not legal or tax advice. Much of what makes a quote strong is good practice rather than a fixed legal requirement. The AI can be wrong, so review every suggestion before you use it. For legal questions, ask a solicitor or your trade body.",
      },
      {
        q: "Which files can I check?",
        a: "You can upload PDF, JPG and PNG files up to 4 MB, including a photo or a scan. Or you paste the text of your quote, which is the quickest way. Large images are resized in your browser before upload.",
      },
      {
        q: "Does it work for my trade?",
        a: "The check is built for quotes from trade businesses, from painters to electricians. The AI recognises your trade itself and checks what fits your quote and your type of customer. Very specialised quotes, such as long bills of quantities, it can only rate roughly.",
      },
    ],
  },
  ctaBand: {
    title: "Better quotes. Written faster.",
    text: "With plancraft you create quotes and invoices in one place. Start your free, no-obligation trial.",
    button: "Start free trial",
  },
  footer: {
    disclaimer:
      "The Quote Check is an automated assessment and not legal or tax advice.",
    prototypeNote: "Concept prototype. Not an official plancraft product.",
    privacy: "We do not store files or API keys.",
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
