import { CATEGORY_ORDER, GRADE, STATUS_FACTOR } from "../constants";
import type {
  CategoryId,
  CategoryScore,
  ItemStatus,
  LegalBasis,
  Locale,
  QuoteReport,
  ReportItem,
} from "../types";

/**
 * Hand-written sample report (fictional painter's quote, market DE).
 * Used for visual testing and as a fallback if lib/demo.ts is unavailable.
 * The score is computed here with the rule documented in lib/constants.ts.
 */

type Pair = Record<Locale, string>;

interface Row {
  id: string;
  category: CategoryId;
  weight: 1 | 2 | 3 | 4 | 5;
  basis: LegalBasis;
  status: ItemStatus;
  title: Pair;
  why: Pair;
  fix: Pair;
  evidence: Pair | null;
  finding: Pair;
  suggestion: Pair | null;
}

const p = (de: string, en: string): Pair => ({ de, en });

const ROWS: Row[] = [
  {
    id: "sender_details",
    category: "completeness",
    weight: 5,
    basis: "LAW-QUOTE",
    status: "ok",
    title: p("Vollständige Absenderangaben", "Complete business details"),
    why: p(
      "Kunden müssen wissen, mit wem sie einen Vertrag schließen.",
      "Customers need to know exactly who they are contracting with.",
    ),
    fix: p(
      "Maler Brandt GmbH, Lindenweg 12, 20144 Hamburg, USt-IdNr. DE123456789",
      "Brandt Painting Ltd, 12 Linden Way, London N1 4AB, VAT no. GB123456789",
    ),
    evidence: p(
      "Maler Brandt GmbH · Lindenweg 12 · 20144 Hamburg · USt-IdNr. DE123456789",
      "Brandt Painting Ltd · 12 Linden Way · London N1 4AB · VAT no. GB123456789",
    ),
    finding: p(
      "Name, Anschrift und Steuernummer stehen im Briefkopf.",
      "Name, address and tax number are in the letterhead.",
    ),
    suggestion: null,
  },
  {
    id: "customer_details",
    category: "completeness",
    weight: 3,
    basis: "LAW-QUOTE",
    status: "ok",
    title: p("Kundenanschrift", "Customer address"),
    why: p(
      "Ohne Empfänger ist das Angebot nicht eindeutig zuordenbar.",
      "Without a recipient the quote cannot be tied to a specific customer.",
    ),
    fix: p(
      "Frau Anna Muster, Beispielstraße 5, 20095 Hamburg",
      "Ms Anna Sample, 5 Example Street, London E1 6AN",
    ),
    evidence: p("[Kunde]", "[Customer]"),
    finding: p("Der Empfänger ist vollständig angegeben.", "The recipient is fully stated."),
    suggestion: null,
  },
  {
    id: "quote_number_date",
    category: "completeness",
    weight: 3,
    basis: "BEST-PRACTICE",
    status: "weak",
    title: p("Angebotsnummer und Datum", "Quote number and date"),
    why: p(
      "Mit einer Nummer findest du das Angebot bei Rückfragen sofort wieder.",
      "A number lets you find the quote instantly when the customer calls back.",
    ),
    fix: p("Angebot Nr. 2026-0147 vom 12.03.2026", "Quote no. 2026-0147 dated 12 March 2026"),
    evidence: p("Angebot vom 12.03.2026", "Quote dated 12 March 2026"),
    finding: p(
      "Das Datum steht drin, eine Angebotsnummer fehlt.",
      "The date is there, but there is no quote number.",
    ),
    suggestion: p(
      "Vergib fortlaufende Nummern, damit du Angebot, Auftrag und Rechnung zuordnen kannst.",
      "Use sequential numbers so you can match quote, order and invoice.",
    ),
  },
  {
    id: "validity_period",
    category: "completeness",
    weight: 4,
    basis: "LAW-RELATED",
    status: "missing",
    title: p("Bindefrist des Angebots", "Validity period"),
    why: p(
      "Ohne Frist ist unklar, wie lange du an deine Preise gebunden bist, etwa bei steigenden Materialkosten.",
      "Without a deadline it is unclear how long you are bound to your prices, for example when material costs rise.",
    ),
    fix: p(
      "Dieses Angebot ist gültig bis zum 12.04.2026.",
      "This quote is valid until 12 April 2026.",
    ),
    evidence: null,
    finding: p(
      "Nirgends steht, wie lange das Angebot gilt.",
      "Nothing says how long the quote is valid.",
    ),
    suggestion: p(
      "Nenne ein konkretes Datum, meist 2 bis 4 Wochen, und setze es sichtbar unter den Gesamtpreis.",
      "State a concrete date, usually 2 to 4 weeks, and put it visibly under the total.",
    ),
  },
  {
    id: "execution_period",
    category: "completeness",
    weight: 4,
    basis: "BEST-PRACTICE",
    status: "weak",
    title: p("Ausführungszeitraum", "Execution period"),
    why: p(
      "Kunden planen Urlaub, Möbel und andere Handwerker um deinen Termin herum.",
      "Customers plan holidays, furniture and other trades around your dates.",
    ),
    fix: p(
      "Ausführung voraussichtlich in KW 16 bis 17, Dauer ca. 6 Arbeitstage.",
      "Work is planned for weeks 16 to 17, duration about 6 working days.",
    ),
    evidence: p("Ausführung nach Absprache", "Execution by arrangement"),
    finding: p(
      "„Nach Absprache“ nennt weder Beginn noch Dauer.",
      "\"By arrangement\" names neither start nor duration.",
    ),
    suggestion: p(
      "Gib Kalenderwochen und die geschätzte Dauer an. Das wirkt verbindlich und lässt dir trotzdem Spielraum.",
      "Give calendar weeks and the estimated duration. It feels reliable and still leaves you room.",
    ),
  },
  {
    id: "scope_description",
    category: "clarity",
    weight: 5,
    basis: "BEST-PRACTICE",
    status: "weak",
    title: p("Leistungsbeschreibung", "Description of work"),
    why: p(
      "Unklare Leistungen sind der häufigste Grund für Streit über Mehrkosten.",
      "Vague descriptions are the most common cause of disputes over extra costs.",
    ),
    fix: p(
      "Wände Wohnzimmer und Flur: Untergrund prüfen, Löcher spachteln, schleifen, Grundierung und zwei Anstriche in Weiß.",
      "Living room and hallway walls: check substrate, fill holes, sand, prime and apply two coats of white.",
    ),
    evidence: p("Wände streichen, pauschal 1.850,00 €", "Paint walls, lump sum £1,850.00"),
    finding: p(
      "Die Hauptposition ist eine einzige Pauschale ohne Arbeitsschritte.",
      "The main item is a single lump sum without work steps.",
    ),
    suggestion: p(
      "Zerlege die Pauschale in Vorarbeiten, Grundierung und Anstrich. Der Kunde sieht, was er bekommt.",
      "Break the lump sum into preparation, priming and painting so the customer sees what they get.",
    ),
  },
  {
    id: "quantities_units",
    category: "clarity",
    weight: 4,
    basis: "BEST-PRACTICE",
    status: "weak",
    title: p("Mengen und Einheiten", "Quantities and units"),
    why: p(
      "Mit Mengen kann der Kunde Angebote vergleichen, und du kannst Änderungen sauber abrechnen.",
      "Quantities let customers compare quotes and let you bill changes cleanly.",
    ),
    fix: p("Wandfläche ca. 142 m² × 13,00 €/m²", "Wall area approx. 142 m² × £13.00/m²"),
    evidence: p("1 Pauschale", "1 lump sum"),
    finding: p(
      "Nur bei den Nebenpositionen stehen Mengen, die Hauptleistung läuft als „1 Pauschale“.",
      "Only side items have quantities; the main work is \"1 lump sum\".",
    ),
    suggestion: p(
      "Rechne die Hauptposition in m² ab und nenne die Fläche.",
      "Price the main item per m² and state the area.",
    ),
  },
  {
    id: "materials_specified",
    category: "clarity",
    weight: 3,
    basis: "BEST-PRACTICE",
    status: "missing",
    title: p("Material und Farbe benannt", "Materials and paint specified"),
    why: p(
      "Wer Material nicht nennt, bekommt später den Vorwurf, billige Farbe verwendet zu haben.",
      "If you do not name the materials, you may later be accused of using cheap paint.",
    ),
    fix: p(
      "Material: Wandfarbe matt, Nassabrieb Klasse 2, Weiß, Marke nach Wahl des Betriebs.",
      "Material: matt emulsion, scrub class 2, white, brand at the contractor's discretion.",
    ),
    evidence: null,
    finding: p(
      "Es wird weder eine Farbqualität noch ein Farbton genannt.",
      "Neither a paint quality nor a colour is mentioned.",
    ),
    suggestion: p(
      "Nenne Qualitätsklasse und Farbton oder schreibe „Farbton nach Bemusterung“.",
      "State quality class and shade, or write \"shade to be agreed after sampling\".",
    ),
  },
  {
    id: "excluded_services",
    category: "clarity",
    weight: 3,
    basis: "BEST-PRACTICE",
    status: "missing",
    title: p("Nicht enthaltene Leistungen", "Exclusions"),
    why: p(
      "Was nicht im Angebot steht, erwartet der Kunde oft trotzdem, zum Beispiel das Abrücken der Möbel.",
      "Customers often assume what is not listed is included, for example moving furniture.",
    ),
    fix: p(
      "Nicht enthalten: Möbeltransport, Entsorgung alter Tapeten, Arbeiten an Decken.",
      "Not included: moving furniture, disposal of old wallpaper, work on ceilings.",
    ),
    evidence: null,
    finding: p(
      "Das Angebot grenzt nirgends ab, was nicht dazugehört.",
      "The quote never says what is not included.",
    ),
    suggestion: p(
      "Liste zwei bis vier typische Ausschlüsse in einem eigenen Absatz.",
      "List two to four typical exclusions in their own paragraph.",
    ),
  },
  {
    id: "line_prices",
    category: "pricing",
    weight: 4,
    basis: "LAW-RELATED",
    status: "ok",
    title: p("Einzelpreise je Position", "Prices per line item"),
    why: p(
      "Einzelpreise machen das Angebot nachvollziehbar und Nachträge einfach.",
      "Itemised prices make the quote transparent and change orders easy.",
    ),
    fix: p(
      "Abdeckarbeiten, 1 Pauschale à 180,00 €",
      "Masking and covering, 1 lump sum at £180.00",
    ),
    evidence: p(
      "Abdeckarbeiten 1 Pauschale 180,00 €",
      "Masking and covering 1 lump sum £180.00",
    ),
    finding: p("Jede Position hat einen eigenen Preis.", "Every item has its own price."),
    suggestion: null,
  },
  {
    id: "vat_stated",
    category: "pricing",
    weight: 5,
    basis: "LAW-QUOTE",
    status: "weak",
    title: p("Umsatzsteuer ausgewiesen", "VAT shown"),
    why: p(
      "Privatkunden vergleichen Brutto-Preise. Unklare Preise wirken wie eine versteckte Nachforderung.",
      "Private customers compare gross prices. Unclear prices look like a hidden surcharge.",
    ),
    fix: p(
      "Netto 3.100,00 € · zzgl. 19 % USt 589,00 € · Gesamt brutto 3.689,00 €",
      "Net £3,100.00 · plus 20% VAT £620.00 · total gross £3,720.00",
    ),
    evidence: p("Gesamt: 3.100,00 €", "Total: £3,100.00"),
    finding: p(
      "Der Gesamtpreis nennt nicht, ob er netto oder brutto ist.",
      "The total does not say whether it is net or gross.",
    ),
    suggestion: p(
      "Weise Netto, Umsatzsteuer und Brutto in drei Zeilen aus.",
      "Show net, VAT and gross on three separate lines.",
    ),
  },
  {
    id: "payment_terms",
    category: "pricing",
    weight: 4,
    basis: "BEST-PRACTICE",
    status: "weak",
    title: p("Zahlungsbedingungen", "Payment terms"),
    why: p(
      "Klare Fristen und Abschläge halten deine Liquidität stabil.",
      "Clear deadlines and stage payments protect your cash flow.",
    ),
    fix: p(
      "30 % Anzahlung bei Auftrag, Rest innerhalb von 14 Tagen nach Abnahme ohne Abzug.",
      "30% deposit on order, the balance within 14 days of completion without deduction.",
    ),
    evidence: p("Zahlbar nach Erhalt der Rechnung.", "Payable on receipt of invoice."),
    finding: p(
      "Es gibt keine Frist, keine Anzahlung und keine Abschläge.",
      "There is no deadline, no deposit and no stage payments.",
    ),
    suggestion: p(
      "Verlange eine Anzahlung und nenne eine konkrete Zahlungsfrist in Tagen.",
      "Ask for a deposit and name a concrete payment deadline in days.",
    ),
  },
  {
    id: "price_binding",
    category: "pricing",
    weight: 3,
    basis: "BEST-PRACTICE",
    status: "missing",
    title: p("Festpreis oder Schätzung", "Fixed price or estimate"),
    why: p(
      "Der Kunde muss wissen, ob der Preis steht oder noch steigen kann.",
      "The customer needs to know if the price is final or may still rise.",
    ),
    fix: p(
      "Festpreis für die beschriebenen Leistungen. Mehrleistungen werden vorab abgestimmt.",
      "Fixed price for the described work. Additional work is agreed in advance.",
    ),
    evidence: null,
    finding: p(
      "Das Angebot sagt nicht, ob der Preis verbindlich ist.",
      "The quote does not say if the price is binding.",
    ),
    suggestion: p(
      "Schreibe einen Satz zur Preisbindung direkt unter die Summe.",
      "Add one sentence on price binding right under the total.",
    ),
  },
  {
    id: "labour_material_split",
    category: "pricing",
    weight: 2,
    basis: "LAW-RELATED",
    status: "ok",
    title: p("Lohn- und Materialanteil getrennt", "Labour and material shown separately"),
    why: p(
      "Privatkunden können den Lohnanteil steuerlich geltend machen und sehen ihn gern.",
      "Private customers can claim the labour share for tax purposes and like to see it.",
    ),
    fix: p("Davon Lohnkosten: 2.100,00 € netto", "Of which labour: £2,100.00 net"),
    evidence: p(
      "Lohnanteil 2.100,00 €, Material 1.000,00 €",
      "Labour £2,100.00, material £1,000.00",
    ),
    finding: p(
      "Lohn und Material sind getrennt ausgewiesen.",
      "Labour and material are shown separately.",
    ),
    suggestion: null,
  },
  {
    id: "change_orders",
    category: "protection",
    weight: 4,
    basis: "BEST-PRACTICE",
    status: "missing",
    title: p("Regelung für Zusatzleistungen", "Rule for additional work"),
    why: p(
      "Ohne Regel streitet ihr nach dem Auftrag über jeden Mehraufwand.",
      "Without a rule you will argue about every extra after the job.",
    ),
    fix: p(
      "Zusatzleistungen werden vor Ausführung angeboten und nach Aufwand abgerechnet.",
      "Additional work is quoted before execution and billed on a time basis.",
    ),
    evidence: null,
    finding: p(
      "Zu Nachträgen steht nichts im Angebot.",
      "The quote says nothing about change orders.",
    ),
    suggestion: p(
      "Ein Satz reicht: Mehrleistungen nur nach schriftlicher Freigabe.",
      "One sentence is enough: extra work only after written approval.",
    ),
  },
  {
    id: "acceptance_warranty",
    category: "protection",
    weight: 3,
    basis: "LAW-RELATED",
    status: "missing",
    title: p("Abnahme und Gewährleistung", "Acceptance and warranty"),
    why: p(
      "Die Abnahme startet die Gewährleistung und macht Rechnung und Zahlung fällig.",
      "Acceptance starts the warranty period and makes the invoice due.",
    ),
    fix: p(
      "Nach Fertigstellung erfolgt eine gemeinsame Abnahme. Es gilt die gesetzliche Gewährleistung.",
      "A joint inspection takes place on completion. The statutory warranty applies.",
    ),
    evidence: null,
    finding: p(
      "Abnahme und Gewährleistung werden nicht erwähnt.",
      "Acceptance and warranty are not mentioned.",
    ),
    suggestion: p(
      "Nimm einen Standardsatz zur Abnahme in dein Angebot auf.",
      "Add a standard sentence on acceptance to your quote.",
    ),
  },
  {
    id: "withdrawal_info",
    category: "protection",
    weight: 3,
    basis: "LAW-RELATED",
    status: "missing",
    title: p("Hinweis zum Widerrufsrecht", "Cancellation rights notice"),
    why: p(
      "Bei Verträgen außerhalb deiner Geschäftsräume haben Privatkunden ein Widerrufsrecht, über das du informieren musst.",
      "For contracts made away from your premises, private customers have cancellation rights you must tell them about.",
    ),
    fix: p(
      "Als Verbraucher haben Sie ein 14-tägiges Widerrufsrecht. Die Belehrung finden Sie in der Anlage.",
      "As a consumer you have a 14-day right to cancel. The notice is attached.",
    ),
    evidence: null,
    finding: p("Ein Widerrufshinweis fehlt.", "A cancellation notice is missing."),
    suggestion: p(
      "Hänge die Widerrufsbelehrung an das Angebot an und verweise im Text darauf.",
      "Attach the cancellation notice and refer to it in the text.",
    ),
  },
  {
    id: "terms_reference",
    category: "protection",
    weight: 2,
    basis: "BEST-PRACTICE",
    status: "na",
    title: p("Verweis auf AGB", "Reference to terms"),
    why: p(
      "Allgemeine Geschäftsbedingungen regeln wiederkehrende Fragen einmal für alle Aufträge.",
      "Terms and conditions settle recurring questions once for every job.",
    ),
    fix: p(
      "Es gelten unsere AGB, abrufbar unter maler-brandt.example/agb.",
      "Our terms apply, available at brandt-painting.example/terms.",
    ),
    evidence: null,
    finding: p(
      "Für einen Kleinauftrag bei Privatkunden nicht nötig.",
      "Not needed for a small job for a private customer.",
    ),
    suggestion: null,
  },
  {
    id: "professional_layout",
    category: "impression",
    weight: 2,
    basis: "BEST-PRACTICE",
    status: "ok",
    title: p("Sauberes Layout", "Clean layout"),
    why: p(
      "Ein aufgeräumtes Angebot signalisiert saubere Arbeit.",
      "A tidy quote signals tidy work.",
    ),
    fix: p(
      "Logo oben, Positionen als Tabelle, Summe rechtsbündig.",
      "Logo at the top, items as a table, total right-aligned.",
    ),
    evidence: null,
    finding: p("Das Angebot ist übersichtlich gegliedert.", "The quote is clearly structured."),
    suggestion: null,
  },
  {
    id: "personal_intro",
    category: "impression",
    weight: 2,
    basis: "BEST-PRACTICE",
    status: "weak",
    title: p("Persönliche Ansprache", "Personal introduction"),
    why: p(
      "Kunden entscheiden sich gern für den Betrieb, der sich Zeit für sie genommen hat.",
      "Customers like to hire the business that clearly took time for them.",
    ),
    fix: p(
      "Vielen Dank für das Gespräch am Dienstag. Wie besprochen biete ich Ihnen folgende Leistungen an:",
      "Thank you for our conversation on Tuesday. As discussed, I am pleased to offer you the following:",
    ),
    evidence: p("Hiermit bieten wir an:", "We hereby offer:"),
    finding: p("Der Einleitungstext ist ein Standardsatz.", "The intro is a generic sentence."),
    suggestion: p(
      "Beziehe dich auf das Gespräch oder den Termin vor Ort.",
      "Refer to your conversation or the site visit.",
    ),
  },
  {
    id: "call_to_action",
    category: "impression",
    weight: 3,
    basis: "BEST-PRACTICE",
    status: "missing",
    title: p("Nächster Schritt für den Kunden", "Clear next step for the customer"),
    why: p(
      "Wer nicht weiß, wie er zusagen soll, schiebt die Entscheidung auf.",
      "If customers do not know how to accept, they postpone the decision.",
    ),
    fix: p(
      "Zum Beauftragen genügt eine kurze Antwort per E-Mail oder die unterschriebene Rückseite.",
      "To accept, a short reply by email or a signature on the last page is enough.",
    ),
    evidence: null,
    finding: p(
      "Das Angebot sagt nicht, wie der Kunde zusagt.",
      "The quote does not say how to accept.",
    ),
    suggestion: p(
      "Schließe mit einem klaren Satz und Unterschriftsfeld oder Antwortweg.",
      "Close with one clear sentence and a signature field or reply option.",
    ),
  },
];

function buildSample(locale: Locale): QuoteReport {
  const items: ReportItem[] = ROWS.map((r) => ({
    id: r.id,
    category: r.category,
    weight: r.weight,
    basis: r.basis,
    title: r.title[locale],
    whyItMatters: r.why[locale],
    fixExample: r.fix[locale],
    status: r.status,
    evidence: r.evidence ? r.evidence[locale] : null,
    finding: r.finding[locale],
    suggestion: r.suggestion ? r.suggestion[locale] : null,
    earned: r.weight * STATUS_FACTOR[r.status],
    max: r.status === "na" ? 0 : r.weight,
  }));

  const categories: CategoryScore[] = CATEGORY_ORDER.map((id) => {
    const own = items.filter((i) => i.category === id);
    const earned = own.reduce((s, i) => s + i.earned, 0);
    const max = own.reduce((s, i) => s + i.max, 0);
    return {
      id,
      earned,
      max,
      percent: max === 0 ? 100 : Math.round((100 * earned) / max),
    };
  });
  const earned = items.reduce((s, i) => s + i.earned, 0);
  const max = items.reduce((s, i) => s + i.max, 0);
  const total = max === 0 ? 100 : Math.round((100 * earned) / max);

  const topIssueIds = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item.status === "weak" || item.status === "missing")
    .sort(
      (a, b) =>
        b.item.max - b.item.earned - (a.item.max - a.item.earned) ||
        b.item.weight - a.item.weight ||
        a.index - b.index,
    )
    .slice(0, 3)
    .map(({ item }) => item.id);

  return {
    version: 1,
    source: "demo",
    model: null,
    market: "DE",
    locale,
    fileName: "beispiel-angebot.pdf",
    producer: {
      creator: "Microsoft Word",
      producer: "Microsoft Word",
      tool: "word",
      label: "Microsoft Word",
    },
    trade: locale === "de" ? "Maler" : "Painter",
    customerType: "private",
    summary:
      locale === "de"
        ? "Briefkopf und Einzelpreise sind eine gute Basis. Die Hauptleistung ist aber eine Pauschale ohne Arbeitsschritte, und Bindefrist, Zahlungsbedingungen und Nachtragsregel fehlen. Das kostet Vertrauen und im Streitfall Geld."
        : "The letterhead and itemised prices are a good base. The main work is a lump sum without work steps, though, and validity period, payment terms and a change-order rule are missing. That costs trust and, in a dispute, money.",
    items,
    rewrite: {
      original:
        locale === "de"
          ? "Wände streichen, pauschal 1.850,00 €"
          : "Paint walls, lump sum £1,850.00",
      improved:
        locale === "de"
          ? "Wände Wohnzimmer und Flur (ca. 142 m²): Untergrund prüfen, kleine Löcher spachteln, schleifen, grundieren, zwei Anstriche in Weiß (matt, Nassabrieb Klasse 2). 142 m² × 13,03 € = 1.850,00 € netto. Möbel werden von Ihnen freigeräumt."
          : "Living room and hallway walls (approx. 142 m²): check substrate, fill small holes, sand, prime, two coats of white (matt, scrub class 2). 142 m² × £13.03 = £1,850.00 net. Furniture to be cleared by you.",
      explanation:
        locale === "de"
          ? "Der Kunde sieht Arbeitsschritte, Fläche und Qualität. Das rechtfertigt den Preis und verhindert Streit über Mehrkosten."
          : "The customer sees work steps, area and quality. That justifies the price and prevents disputes over extra costs.",
    },
    score: {
      total,
      grade: total >= GRADE.good ? "good" : total >= GRADE.fair ? "fair" : "poor",
      categories,
      topIssueIds,
    },
    createdAt: "2026-03-12T09:00:00.000Z",
  };
}

export function getSampleReport(locale: Locale): QuoteReport {
  return buildSample(locale);
}
