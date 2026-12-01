import { buildReport } from "./report";
import type {
  AiAnalysis,
  AiItemAssessment,
  ItemStatus,
  Locale,
  ProducerInfo,
  QuoteReport,
} from "./types";

/**
 * The sample quote (public/beispiel-angebot.pdf, a fictional painting
 * business, market DE) with a stored AiAnalysis per locale, turned into a
 * report with buildReport(..., { source: "demo", model: null }).
 * Must work without any API key or network access. Browser-safe: no Node APIs.
 */
export const DEMO_PDF_PATH = "/beispiel-angebot.pdf";
export const DEMO_FILE_NAME = "beispiel-angebot.pdf";

/** ISO date of the stored demo result. Fixed so the demo is reproducible. */
export const DEMO_CREATED_AT = "2026-12-01T09:00:00.000Z";

/** What readProducer() returns for the sample PDF (kept constant here). */
export const DEMO_PRODUCER: ProducerInfo = {
  creator: "Microsoft® Word für Microsoft 365",
  producer: "Microsoft® Word für Microsoft 365",
  tool: "word",
  label: "Microsoft Word",
};

// ---------------------------------------------------------------------------
// Sample quote content. Single source of truth for the PDF generator
// (scripts/make-sample-pdf.ts) and for the evidence tests. All fictional.
// ---------------------------------------------------------------------------

export const SAMPLE_QUOTE = {
  letterhead: [
    "Malerbetrieb Mustermann GmbH",
    "Musterstraße 1, 12345 Musterstadt",
    "Tel. 01234 567890 | info@malerbetrieb-mustermann.example",
    "Amtsgericht Musterstadt, HRB 00000 | Geschäftsführer: Max Mustermann",
  ],
  customer: ["Frau Erika Beispiel", "Beispielweg 5", "12345 Musterstadt"],
  dateLine: "Musterstadt, 01.12.2026",
  title: "KOSTENVORANSCHLAG / ANGEBOT Nr. 2026-0142",
  object:
    "Objekt: Renovierung 3-Zimmer-Wohnung, 2. OG links, ca. 72 m² Wohnfläche",
  salutation: "Sehr geehrte Frau Beispiel,",
  intro:
    "vielen Dank für Ihre Anfrage und das Gespräch bei der Besichtigung in Ihrer Wohnung am 28.11.2026. Gerne unterbreiten wir Ihnen folgendes Angebot:",
  tableHeader: ["Pos.", "Leistung", "Menge", "Einheit", "EP netto", "GP netto"],
  rows: [
    ["1", "Abdeck- und Schutzarbeiten", "1", "psch.", "180,00", "180,00"],
    ["2", "Wände streichen (Dispersionsfarbe weiß)", "215", "m²", "8,50", "1.827,50"],
    ["3", "Decken streichen", "68", "m²", "7,50", "510,00"],
    ["4", "Türen und Zargen lackieren", "6", "Stk.", "65,00", "390,00"],
    ["5", "Heizkörper lackieren", "5", "Stk.", "28,00", "140,00"],
    ["6", "Anfahrt und Entsorgung", "1", "psch.", "60,00", "60,00"],
  ],
  totals: [
    ["Angebotssumme netto", "3.107,50 EUR"],
    ["zzgl. 19 % MwSt.", "590,43 EUR"],
  ],
  paragraphs: [
    "Alle Preise sind Circa-Preise, Änderungen vorbehalten.",
    "Zusatzarbeiten werden nach Aufwand abgerechnet.",
    "Zahlungsbedingungen: 50 % Anzahlung bei Auftragserteilung, der Rest sofort nach Fertigstellung ohne Abzug.",
    "Arbeitsbeginn und Dauer nach Absprache.",
    "Gewährleistung: 6 Monate auf alle ausgeführten Arbeiten.",
    "Den Auftrag können Sie uns heute direkt vor Ort durch Ihre Unterschrift erteilen. Wir würden uns freuen, für Sie tätig zu werden.",
  ],
  closing: ["Mit freundlichen Grüßen", "Max Mustermann"],
  signature: [
    "Auftrag erteilt: ______________________   Datum: ____________",
    "(Unterschrift Auftraggeber)",
  ],
} as const;

/** The quote as plain text, the way an AI would read it from the PDF. */
export function sampleQuoteText(): string {
  const q = SAMPLE_QUOTE;
  return [
    ...q.letterhead,
    "",
    ...q.customer,
    "",
    q.dateLine,
    "",
    q.title,
    "",
    q.object,
    "",
    q.salutation,
    "",
    q.intro,
    "",
    q.tableHeader.join(" "),
    ...q.rows.map((r) => r.join(" ")),
    "",
    ...q.totals.map((t) => t.join(" ")),
    "",
    ...q.paragraphs,
    "",
    ...q.closing,
    "",
    ...q.signature,
  ].join("\n");
}

// ---------------------------------------------------------------------------
// Stored AI answers (as a careful model would give them for market DE)
// ---------------------------------------------------------------------------

interface Entry {
  status: ItemStatus;
  /** Verbatim from the sample quote (German), or null. */
  evidence: string | null;
  de: { finding: string; suggestion: string | null };
  en: { finding: string; suggestion: string | null };
}

const ENTRIES: Record<string, Entry> = {
  sender_identity_de: {
    status: "ok",
    evidence:
      "Amtsgericht Musterstadt, HRB 00000 | Geschäftsführer: Max Mustermann",
    de: {
      finding:
        "Firma mit Rechtsform, Anschrift, Telefon, E-Mail, Registergericht, HRB-Nummer und Geschäftsführer sind angegeben.",
      suggestion: null,
    },
    en: {
      finding:
        "Legal name with legal form, address, phone, email, registry court, registry number and managing director are all given.",
      suggestion: null,
    },
  },
  customer_object_site: {
    status: "ok",
    evidence:
      "Objekt: Renovierung 3-Zimmer-Wohnung, 2. OG links, ca. 72 m² Wohnfläche",
    de: {
      finding:
        "Kunde ist adressiert, das Objekt ist mit Lage und Fläche klar beschrieben.",
      suggestion: null,
    },
    en: {
      finding:
        "The customer is addressed and the job site is clearly described with location and floor area.",
      suggestion: null,
    },
  },
  quote_date_ref: {
    status: "ok",
    evidence: "KOSTENVORANSCHLAG / ANGEBOT Nr. 2026-0142",
    de: {
      finding: "Ausstellungsdatum 01.12.2026 und Angebotsnummer sind vorhanden.",
      suggestion: null,
    },
    en: {
      finding: "Issue date 01.12.2026 and a quote number are present.",
      suggestion: null,
    },
  },
  scope_description: {
    status: "weak",
    evidence: "Wände streichen (Dispersionsfarbe weiß)",
    de: {
      finding:
        "Die Positionen nennen nur das Gewerk, nicht Vorarbeiten, Grundierung oder Anzahl der Anstriche.",
      suggestion:
        "Beschreibe pro Position, was genau passiert: Risse spachteln, grundieren, zweimal streichen, und in welchen Räumen.",
    },
    en: {
      finding:
        "The line items name only the trade, not preparation, priming or the number of coats.",
      suggestion:
        "Describe per item what exactly is done: fill cracks, prime, two coats, and in which rooms.",
    },
  },
  quantities_units: {
    status: "ok",
    evidence: "Decken streichen 68 m² 7,50 510,00",
    de: {
      finding:
        "Menge, Einheit und Einzelpreis stehen bei jeder Position, Pauschalen nur bei Abdeckung und Anfahrt.",
      suggestion: null,
    },
    en: {
      finding:
        "Quantity, unit and unit price are shown for every item, lump sums only for protection and travel.",
      suggestion: null,
    },
  },
  exclusions_assumptions: {
    status: "missing",
    evidence: null,
    de: {
      finding:
        "Es steht nirgends, was nicht enthalten ist oder welchen Zustand der Wände das Angebot voraussetzt.",
      suggestion:
        "Ergänze: \"Nicht enthalten: Möbel rücken, Tapeten entfernen, Schimmelsanierung. Annahme: tragfähiger, trockener Untergrund.\"",
    },
    en: {
      finding:
        "Nothing states what is not included or what condition of the walls the price assumes.",
      suggestion:
        "Add: \"Not included: moving furniture, removing wallpaper, mould remediation. Assumption: sound, dry substrate.\"",
    },
  },
  materials_spec: {
    status: "weak",
    evidence: "Wände streichen (Dispersionsfarbe weiß)",
    de: {
      finding:
        "Nur \"Dispersionsfarbe weiß\" ohne Qualitätsklasse, Produkt oder Hinweis, ob das Material im Preis enthalten ist.",
      suggestion:
        "Nenne Nassabrieb- und Deckkraftklasse oder das Produkt und schreibe dazu \"Material inklusive\".",
    },
    en: {
      finding:
        "Only \"Dispersionsfarbe weiß\" (white emulsion) with no quality class, product or note whether materials are included.",
      suggestion:
        "Name the wet scrub and opacity class or the product and add \"materials included\".",
    },
  },
  execution_timeline: {
    status: "weak",
    evidence: "Arbeitsbeginn und Dauer nach Absprache.",
    de: {
      finding: "Weder Starttermin noch Dauer sind genannt, nur \"nach Absprache\".",
      suggestion:
        "Schreibe einen Starttermin oder ein Zeitfenster und die Dauer in Arbeitstagen hin, plus was den Termin verschiebt.",
    },
    en: {
      finding: "Neither start date nor duration is given, only \"by arrangement\".",
      suggestion:
        "Write a start date or window and the duration in working days, plus what would shift it.",
    },
  },
  binding_status: {
    status: "weak",
    evidence: "Alle Preise sind Circa-Preise, Änderungen vorbehalten.",
    de: {
      finding:
        "Die Überschrift nennt Kostenvoranschlag und Angebot, der Text \"Circa-Preise, Änderungen vorbehalten\", gleichzeitig soll der Kunde vor Ort unterschreiben.",
      suggestion:
        "Entscheide dich: \"Verbindliches Festpreisangebot für den beschriebenen Leistungsumfang\" oder klar als unverbindliche Schätzung.",
    },
    en: {
      finding:
        "The heading says estimate and quote, the body says \"approximate prices, subject to change\", yet the customer is asked to sign on site.",
      suggestion:
        "Decide: \"Binding fixed-price quote for the scope described\" or clearly label it a non-binding estimate.",
    },
  },
  gross_price_consumer_de: {
    status: "missing",
    evidence: "Angebotssumme netto 3.107,50 EUR zzgl. 19 % MwSt. 590,43 EUR",
    de: {
      finding:
        "Die Kundin ist eine Privatperson, aber nur der Nettobetrag und die MwSt. stehen da, der Bruttobetrag fehlt.",
      suggestion:
        "Weise den Gesamtpreis brutto hervorgehoben aus: \"Gesamtpreis brutto (inkl. 19 % MwSt.): 3.697,93 EUR\".",
    },
    en: {
      finding:
        "The customer is a private person, but only the net amount and VAT are shown; the gross total is missing.",
      suggestion:
        "Show the gross total prominently: \"Total price incl. 19 % VAT: EUR 3,697.93\".",
    },
  },
  validity_period: {
    status: "missing",
    evidence: null,
    de: {
      finding:
        "Es gibt kein Ablaufdatum, also ist unklar, wie lange du an den Preis gebunden bist und der Kunde annehmen kann.",
      suggestion: "Schreibe: \"Dieses Angebot ist bindend bis zum 31.12.2026.\"",
    },
    en: {
      finding:
        "There is no expiry date, so it is unclear how long you are bound to the price and the customer can accept.",
      suggestion: "Write: \"This quote is valid until 31 December 2026.\"",
    },
  },
  itemised_prices: {
    status: "ok",
    evidence: "Türen und Zargen lackieren 6 Stk. 65,00 390,00",
    de: {
      finding:
        "Jede Position hat Einzel- und Gesamtpreis, die Summe steht darunter.",
      suggestion: null,
    },
    en: {
      finding: "Each item has a unit and line price, with the total below.",
      suggestion: null,
    },
  },
  payment_terms: {
    status: "weak",
    evidence:
      "Zahlungsbedingungen: 50 % Anzahlung bei Auftragserteilung, der Rest sofort nach Fertigstellung ohne Abzug.",
    de: {
      finding:
        "50 % Anzahlung vor Arbeitsbeginn ist hoch, und \"sofort\" ist kein Zahlungsziel mit Tagen.",
      suggestion:
        "Staffle in Abschläge nach Baufortschritt und nenne eine Frist: \"Rest innerhalb von 14 Tagen nach Abnahme und Rechnungserhalt\".",
    },
    en: {
      finding:
        "A 50 % advance before work starts is high, and \"immediately\" is not a payment deadline in days.",
      suggestion:
        "Split into stage payments tied to progress and set a deadline: \"balance within 14 days of completion and invoice\".",
    },
  },
  extra_work_variations: {
    status: "weak",
    evidence: "Zusatzarbeiten werden nach Aufwand abgerechnet.",
    de: {
      finding:
        "Zusatzarbeiten nach Aufwand, aber ohne Stundensatz und ohne Regel, dass der Kunde vorher zustimmt.",
      suggestion:
        "Schreibe: \"Zusatzarbeiten führen wir nur nach Ihrer Freigabe (E-Mail genügt) aus, Stundensatz 58,00 EUR netto.\"",
    },
    en: {
      finding:
        "Extra work is charged by effort, but there is no hourly rate and no rule that the customer agrees first.",
      suggestion:
        "Write: \"We carry out additional work only after your approval (email is fine), at EUR 58.00 per hour net.\"",
    },
  },
  vat_treatment_de: {
    status: "weak",
    evidence: "zzgl. 19 % MwSt. 590,43 EUR",
    de: {
      finding:
        "Satz und Betrag der MwSt. stehen da, aber es gibt keine Bruttosumme.",
      suggestion:
        "Ergänze die Zeile \"brutto 3.697,93 EUR\" direkt unter der MwSt.",
    },
    en: {
      finding: "VAT rate and amount are shown, but there is no gross total.",
      suggestion: "Add the line \"gross EUR 3,697.93\" directly below the VAT.",
    },
  },
  labour_split_35a: {
    status: "missing",
    evidence: null,
    de: {
      finding:
        "Lohn- und Materialkosten sind nicht getrennt ausgewiesen, der Kunde sieht keinen Lohnanteil.",
      suggestion:
        "Weise den Lohnanteil brutto separat aus und nenne den Steuerbonus nach § 35a EStG.",
    },
    en: {
      finding:
        "Labour and material costs are not shown separately, so the customer sees no labour share.",
      suggestion:
        "Show the labour share separately (gross) and mention the tax credit under § 35a EStG.",
    },
  },
  price_escalation: {
    status: "weak",
    evidence: "Alle Preise sind Circa-Preise, Änderungen vorbehalten.",
    de: {
      finding:
        "\"Änderungen vorbehalten\" ist eine pauschale Klausel ohne Material, Auslöser und Berechnung.",
      suggestion:
        "Setze eine kurze Bindefrist statt einer vagen Klausel oder nenne Material, Auslöser und Berechnung, in beide Richtungen.",
    },
    en: {
      finding:
        "\"Subject to change\" is a blanket clause with no material, trigger or calculation.",
      suggestion:
        "Use a short validity date instead of a vague clause, or name material, trigger and calculation, in both directions.",
    },
  },
  withdrawal_info: {
    status: "missing",
    evidence:
      "Den Auftrag können Sie uns heute direkt vor Ort durch Ihre Unterschrift erteilen.",
    de: {
      finding:
        "Der Auftrag soll vor Ort in der Wohnung unterschrieben werden, aber eine Widerrufsbelehrung mit Formular fehlt.",
      suggestion:
        "Falls du Aufträge beim Kunden zu Hause abschließt, lege die vollständige Widerrufsbelehrung mit Muster-Widerrufsformular bei.",
    },
    en: {
      finding:
        "The order is to be signed on site in the customer's home, but there is no cancellation notice with a form.",
      suggestion:
        "If you close orders at the customer's home, attach the full cancellation notice with the model withdrawal form.",
    },
  },
  early_start_consent: {
    status: "missing",
    evidence:
      "Den Auftrag können Sie uns heute direkt vor Ort durch Ihre Unterschrift erteilen.",
    de: {
      finding:
        "Es gibt keinen Satz, in dem die Kundin ausdrücklich einen Beginn vor Ablauf der Widerrufsfrist verlangt.",
      suggestion:
        "Falls du schon innerhalb von 14 Tagen beginnen willst, lass dir den Wunsch per Satz mit Unterschrift bestätigen.",
    },
    en: {
      finding:
        "There is no sentence in which the customer expressly asks for work to begin before the cancellation period ends.",
      suggestion:
        "If you want to start within 14 days, have the customer confirm the request in a signed sentence.",
    },
  },
  warranty_wording: {
    status: "weak",
    evidence: "Gewährleistung: 6 Monate auf alle ausgeführten Arbeiten.",
    de: {
      finding:
        "Die auf 6 Monate verkürzte Gewährleistung unterschreitet die gesetzliche Frist und kann gegenüber Privatkunden als vorformulierte Klausel unwirksam sein.",
      suggestion:
        "Schreibe: \"Es gelten die gesetzlichen Mängelansprüche.\" oder nenne nur eine echte Zusatzgarantie mit Bedingungen.",
    },
    en: {
      finding:
        "A warranty shortened to 6 months falls below the statutory period and can be void against private customers as a standard-terms clause.",
      suggestion:
        "Write: \"Statutory defect rights apply.\" or name only a genuine extra guarantee with its terms.",
    },
  },
  agb_vob: {
    status: "ok",
    evidence: null,
    de: {
      finding: "Es werden keine AGB oder VOB/B erwähnt, und das Angebot braucht hier keine.",
      suggestion: null,
    },
    en: {
      finding: "No general terms or VOB/B are mentioned, and none are needed here.",
      suggestion: null,
    },
  },
  acceptance_next_step: {
    status: "weak",
    evidence: "Auftrag erteilt:",
    de: {
      finding:
        "Es gibt eine Unterschriftszeile, aber keinen Ansprechpartner mit Durchwahl und keinen nächsten Schritt.",
      suggestion:
        "Ergänze: \"Ansprechpartner: Max Mustermann, Tel. 01234 567890. Nach Annahme bestätige ich den Starttermin innerhalb von 2 Werktagen.\"",
    },
    en: {
      finding:
        "There is a signature line, but no contact person with a direct line and no next step.",
      suggestion:
        "Add: \"Contact: Max Mustermann, tel. 01234 567890. After acceptance I will confirm the start date within 2 working days.\"",
    },
  },
  proof_credentials: {
    status: "missing",
    evidence: null,
    de: {
      finding: "Es gibt keinen Hinweis auf Versicherung, Meisterbetrieb, Verband oder Referenzen.",
      suggestion:
        "Nenne Meisterbetrieb und Handwerkskammer, die Betriebshaftpflicht und einen Link zu Referenzen oder Bewertungen.",
    },
    en: {
      finding: "There is no mention of insurance, master craftsman status, membership or references.",
      suggestion:
        "Name master craftsman status and chamber, your liability insurance and a link to references or reviews.",
    },
  },
  structure_options: {
    status: "weak",
    evidence: null,
    de: {
      finding:
        "Das Layout ist lesbar, aber die Summe ist nur netto hervorgehoben und es gibt keine Optionen.",
      suggestion:
        "Hebe die Gesamtsumme brutto hervor und biete Zusatzleistungen wie \"Flur streichen\" als Option außerhalb der Summe an.",
    },
    en: {
      finding:
        "The layout is readable, but only the net sum stands out and there are no options.",
      suggestion:
        "Highlight the gross total and offer extras such as \"paint hallway\" as options outside the total.",
    },
  },
};

const SUMMARY: Record<Locale, string> = {
  de: "Das Angebot ist formal sauber aufgebaut: Absender, Mengen und Einzelpreise stimmen. Es kostet dich aber Geld und Risiko, weil der Bruttopreis für die Privatkundin, Ausschlüsse, eine Bindefrist und eine Widerrufsbelehrung fehlen. Dazu kommen eine zu hohe Anzahlung und eine verkürzte Gewährleistung.",
  en: "The quote is cleanly laid out: sender details, quantities and unit prices are fine. It costs you money and adds risk because the gross price for the private customer, exclusions, a validity date and a cancellation notice are missing. A high advance payment and a shortened warranty add to it.",
};

const REWRITE: Record<Locale, NonNullable<AiAnalysis["rewrite"]>> = {
  de: {
    original: "Wände streichen (Dispersionsfarbe weiß)",
    improved:
      "Wände Wohn- und Schlafräume (215 m²): Risse und Dübellöcher spachteln, Untergrund grundieren, zweimal mit Dispersionsfarbe weiß (Nassabrieb Klasse 2) streichen, Material inklusive.",
    explanation:
      "Der Kunde sieht genau, was im Preis steckt, und du hast bei Streit über den Umfang eine Grundlage.",
  },
  en: {
    original: "Wände streichen (Dispersionsfarbe weiß)",
    improved:
      "Walls in living areas and bedrooms (215 m²): fill cracks and holes, prime, apply two coats of white vinyl matt emulsion (wet scrub class 2), materials included.",
    explanation:
      "The customer sees exactly what the price covers, and you have a basis if scope is disputed later.",
  },
};

function demoAnalysis(locale: Locale): AiAnalysis {
  const items: AiItemAssessment[] = Object.entries(ENTRIES).map(([id, e]) => ({
    id,
    status: e.status,
    evidence: e.evidence,
    finding: e[locale].finding,
    suggestion: e[locale].suggestion,
  }));
  return {
    isQuote: true,
    notQuoteReason: null,
    trade: locale === "de" ? "Maler" : "Painter",
    customerType: "private",
    summary: SUMMARY[locale],
    items,
    rewrite: REWRITE[locale],
  };
}

export function getDemoReport(locale: Locale): QuoteReport {
  return buildReport(demoAnalysis(locale), {
    market: "DE",
    locale,
    source: "demo",
    model: null,
    fileName: DEMO_FILE_NAME,
    producer: DEMO_PRODUCER,
    now: DEMO_CREATED_AT,
  });
}
