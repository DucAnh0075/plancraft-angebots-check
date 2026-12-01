import type { ChecklistItem, CustomerType, Market } from "./types";

const BOTH: Market[] = ["DE", "UK"];
const DE: Market[] = ["DE"];
const UK: Market[] = ["UK"];

const FMB =
  "https://www.fmb.org.uk/resource/create-winning-quotes-and-win-more-projects-a-guide-for-uk-builders.html";
const VZ_NDS =
  "https://www.verbraucherzentrale-niedersachsen.de/themen/handwerker-notdienste/handwerker-kundendienste/handwerker-vor-auftrag-aerger-vermeiden";
const CA_COST =
  "https://www.citizensadvice.org.uk/consumer/builders-and-home-improvements/problems-with-cost";
const CCR2 = "https://www.legislation.gov.uk/uksi/2013/3134/schedule/2";
const DLINFOV = "https://www.gesetze-im-internet.de/dlinfov/__2.html";
const DHZ_REPLY = "https://www.deutsche-handwerks-zeitung.de/?p=296127";
const DHZ_TERMS = "https://www.deutsche-handwerks-zeitung.de/?p=296140";
const ZDH =
  "https://www.zdh.de/ueber-uns/fachbereich-organisation-und-recht/praxis-recht/praxis-recht-widerruf-bei-vertraegen-mit-verbrauchern/";
const BGB = (n: string) => `https://www.gesetze-im-internet.de/bgb/__${n}.html`;

/**
 * The fixed quote checklist (research/checklist.md, researched 2026-12-01).
 * Not legal advice. Order = display order: by CATEGORY_ORDER, then weight
 * descending within a category. Ids are stable snake_case, never rename.
 * `lookFor` is the English instruction the AI uses to decide
 * ok / weak / missing / na.
 */
export const CHECKLIST: ChecklistItem[] = [
  // ---------------------------------------------------------------- completeness
  {
    id: "sender_identity_de",
    category: "completeness",
    markets: DE,
    weight: 3,
    appliesTo: "both",
    basis: "LAW-QUOTE",
    title: { de: "Absender vollständig angegeben", en: "Complete sender details" },
    lookFor:
      "ok = full legal business name incl. legal form (GmbH, UG, e.K. ...), full postal address, phone and email, AND for GmbH/UG/OHG/KG/e.K. registry court and registry number, and for GmbH/UG all managing directors by name. For a sole trader without commercial register entry: full first and last name plus a serviceable address (do not demand register data). weak = name and address present but legal form, register data or directors missing, or only a trade name without a person's name. missing = no usable sender block or no address.",
    whyItMatters: {
      de: "Fehlen Firma, Rechtsform oder Registerdaten, kann das Registergericht Zwangsgeld festsetzen, und Privatkunden halten dich für einen Betrieb, den man im Streitfall schlecht greifen kann.",
      en: "If legal form or register details are missing, the register court can impose coercive fines, and customers see a firm they could hardly pursue in a dispute.",
    },
    fixExample: {
      de: "Mustermann Malerbetrieb GmbH, Musterstraße 1, 12345 Musterstadt, Tel. 01234 567890, info@beispiel.example. Amtsgericht Musterstadt, HRB 00000. Geschäftsführer: Max Mustermann.",
      en: "Mustermann Malerbetrieb GmbH, Musterstrasse 1, 12345 Musterstadt, Germany, tel. 01234 567890, info@example.invalid. Registry court: Amtsgericht Musterstadt, HRB 00000. Managing director: Max Mustermann.",
    },
    sources: [
      "https://www.gesetze-im-internet.de/hgb/__37a.html",
      "https://www.gesetze-im-internet.de/hgb/__125.html",
      "https://www.gesetze-im-internet.de/gmbhg/__35a.html",
      DLINFOV,
      "https://www.ihk.de/hannover/hauptnavigation/recht/gesellschafts-und-firmenrecht/firmenrecht2/pflichtangaben-geschaeftsbrief-6260462",
    ],
  },
  {
    id: "uk_business_identity",
    category: "completeness",
    markets: UK,
    weight: 3,
    appliesTo: "both",
    basis: "LAW-RELATED",
    title: {
      de: "Betriebsidentität (UK)",
      en: "Business identity and contact details",
    },
    lookFor:
      "ok = trading name plus legal name (limited company: full registered name incl. 'Limited'/'Ltd', company registration number, registered office address and place of registration; sole trader: own name plus any business name), a geographical address, phone and email. weak = trading name and phone only, or limited company without number or registered office. missing = no address or no identifiable legal person.",
    whyItMatters: {
      de: "Ohne vollständige Betriebsangaben wirkst du wie ein Anbieter ohne feste Adresse, und Privatkunden wählen lieber einen Betrieb, dessen Firma sie im Register prüfen können.",
      en: "Without full business details you look like a trader with no fixed address, and homeowners will pick a firm whose company number they can check instead.",
    },
    fixExample: {
      de: "Mustermann Decorators Ltd, Registered in England and Wales No. 00000000, Registered office: 1 Example Street, Exampletown EX1 1AA. Tel. 01234 567890.",
      en: "Mustermann Decorators Ltd, registered in England and Wales No. 00000000. Registered office: 1 Example Street, Exampletown EX1 1AA. Tel. 01234 567890, info@example.invalid.",
    },
    sources: [
      "https://www.gov.uk/running-a-limited-company/signs-stationery-and-promotional-material",
      "https://www.gov.uk/set-up-sole-trader/choose-your-business-name",
      "https://www.legislation.gov.uk/ukpga/2006/46/section/1202",
      CCR2,
    ],
  },
  {
    id: "customer_object_site",
    category: "completeness",
    markets: BOTH,
    weight: 2,
    appliesTo: "both",
    basis: "BEST-PRACTICE",
    title: { de: "Kunde und Einsatzort genannt", en: "Customer and job site named" },
    lookFor:
      "ok = customer name and postal address, AND the address of the job site if different, AND a short subject line (e.g. 'Renovierung 3-Zimmer-Wohnung, 2. OG links'). weak = only the customer name, or a vague subject ('Malerarbeiten'). missing = no addressee or no site.",
    whyItMatters: {
      de: "Ohne Kunde und Objekt kannst du kaum beweisen, für welche Wohnung der Preis galt, und bei einem Streit über den Leistungsumfang hast du nichts in der Hand.",
      en: "Without customer and site named, you can hardly prove which job the price covered, and in a dispute about scope you have nothing to point to.",
    },
    fixExample: {
      de: "Angebot für Herrn Max Muster, Musterweg 1, 12345 Musterstadt. Objekt: 3-Zimmer-Wohnung, 2. OG links, ca. 72 m² Wohnfläche.",
      en: "Quote for Mr Max Sample, 1 Sample Road, Exampletown EX1 1AA. Job site: 3-bedroom flat, 2nd floor left, approx. 72 m² floor area.",
    },
    sources: [DHZ_REPLY, FMB],
  },
  {
    id: "quote_date_ref",
    category: "completeness",
    markets: BOTH,
    weight: 1,
    appliesTo: "both",
    basis: "BEST-PRACTICE",
    title: { de: "Datum und Angebotsnummer", en: "Date and quote reference" },
    lookFor:
      "ok = issue date as a full date AND a quote number or reference. weak = date only, or number only. missing = neither.",
    whyItMatters: {
      de: "Ohne Datum lässt sich eine Gültigkeitsfrist nicht berechnen, und ohne Nummer verwechselst du bei Rückfragen und Nachträgen leicht Angebote.",
      en: "Without a date a validity period cannot be calculated, and without a reference number follow-up questions and variations get mixed up with other quotes.",
    },
    fixExample: {
      de: "Angebot Nr. A-2026-0142 vom 01.12.2026",
      en: "Quote ref. Q-2026-0142, issued 1 December 2026",
    },
    sources: ["https://www.gesetze-im-internet.de/ustg_1980/__14.html", FMB],
  },

  // ---------------------------------------------------------------- clarity
  {
    id: "scope_description",
    category: "clarity",
    markets: BOTH,
    weight: 5,
    appliesTo: "both",
    basis: "BEST-PRACTICE",
    title: { de: "Leistung pro Position beschrieben", en: "Work described per line item" },
    lookFor:
      "ok = each priced position says WHAT is done, WHERE (room or component) and HOW (work steps in sequence, e.g. 'Risse ausbessern, grundieren, zweimal streichen'); a layperson could tell what is included. weak = positions with only a trade term ('Wände streichen', 'Dachsanierung') or a single lump-sum position for the whole job. missing = no description of the work at all.",
    whyItMatters: {
      de: "Wenn nicht steht, was enthalten ist, streitet ihr hinterher darüber, und im Zweifel zahlst du die Zusatzarbeit aus eigener Tasche, weil der Kunde \"alles\" erwartet hat.",
      en: "If the quote does not say what is included, you argue about it afterwards, and you often end up paying for the extra work yourself because the customer expected \"everything\".",
    },
    fixExample: {
      de: "Pos. 2: Wände Wohn-/Schlafräume (215 m²): Risse und Dübellöcher spachteln, Untergrund grundieren, zweimal mit Dispersionsfarbe weiß (Nassabrieb Klasse 2) streichen.",
      en: "Item 2: Walls in living areas and bedrooms (215 m²): fill cracks and holes, prime, apply two coats of white vinyl matt emulsion.",
    },
    sources: [
      "https://www.gesetze-im-internet.de/bgbeg/art_246a__1.html",
      DLINFOV,
      "https://www.legislation.gov.uk/ukpga/2015/15/section/50",
      CCR2,
      VZ_NDS,
    ],
  },
  {
    id: "quantities_units",
    category: "clarity",
    markets: BOTH,
    weight: 4,
    appliesTo: "both",
    basis: "BEST-PRACTICE",
    title: { de: "Mengen und Einheiten angegeben", en: "Quantities and units shown" },
    lookFor:
      "ok = every position has quantity, unit (m², lfm, Stk., Std., psch.) and a unit price, (ideally with the basis of measurement). weak = units only on some positions, or 'psch.' for work that is clearly measurable. missing = no quantities.",
    whyItMatters: {
      de: "Ohne Mengen kann der Kunde Angebote nicht vergleichen und rechnet dich beim \"billigeren\" Mitbewerber heraus, und bei Mengenstreit nach der Arbeit fehlt dir die Grundlage.",
      en: "Without quantities the customer cannot compare quotes and picks the cheaper-looking competitor, and a quantity dispute after the job has no agreed basis.",
    },
    fixExample: {
      de: "Decken streichen: 68 m² x 7,50 EUR/m² = 510,00 EUR (Aufmaß: Deckenfläche laut Begehung vom 28.11.2026).",
      en: "Ceilings painted: 68 m² x GBP 7.50/m² = GBP 510.00 (measured on site visit 28 Nov 2026).",
    },
    sources: ["https://www.gesetze-im-internet.de/pangv_2022/__3.html", VZ_NDS, FMB],
  },
  {
    id: "exclusions_assumptions",
    category: "clarity",
    markets: BOTH,
    weight: 4,
    appliesTo: "both",
    basis: "BEST-PRACTICE",
    title: { de: "Ausschlüsse und Annahmen genannt", en: "Exclusions and assumptions stated" },
    lookFor:
      "ok = an explicit list of what is NOT included (e.g. Möbel rücken, Tapeten entfernen, Gerüst, Entsorgung, Strom/Wasser vor Ort) AND the assumptions the price relies on (e.g. 'tragfähiger Untergrund, keine Schimmelschäden'). weak = only exclusions or only assumptions, or a vague hint such as 'Abweichungen nach Aufwand'. missing = nothing concrete. A generic price reservation ('Änderungen vorbehalten', 'Circa-Preise') is not an exclusion list: it is judged under binding_status and price_escalation and does not lift this item above missing.",
    whyItMatters: {
      de: "Alles, was nicht ausgeschlossen ist, gilt für den Kunden als enthalten, und jede stillschweigende Annahme (z. B. \"Wände sind glatt\") kostet dich später unbezahlte Stunden.",
      en: "Whatever is not excluded is treated by the customer as included, and every unspoken assumption (e.g. \"walls are in good condition\") later costs you unpaid hours.",
    },
    fixExample: {
      de: "Nicht enthalten: Möbel rücken und abdecken durch den Kunden, Entfernen alter Tapeten, Schimmelsanierung. Annahme: tragfähiger, trockener Untergrund. Abweichungen stimmen wir vor der Ausführung mit Ihnen ab.",
      en: "Not included: moving furniture, removing existing wallpaper, mould remediation. Assumption: sound, dry substrate. If conditions differ we will tell you and agree the cost before proceeding.",
    },
    sources: [BGB("649"), CA_COST, DHZ_TERMS],
  },
  {
    id: "materials_spec",
    category: "clarity",
    markets: BOTH,
    weight: 3,
    appliesTo: "both",
    basis: "BEST-PRACTICE",
    title: { de: "Material und Qualität benannt", en: "Materials and quality specified" },
    lookFor:
      "ok = the main materials are named with type or brand and the quality that matters to the customer (paint class, product line, tile format, insulation thickness), and it says whether materials are included. Also ok: a labour-only quote that states the customer supplies the materials ('Material stellt der Kunde'), and a job that needs no materials at all (e.g. wallpaper removal, demolition, cleaning); no product names are needed then. weak = 'hochwertige Materialien', 'Material inklusive' or only a generic product type without quality. missing = no mention of materials at all.",
    whyItMatters: {
      de: "\"Hochwertig\" versteht jeder anders, und ohne Produktangabe verlangt der Kunde später das Markenprodukt zum Billigpreis oder du verlierst gegen ein Angebot, das mit Namen punktet.",
      en: "\"High quality\" means different things to different people, so without named products the customer later demands the premium brand at your budget price, or you lose to a quote that names its products.",
    },
    fixExample: {
      de: "Material inklusive: Innenfarbe Dispersion, weiß, Nassabrieb Klasse 2, Deckkraftklasse 1 (z. B. Hersteller-Beispielfarbe), Grundierung Tiefgrund.",
      en: "Materials included: white vinyl matt emulsion (wet scrub class 2, opacity class 1, e.g. Example Brand Contract Matt) and mist-coat primer.",
    },
    sources: [VZ_NDS, FMB],
  },
  {
    id: "execution_timeline",
    category: "clarity",
    markets: BOTH,
    weight: 3,
    appliesTo: "both",
    basis: "LAW-RELATED",
    title: { de: "Ausführungszeitraum genannt", en: "Start date and duration stated" },
    lookFor:
      "ok = a start date or start window AND a duration or finish date, plus a statement what shifts it (weather, delivery times, customer access). weak = 'nach Absprache' or 'ca. 2 Wochen' without a start, or dates without any caveat for delays. missing = nothing about timing.",
    whyItMatters: {
      de: "Ohne Termin vergleicht der Kunde dich nicht auf Verfügbarkeit, sondern nur auf Preis, und bei Verzögerungen fehlt dir die Grundlage, um Verzug von dir fernzuhalten.",
      en: "Without dates the customer cannot judge your availability and decides on price alone, and when delays happen you cannot show what was agreed.",
    },
    fixExample: {
      de: "Ausführung voraussichtlich ab 18.01.2027, Dauer ca. 6 Arbeitstage. Verzögerungen durch Lieferzeiten oder fehlenden Zugang verschieben den Termin entsprechend.",
      en: "Work to start on or about 18 January 2027 and take approx. 6 working days. Delays caused by supply or access issues move the dates accordingly.",
    },
    sources: ["https://www.gesetze-im-internet.de/bgbeg/art_246a__1.html", CCR2, FMB],
  },

  // ---------------------------------------------------------------- pricing
  {
    id: "binding_status",
    category: "pricing",
    markets: BOTH,
    weight: 5,
    appliesTo: "both",
    basis: "LAW-QUOTE",
    title: { de: "Verbindlich oder Schätzung klar", en: "Fixed price or estimate is clear" },
    lookFor:
      "ok = the document says unambiguously what it is: a binding quote / fixed price ('Festpreisangebot', 'bindend bis ...') or a non-binding estimate (Kostenvoranschlag, 'Richtpreis'), with consistent wording throughout. weak = title and body disagree (e.g. headed 'Angebot' but body says 'ca.-Preise, Änderungen vorbehalten', or 'Kostenvoranschlag' with a fixed total and an invitation to order). missing = no indication, only a total. DE: 'freibleibend' or 'unverbindlich' remove the binding effect (§ 145 BGB); a quote carrying them is mere invitation to order and is weak unless it clearly explains that. Never state a percentage by which an estimate may be exceeded.",
    whyItMatters: {
      de: "Unklare Verbindlichkeit zwingt dich im Streit entweder zum Festpreis, den du als Schätzung gemeint hast, oder kostet dich das Vertrauen des Kunden, wenn die Rechnung höher ausfällt.",
      en: "Unclear status either holds you to a fixed price you meant as an estimate, or costs you the customer's trust when the final bill is higher.",
    },
    fixExample: {
      de: "Dies ist ein verbindliches Festpreisangebot für den oben beschriebenen Leistungsumfang. Mehrleistungen werden nur nach vorheriger Absprache berechnet.",
      en: "This is a fixed-price quote for the scope described above. Extra work is only charged if you agree it in advance.",
    },
    sources: [
      BGB("145"),
      BGB("649"),
      BGB("632"),
      CA_COST,
      "https://www.legislation.gov.uk/ukpga/2015/15/section/51",
    ],
  },
  {
    id: "gross_price_consumer_de",
    category: "pricing",
    markets: DE,
    weight: 5,
    appliesTo: "private",
    basis: "LAW-QUOTE",
    title: { de: "Bruttopreis für Privatkunden", en: "Gross price shown to consumers" },
    lookFor:
      "ok = for a private customer the document shows a total price including VAT, clearly highlighted (the figure the customer actually pays). weak = gross total present but buried, or net total shown larger/first with gross elsewhere. missing = only net amounts (e.g. 'zzgl. MwSt.' with a net total) for a private customer. na if the customer is a business (net prices are normal in B2B). If the document does not say, treat a private household address and a private person's name as private. Do not claim certainty that the law applies to every individual quote." +
      " Other signs of a private customer: a salutation to a person (Frau/Herr, Mr/Mrs/Ms), 'Privathaushalt'. A flat or house as job site does not by itself indicate a private customer (landlords, property managers/Hausverwaltungen, WEGs and companies also commission such work). Signs of a business: a company name or legal form as recipient, a recipient VAT ID, a reverse-charge note. If there is no sign either way (e.g. customer data was removed), mark na and say in the finding that this item matters if the customer is a private person.",
    whyItMatters: {
      de: "Zeigst du Privatkunden nur Nettopreise, zahlt der Kunde am Ende 19 % mehr als der Preis, den er zuerst sieht, und du riskierst eine Abmahnung wegen der Preisangabenverordnung.",
      en: "If you show private customers only net prices, the final bill is 19 % higher than the price the customer first sees, and in Germany you risk a warning letter for breaching price-indication rules.",
    },
    fixExample: {
      de: "Gesamtpreis brutto (inkl. 19 % MwSt.): 3.697,93 EUR. Davon Nettobetrag 3.107,50 EUR und MwSt. 590,43 EUR.",
      en: "Total price incl. 19 % VAT: EUR 3,697.93 (net EUR 3,107.50 plus VAT EUR 590.43).",
    },
    sources: [
      "https://www.gesetze-im-internet.de/pangv_2022/__1.html",
      "https://www.gesetze-im-internet.de/pangv_2022/__2.html",
      "https://www.gesetze-im-internet.de/pangv_2022/__3.html",
      DHZ_REPLY,
    ],
  },
  {
    id: "validity_period",
    category: "pricing",
    markets: BOTH,
    weight: 4,
    appliesTo: "both",
    basis: "LAW-QUOTE",
    title: { de: "Bindefrist mit festem Datum", en: "Quote validity with a fixed date" },
    lookFor:
      "ok = an expiry date written as a calendar date ('gültig bis 31.12.2026'), or a duration together with the quote date. weak = 'Angebot gilt 4 Wochen' without a quote date, 'zeitnah', 'solange Vorrat reicht'. missing = nothing. No statute requires a validity period; without one an offer can only be accepted within the time a reply is normally expected (§ 147 Abs. 2 BGB), which is uncertain, so a fixed date is the safe form.",
    whyItMatters: {
      de: "Ohne Frist ist unklar, wie lange dein Angebot bindet. Nimmt der Kunde spät an, musst du womöglich zum alten Preis arbeiten, obwohl Material und Löhne gestiegen sind.",
      en: "Without an expiry date it is unclear how long your price binds you. If the customer accepts late, you may have to work at the old price although materials and wages have gone up.",
    },
    fixExample: {
      de: "Dieses Angebot ist bindend bis zum 31.12.2026. Danach erstelle ich es gern neu.",
      en: "This quote is valid until 31 December 2026. After that date prices may change.",
    },
    sources: [BGB("147"), BGB("145"), DHZ_TERMS, FMB],
  },
  {
    id: "uk_total_price_vat",
    category: "pricing",
    markets: UK,
    weight: 4,
    appliesTo: "private",
    basis: "LAW-RELATED",
    title: { de: "Gesamtpreis inkl. USt (UK)", en: "Total price shown inc. VAT" },
    lookFor:
      "ok = for a private customer a single total price including VAT is shown, any VAT-exclusive breakdown is secondary. weak = ex-VAT price shown first or only, with VAT mentioned at the bottom, or a breakdown without a total. missing = no total. na for VAT-registered business customers (ex-VAT prices are normal)." +
      " Other signs of a private customer: a salutation to a person (Frau/Herr, Mr/Mrs/Ms), 'Privathaushalt'. A flat or house as job site does not by itself indicate a private customer (landlords, property managers/Hausverwaltungen, WEGs and companies also commission such work). Signs of a business: a company name or legal form as recipient, a recipient VAT ID, a reverse-charge note. If there is no sign either way (e.g. customer data was removed), mark na and say in the finding that this item matters if the customer is a private person.",
    whyItMatters: {
      de: "Ein Preis, der erst am Ende um 20 % USt steigt, kostet dich das Vertrauen des Kunden und kann nach dem neuen Verbraucherrecht als versteckter Preisbestandteil gelten.",
      en: "A price that jumps by 20 % VAT at the end loses you the customer's trust, and since April 2025 hiding mandatory charges until later can count as an unfair practice.",
    },
    fixExample: {
      de: "Gesamtpreis: 3.600,00 GBP inkl. 20 % USt.",
      en: "Total price: GBP 3,600.00 including VAT at 20 %.",
    },
    sources: [
      CCR2,
      "https://www.taylorwessing.com/en/insights-and-events/insights/2025/04/dmcca-drip-pricing",
    ],
  },
  {
    id: "itemised_prices",
    category: "pricing",
    markets: BOTH,
    weight: 4,
    appliesTo: "both",
    basis: "BEST-PRACTICE",
    title: { de: "Einzelpreise statt Pauschale", en: "Itemised prices, not a lump sum" },
    lookFor:
      "ok = prices per position (unit price x quantity = line total) AND a clearly highlighted total. weak = a mix where large parts are lump sum, or positions without unit prices, or a single lump sum for a very small job (under approx. EUR 500). missing = one total only for the whole job.",
    whyItMatters: {
      de: "Eine einzige Pauschale lässt dich beim Preisvergleich wie eine Black Box wirken, und der Kunde wählt den, bei dem er jede Zeile prüfen kann, oder fordert später Abzüge für \"nicht erbrachte\" Teile.",
      en: "A single lump sum makes you look like a black box, so customers choose the quote where they can check every line, or later demand deductions for parts they say were not delivered.",
    },
    fixExample: {
      de: "Pos. 1 Abdeckarbeiten: 1 psch. x 180,00 EUR = 180,00 EUR. Pos. 2 Wände: 215 m² x 8,50 EUR/m² = 1.827,50 EUR ... Summe netto: 3.107,50 EUR.",
      en: "Item 1 protection works: 1 lump sum x GBP 150.00 = GBP 150.00. Item 2 walls: 215 m² x GBP 7.00/m² = GBP 1,505.00 ... Total: GBP 3,000.00.",
    },
    sources: [VZ_NDS, "https://www.gesetze-im-internet.de/pangv_2022/__3.html", FMB],
  },
  {
    id: "payment_terms",
    category: "pricing",
    markets: BOTH,
    weight: 4,
    appliesTo: "both",
    basis: "LAW-RELATED",
    title: { de: "Zahlungsbedingungen klar geregelt", en: "Payment terms clearly set" },
    lookFor:
      "ok = the due date or payment period AND, for jobs lasting more than a few days or over roughly EUR 2,000, a staged schedule tied to progress (e.g. 'Abschlag nach 50 % Leistungsfortschritt'), AND the payment method. weak = 'Zahlung nach Rechnungserhalt' or 'sofort' without a number of days, or a large up-front payment without justification (flag any advance above about 30 % and any 100 % prepayment as weak), or a Skonto without percentage and deadline. missing = nothing about payment. The 30 % threshold is a practical heuristic, not a legal limit.",
    whyItMatters: {
      de: "Ohne Zahlungsziel wartest du auf dein Geld, und ein hoher Vorschuss schreckt Privatkunden ab, während klare Abschlagsstufen beide Seiten schützen.",
      en: "Without a payment term you wait for your money, and a big up-front payment scares customers away, while spelling out stages protects both sides.",
    },
    fixExample: {
      de: "Zahlung: 40 % Abschlag nach Fertigstellung der Spachtelarbeiten, Rest innerhalb von 14 Tagen nach Abnahme und Rechnungserhalt. Bei Zahlung innerhalb von 7 Tagen 2 % Skonto.",
      en: "Payment: 40 % on completion of preparation work, balance within 14 days of completion and invoice. 2 % discount if paid within 7 days.",
    },
    sources: [
      BGB("632a"),
      BGB("650m"),
      BGB("286"),
      BGB("309"),
      CCR2,
      "https://www.legislation.gov.uk/ukpga/2015/15/section/62",
    ],
  },
  {
    id: "extra_work_variations",
    category: "pricing",
    markets: BOTH,
    weight: 4,
    appliesTo: "both",
    basis: "LAW-RELATED",
    title: { de: "Regelung für Mehrleistungen", en: "Rule for extra work and changes" },
    lookFor:
      "ok = a sentence on how extra work or changes are handled: agreement before execution, in text form, with a price, AND, if hourly work is possible, a stated hourly rate (Regiestundensatz) or unit price list. weak = 'Nachträge/Zusatzarbeiten nach Aufwand' without rate or process, or a rate or process alone without the 'agree before' rule. missing = nothing.",
    whyItMatters: {
      de: "Ohne klare Regel für Mehrarbeit zahlst du die Zusatzstunden selbst, oder du rechnest Aufwand ab, den der Kunde nie bestellt hat, und der Streit endet oft mit einem Abzug an deiner Rechnung.",
      en: "Without a rule for extra work, customers refuse to pay for hours they did not order, or you absorb the cost, and UK guidance says a trader may only charge more if the customer agreed to the extra work.",
    },
    fixExample: {
      de: "Zusatzarbeiten, die über dieses Angebot hinausgehen, führen wir nur nach Ihrer schriftlichen Freigabe (E-Mail genügt) aus. Stundensatz: 58,00 EUR netto je Facharbeiterstunde.",
      en: "Additional work beyond this quote is only carried out after your written approval (email is fine), at GBP 45.00 per hour plus VAT.",
    },
    sources: [BGB("650b"), BGB("649"), DHZ_TERMS, CA_COST],
  },
  {
    id: "vat_treatment_de",
    category: "pricing",
    markets: DE,
    weight: 3,
    appliesTo: "both",
    basis: "LAW-RELATED",
    title: { de: "Umsatzsteuer korrekt ausgewiesen", en: "VAT treatment stated correctly" },
    lookFor:
      "ok = net, VAT rate and VAT amount are shown separately (the gross total is judged only under gross_price_consumer_de, not here), AND special cases are stated where applicable: for a Kleinunternehmer a note that no VAT is charged (§ 19 UStG); for a business customer that itself regularly provides Bauleistungen, the reverse-charge note (§ 13b UStG) if the work is a Bauleistung. weak = VAT rate named but no amount, or a net-only B2B quote without any VAT line, or 'inkl. MwSt.' without a figure. missing = no VAT statement. Reverse charge never applies to private customers: never expect that note there. Do not state whether painting is a Bauleistung.",
    whyItMatters: {
      de: "Eine falsche oder fehlende Steuerangabe kann dich die Umsatzsteuer aus eigener Tasche kosten, zum Beispiel wenn du Steuer ausweist, die du als Kleinunternehmer gar nicht berechnen darfst.",
      en: "A wrong or missing tax statement can make you pay the VAT out of your own pocket, for example if you show VAT you were not meant to charge.",
    },
    fixExample: {
      de: "Netto 3.107,50 EUR, zzgl. 19 % USt 590,43 EUR, brutto 3.697,93 EUR. (Kleinunternehmer: \"Gem. § 19 UStG wird keine Umsatzsteuer berechnet.\")",
      en: "Net EUR 3,107.50 plus 19 % VAT EUR 590.43 = gross EUR 3,697.93. (Small business: \"As a small business under § 19 UStG we do not charge VAT.\")",
    },
    sources: [
      "https://www.gesetze-im-internet.de/ustg_1980/__19.html",
      "https://www.gesetze-im-internet.de/ustg_1980/__13b.html",
      "https://www.gesetze-im-internet.de/ustg_1980/__14.html",
      "https://www.haufe.de/id/norm/umsatzsteuer-durchfuehrungsverordnung-34a-rechnungen-von-kleinunternehmern-HI775669_p34a.html",
      "https://www.deutsche-handwerks-zeitung.de/?p=361560",
    ],
  },
  {
    id: "labour_split_35a",
    category: "pricing",
    markets: DE,
    weight: 2,
    appliesTo: "private",
    basis: "LAW-RELATED",
    title: { de: "Lohnanteil separat ausgewiesen", en: "Labour share shown separately" },
    lookFor:
      "ok = labour cost (Arbeits-/Lohnkosten incl. Anfahrt where applicable) is shown separately from materials, in euros and gross for private customers, as per-position split or summary line. weak = labour mentioned only as a percentage or hourly rate without a total. missing = only a single combined price. na for business customers. The tax credit is § 35a Abs. 3 EStG (20 % of labour, max. EUR 1,200 a year), claimed with the invoice and bank transfer." +
      " Other signs of a private customer: a salutation to a person (Frau/Herr, Mr/Mrs/Ms), 'Privathaushalt'. A flat or house as job site does not by itself indicate a private customer (landlords, property managers/Hausverwaltungen, WEGs and companies also commission such work). Signs of a business: a company name or legal form as recipient, a recipient VAT ID, a reverse-charge note. If there is no sign either way (e.g. customer data was removed), mark na and say in the finding that this item matters if the customer is a private person.",
    whyItMatters: {
      de: "Privatkunden können 20 % der Arbeitskosten von der Steuer abziehen (bis 1.200 EUR im Jahr), und ein Angebot, das den Lohnanteil schon ausweist, macht dir die Rechnung später leichter.",
      en: "Private customers in Germany can deduct 20 % of labour costs from tax (up to EUR 1,200 a year), so a quote that already splits labour out prepares the invoice they need for it.",
    },
    fixExample: {
      de: "Davon Lohnkosten (brutto): 1.980,00 EUR, Materialkosten (brutto): 1.717,93 EUR. Rechnung und Überweisung auf unser Konto ermöglichen Ihnen den Steuerbonus nach § 35a EStG.",
      en: "Of which labour (gross): EUR 1,980.00, materials (gross): EUR 1,717.93. A proper invoice and bank transfer qualify you for the German tax credit under § 35a EStG.",
    },
    sources: ["https://www.gesetze-im-internet.de/estg/__35a.html"],
  },
  {
    id: "uk_vat_number_status",
    category: "pricing",
    markets: UK,
    weight: 2,
    appliesTo: "both",
    basis: "LAW-RELATED",
    title: { de: "USt-Status und Nummer (UK)", en: "VAT status and number shown" },
    lookFor:
      "ok = the quote says whether prices include VAT, the VAT rate used (20 %, or a reduced rate where applicable) and, if the business is VAT-registered, the VAT number; if not VAT-registered, it says so. weak = 'plus VAT' without rate or amount. missing = no VAT statement. The domestic reverse charge applies to VAT/CIS-registered businesses, never to homeowners.",
    whyItMatters: {
      de: "Ohne klaren USt-Status vermutet der Kunde versteckte 20 % und lehnt ab, oder er zahlt ungefragt weniger und du trägst die Differenz.",
      en: "Without a clear VAT status the customer either assumes a hidden 20 % and walks away, or pays less and you absorb the difference.",
    },
    fixExample: {
      de: "Preise inkl. 20 % USt. USt-Nr. GB 000 0000 00.",
      en: "All prices include VAT at 20 %. VAT reg. no. GB 000 0000 00.",
    },
    sources: [
      "https://www.gov.uk/vat-record-keeping/vat-invoices",
      "https://www.gov.uk/guidance/vat-domestic-reverse-charge-for-building-and-construction-services",
      FMB,
    ],
  },
  {
    id: "price_escalation",
    category: "pricing",
    markets: BOTH,
    weight: 2,
    appliesTo: "both",
    basis: "BEST-PRACTICE",
    title: { de: "Preisanpassung bei Materialkosten", en: "Material price change clause" },
    lookFor:
      "Judge only price protection; the missing validity date itself is judged under validity_period. Exactly one status applies. ok = a validity date is given, OR a clause that names the material, the trigger and the calculation and works in both directions, OR the document gives no sign of a long lead time (start within about four months) and names no volatile materials (roof timber, insulation, copper) and has no price reservation. weak = a generic reservation ('Preisänderungen vorbehalten', 'Änderungen vorbehalten', 'Preise freibleibend') that names no material, trigger or calculation, without a validity date or proper clause. missing = no validity date, no clause and no reservation, AND the document shows a long lead time (start more than four months away) or names volatile materials (roof timber, insulation, copper). Never advise a price-increase clause towards private customers for work to be delivered within four months after the contract is concluded (void in standard terms, § 309 Nr. 1 BGB; the four months run from conclusion of the contract, not from the start date): advise a validity date instead. A clause is only worth suggesting for business customers or for work delivered later than four months after the contract.",
    whyItMatters: {
      de: "Steigt ein Rohstoff zwischen Angebot und Auftrag, trägst du den Verlust, wenn dein Festpreis nichts anderes sagt, und eine vage Klausel hilft dir nicht, weil sie in Standardbedingungen gegenüber Privatkunden unwirksam sein kann.",
      en: "If material prices rise between quote and job, you carry the loss under a fixed price, and a vague clause will not rescue you (in the UK a trader cannot charge more merely because costs went up).",
    },
    fixExample: {
      de: "Dieses Angebot gilt bis 31.12.2026. Liegt der Beginn mehr als 4 Monate nach Auftrag, passen wir den Preis für Dämmstoff nach Nachweis des aktuellen Listenpreises an (auch nach unten).",
      en: "This quote is valid until 31 December 2026 and the price is fixed for work starting by 31 March 2027. For later starts we will agree a revised price with you before we order materials.",
    },
    sources: [BGB("309"), DHZ_TERMS, CA_COST],
  },

  // ---------------------------------------------------------------- protection
  {
    id: "withdrawal_info",
    category: "protection",
    markets: BOTH,
    weight: 4,
    appliesTo: "private",
    basis: "LAW-RELATED",
    title: { de: "Widerrufsbelehrung bei Vor-Ort-Vertrag", en: "Cancellation right information" },
    lookFor:
      "Applies only when the customer is private AND the document shows that the order is signed or the binding offer is made at the customer's home or elsewhere outside the business premises (e.g. 'Auftrag heute vor Ort durch Unterschrift erteilen', an order form to be signed on the spot). A survey or site visit alone does not count: if the document only mentions a prior visit and acceptance is by email or unspecified, mark na and add the hint. ok = the quote includes or clearly refers to a complete cancellation notice (DE: Widerrufsbelehrung with model withdrawal form; UK: 14-day cancellation notice and form) handed over before signing. weak = a one-line 'Widerruf nach Gesetz' or a reworded notice. missing = nothing, although the document shows on-site signing. na for business customers, when acceptance is only by email after a survey visit, or when the setting is unknown (then add a hint instead of marking missing). Do not assert a legal conclusion about survey visits.",
    whyItMatters: {
      de: "Fehlt die Belehrung, kann der Kunde bis zu 12 Monate und 14 Tage widerrufen, und wenn du schon gearbeitet hast, bleibst du im schlimmsten Fall auf Lohn und Material sitzen.",
      en: "Without the notice the customer can cancel for up to a year and 14 days, and if you have already worked you may get no pay for the work.",
    },
    fixExample: {
      de: "Widerrufsrecht: Als Verbraucher können Sie diesen Vertrag innerhalb von 14 Tagen ohne Angabe von Gründen widerrufen. Die vollständige Belehrung und das Muster-Widerrufsformular erhalten Sie mit diesem Angebot (Anlage).",
      en: "Right to cancel: you have 14 days to cancel this contract without giving a reason. Our full cancellation notice and cancellation form are attached to this quote.",
    },
    sources: [
      BGB("312b"),
      BGB("312g"),
      BGB("356"),
      "https://www.gesetze-im-internet.de/bgbeg/art_246a__4.html",
      ZDH,
      "https://www.legislation.gov.uk/uksi/2013/3134/regulation/5",
      "https://www.legislation.gov.uk/uksi/2013/3134/regulation/10",
      "https://www.legislation.gov.uk/uksi/2013/3134/regulation/30",
      "https://www.legislation.gov.uk/uksi/2013/3134/regulation/31",
    ],
  },
  {
    id: "early_start_consent",
    category: "protection",
    markets: BOTH,
    weight: 3,
    appliesTo: "private",
    basis: "LAW-RELATED",
    title: { de: "Arbeitsbeginn vor Fristende geregelt", en: "Early-start request in writing" },
    lookFor:
      "Applies only where withdrawal_info applies (private customer, signing or offer outside business premises); otherwise na. ok = a separate sentence the customer signs, in which they expressly ask the trader to begin before the cancellation period ends and acknowledge they must pay for work done if they cancel. weak = a statement that work 'can start immediately' without the customer's explicit request. missing = the document signs on site and starts or may start within 14 days, and says nothing.",
    whyItMatters: {
      de: "Beginnst du innerhalb der Widerrufsfrist ohne ausdrückliche, schriftliche Bitte des Kunden, kann er widerrufen, und du bekommst für die geleistete Arbeit nichts.",
      en: "If you start inside the cancellation period without the customer's express request on a durable medium, they can cancel and you may get nothing for the work done.",
    },
    fixExample: {
      de: "Ich verlange ausdrücklich, dass Sie vor Ablauf der Widerrufsfrist mit den Arbeiten beginnen. Mir ist bekannt, dass ich bei Widerruf den bis dahin erbrachten Teil der Leistung bezahlen muss. Datum/Unterschrift: ____",
      en: "I expressly request that work begins before the 14-day cancellation period ends. I understand that if I cancel I must pay for the work already done. Date/signature: ____",
    },
    sources: [ZDH, "https://www.legislation.gov.uk/uksi/2013/3134/regulation/36"],
  },
  {
    id: "warranty_wording",
    category: "protection",
    markets: BOTH,
    weight: 3,
    appliesTo: "both",
    basis: "LAW-RELATED",
    title: { de: "Gewährleistung korrekt formuliert", en: "Warranty wording is lawful" },
    lookFor:
      "ok = no statement that weakens statutory rights (silence is ok, because it defaults to the law), or an explicit reference to the statutory warranty ('Es gelten die gesetzlichen Mängelansprüche') possibly plus a clearly marked extra guarantee (what, how long). weak = a vague 'Garantie' without duration or terms, a period shortened below the statutory one for consumers (e.g. '6 Monate Gewährleistung'), or a clause excluding or restricting liability. Never use missing here (silence defaults to the statutory warranty). Do not state a limitation period for painters.",
    whyItMatters: {
      de: "Eine zu kurze oder vage Gewährleistungsklausel hilft dir nicht, weil eine vorformulierte Verkürzung gegenüber Verbrauchern unwirksam sein kann, und ein überzogenes \"Garantie\"-Versprechen bindet dich selbst.",
      en: "A shortened or vague warranty clause does not protect you because a shortened standard-terms clause can be void against consumers, and any \"guarantee\" you promise binds you.",
    },
    fixExample: {
      de: "Es gelten die gesetzlichen Mängelansprüche. Zusätzlich gewähren wir 5 Jahre Herstellergarantie auf das verwendete Dämmsystem; die Bedingungen liegen bei.",
      en: "Your statutory rights are unaffected. In addition we give a 5-year manufacturer guarantee on the insulation system; terms are attached.",
    },
    sources: [
      BGB("634a"),
      BGB("309"),
      DLINFOV,
      "https://www.legislation.gov.uk/ukpga/2015/15/section/50",
    ],
  },
  {
    id: "agb_vob",
    category: "protection",
    markets: DE,
    weight: 2,
    appliesTo: "both",
    basis: "LAW-RELATED",
    title: { de: "AGB/VOB/B wirksam einbezogen", en: "Terms (AGB/VOB/B) properly included" },
    lookFor:
      "ok = no AGB mentioned and none needed, OR AGB/VOB/B mentioned AND attached or handed over before the contract so the customer can acknowledge them. weak = 'Es gelten unsere AGB' or 'VOB/B Vertragsgrundlage' without attachment, or VOB/B pushed on a private customer without handing over the text (a reference to terms the customer cannot see). Never use missing here.",
    whyItMatters: {
      de: "AGB, die der Kunde vor Vertragsschluss nicht zur Kenntnis nehmen konnte, gelten nicht, und genau die Klauseln, auf die du dich später berufen willst, sind dann wertlos.",
      en: "Terms the customer could not read before signing do not apply, so the very clauses you later want to rely on are worthless.",
    },
    fixExample: {
      de: "Diesem Angebot sind unsere Allgemeinen Geschäftsbedingungen (Stand 01.2026) als Anlage beigefügt. Mit Ihrer Unterschrift bestätigen Sie, diese erhalten zu haben.",
      en: "Our general terms (version 01/2026) are attached. By signing you confirm that you have received them.",
    },
    sources: [
      DHZ_REPLY,
      "https://www.deutsche-handwerks-zeitung.de/?p=156104",
      DLINFOV,
    ],
  },
  {
    id: "uk_terms_conditions",
    category: "protection",
    markets: UK,
    weight: 2,
    appliesTo: "both",
    basis: "LAW-RELATED",
    title: { de: "Faire AGB (UK)", en: "Fair written terms of work" },
    lookFor:
      "ok = written terms (or a statement where to read them) covering at least payment, deposit, variations, cancellation and complaints, with a link or attachment and no one-sided terms (e.g. non-refundable 100 % deposit, cancellation fee far above real loss). weak = terms mentioned but not provided, or clearly one-sided. missing = no terms at all for a job above approx. GBP 1,000 (for smaller jobs a few sentences in the quote suffice).",
    whyItMatters: {
      de: "Einseitige Klauseln gelten gegenüber Verbrauchern nicht, und fehlen Bedingungen ganz, steht im Streit dein Wort gegen das des Kunden.",
      en: "Unfair terms do not bind consumers, and with no terms in writing a dispute comes down to your word against theirs.",
    },
    fixExample: {
      de: "Unsere Auftragsbedingungen sind beigefügt und umfassen Zahlung, Anzahlung, Änderungen, Rücktritt und Beschwerden.",
      en: "Our terms of work are attached and cover payment, deposit, variations, cancellation and complaints.",
    },
    sources: [
      "https://www.legislation.gov.uk/ukpga/2015/15/section/62",
      CCR2,
      FMB,
    ],
  },

  // ---------------------------------------------------------------- impression
  {
    id: "acceptance_next_step",
    category: "impression",
    markets: BOTH,
    weight: 4,
    appliesTo: "both",
    basis: "BEST-PRACTICE",
    title: { de: "Annahme und nächster Schritt", en: "How to accept, next step" },
    lookFor:
      "ok = a concrete way to accept (signature block with date, or 'Antwort per E-Mail mit Angebot angenommen'), a named contact person with direct phone or email, and the next step (e.g. 'nach Annahme vereinbare ich den Starttermin'). weak = only 'Wir freuen uns auf Ihren Auftrag', a bare signature line, or a generic contact. missing = no way to accept and no contact person.",
    whyItMatters: {
      de: "Fehlt der klare nächste Schritt, bleibt das Angebot liegen, und der Kunde nimmt das, bei dem er nur \"unterschreiben und zurückschicken\" muss.",
      en: "If the next step is unclear the quote just sits there, and the customer goes with the firm where accepting takes one signature.",
    },
    fixExample: {
      de: "Zur Annahme unterschreiben Sie bitte unten und senden das Angebot per E-Mail zurück. Ansprechpartner: Max Mustermann, Tel. 01234 567890. Danach bestätige ich den Starttermin innerhalb von 2 Werktagen.",
      en: "To accept, sign below and email the quote back. Contact: Max Mustermann, tel. 01234 567890. I will confirm your start date within 2 working days.",
    },
    sources: [FMB, "https://www.deutsche-handwerks-zeitung.de/?p=156532"],
  },
  {
    id: "proof_credentials",
    category: "impression",
    markets: BOTH,
    weight: 2,
    appliesTo: "both",
    basis: "BEST-PRACTICE",
    title: { de: "Nachweise und Referenzen", en: "Proof: insurance, credentials, references" },
    lookFor:
      "ok = at least two of: liability insurance mentioned (Betriebshaftpflicht / public liability), master craftsman or registration (Meisterbetrieb, Handwerkskammer; UK: trade body, Gas Safe, NICEIC, TrustMark where relevant), a short reference or review link, years of experience. weak = one generic claim ('seit 20 Jahren'). missing = nothing. DE service providers holding professional liability insurance must disclose insurer and territorial scope before the contract.",
    whyItMatters: {
      de: "Privatkunden wählen oft nach den Erfahrungen anderer, und ohne Nachweise bist du eine unbekannte Größe gegenüber dem Betrieb mit Bewertungen oder Verband.",
      en: "Customers lean on other people's experience, so with no proof you are an unknown next to the firm that shows insurance, membership or reviews.",
    },
    fixExample: {
      de: "Meisterbetrieb, Mitglied der Handwerkskammer Musterstadt. Betriebshaftpflicht bei Beispiel-Versicherung AG, Deckung Deutschland. Referenzen und Bewertungen: www.beispiel.example/referenzen",
      en: "Member of the Example Trade Association, public liability insurance with Example Insurance (GBP 2m cover), TrustMark registered. References: www.example.invalid/references",
    },
    sources: [DLINFOV, FMB],
  },
  {
    id: "structure_options",
    category: "impression",
    markets: BOTH,
    weight: 2,
    appliesTo: "both",
    basis: "BEST-PRACTICE",
    title: { de: "Übersicht, Gesamtsumme, Optionen", en: "Clear layout, total, options" },
    lookFor:
      "ok = logical layout (header with sender, customer block, positions in a table, highlighted total, closing block), no spelling errors, personalised wording, AND optional extras clearly marked as options and NOT included in the total (e.g. 'Option A: Deckenanstrich Flur +180 EUR'). weak = readable but cluttered, generic text, no options at all, or options mixed into the total. missing = unstructured text block or a total that cannot be found. Never claim that options win a specific percentage of jobs.",
    whyItMatters: {
      de: "Ein unordentliches Angebot signalisiert unordentliche Arbeit, und ohne Optionen sagt der Kunde bei Preisschock ganz ab, statt eine kleinere Variante zu wählen.",
      en: "A messy quote suggests messy work, and without options a customer who finds the price too high says no instead of picking a smaller variant.",
    },
    fixExample: {
      de: "Gesamtsumme: 3.697,93 EUR (brutto). Optional, nicht enthalten: Flur streichen +228,00 EUR brutto, Zargen lackieren +348,00 EUR brutto.",
      en: "Total: GBP 3,600.00 inc. VAT. Optional extras, not included: hallway repaint +GBP 220.00, door frames +GBP 340.00.",
    },
    sources: [
      "https://www.gesetze-im-internet.de/pangv_2022/__3.html",
      "https://www.deutsche-handwerks-zeitung.de/?p=156532",
    ],
  },
];

/** Items that apply to a market, in checklist order. */
export function getChecklist(market: Market): ChecklistItem[] {
  return CHECKLIST.filter((item) => item.markets.includes(market));
}

/**
 * True when "na" is a legitimate answer for the item, i.e. its lookFor
 * defines an na condition. Items for both customer types (always applicable)
 * can never be na. Used by lib/report.ts to reject an AI "na" on them.
 */
export function canBeNa(item: ChecklistItem): boolean {
  return item.appliesTo !== "both";
}

/**
 * True when an item cannot apply to the detected customer type
 * (e.g. a business-only item on a private-customer quote).
 * Used by lib/report.ts to force status "na".
 */
export function isNotApplicable(
  item: ChecklistItem,
  customerType: CustomerType,
): boolean {
  if (item.appliesTo === "both") return false;
  // Unknown customer: private-only items are na (research §5 #16: never score
  // them on a guess). Business-only items stay applicable.
  if (customerType === "unknown") return item.appliesTo === "private";
  return item.appliesTo !== customerType;
}
