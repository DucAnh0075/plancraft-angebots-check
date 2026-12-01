/**
 * Typesets the fictional, deliberately flawed sample quote
 * (SAMPLE_QUOTE in lib/demo.ts) into public/beispiel-angebot.pdf.
 * Run: npm run sample:pdf
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import { DEMO_PRODUCER, SAMPLE_QUOTE as Q } from "../lib/demo";

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 56;
const CONTENT_W = PAGE_W - 2 * MARGIN;
const INK = rgb(0.1, 0.1, 0.12);
const MUTED = rgb(0.4, 0.4, 0.44);
const ACCENT = rgb(0.13, 0.32, 0.52);

async function main() {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  let page: PDFPage = doc.addPage([PAGE_W, PAGE_H]);
  let y = PAGE_H - MARGIN;

  const ensure = (needed: number) => {
    if (y - needed < MARGIN) {
      page = doc.addPage([PAGE_W, PAGE_H]);
      y = PAGE_H - MARGIN;
    }
  };

  const text = (
    s: string,
    x: number,
    size: number,
    f: PDFFont = font,
    color = INK,
  ) => page.drawText(s, { x, y, size, font: f, color });

  const wrap = (s: string, f: PDFFont, size: number, width: number) => {
    const lines: string[] = [];
    let line = "";
    for (const word of s.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (f.widthOfTextAtSize(next, size) > width && line) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
    return lines;
  };

  const paragraph = (s: string, size = 10, gap = 6) => {
    for (const line of wrap(s, font, size, CONTENT_W)) {
      ensure(size + 4);
      text(line, MARGIN, size);
      y -= size + 4;
    }
    y -= gap;
  };

  // Letterhead
  Q.letterhead.forEach((line, i) => {
    text(line, MARGIN, i === 0 ? 15 : 9, i === 0 ? bold : font, i === 0 ? ACCENT : MUTED);
    y -= i === 0 ? 20 : 12;
  });
  page.drawLine({
    start: { x: MARGIN, y: y + 2 },
    end: { x: PAGE_W - MARGIN, y: y + 2 },
    thickness: 0.8,
    color: ACCENT,
  });
  y -= 30;

  // Customer block and date
  const blockTop = y;
  Q.customer.forEach((line) => {
    text(line, MARGIN, 10);
    y -= 14;
  });
  const dateW = font.widthOfTextAtSize(Q.dateLine, 10);
  page.drawText(Q.dateLine, {
    x: PAGE_W - MARGIN - dateW,
    y: blockTop,
    size: 10,
    font,
    color: INK,
  });
  y -= 22;

  // Title and subject
  text(Q.title, MARGIN, 13, bold);
  y -= 22;
  paragraph(Q.object, 10, 10);
  paragraph(Q.salutation, 10, 4);
  paragraph(Q.intro, 10, 10);

  // Table
  const cols = [
    { x: MARGIN, w: 28, align: "l" as const },
    { x: MARGIN + 28, w: 214, align: "l" as const },
    { x: MARGIN + 242, w: 40, align: "r" as const },
    { x: MARGIN + 292, w: 40, align: "l" as const },
    { x: MARGIN + 332, w: 70, align: "r" as const },
    { x: MARGIN + 402, w: CONTENT_W - 402, align: "r" as const },
  ];
  const cell = (s: string, i: number, f: PDFFont, size: number) => {
    const c = cols[i];
    const w = f.widthOfTextAtSize(s, size);
    const x = c.align === "r" ? c.x + c.w - w : c.x + (i === 3 ? 6 : 0);
    page.drawText(s, { x, y, size, font: f, color: INK });
  };
  ensure(120);
  page.drawRectangle({
    x: MARGIN,
    y: y - 5,
    width: CONTENT_W,
    height: 18,
    color: rgb(0.92, 0.94, 0.97),
  });
  Q.tableHeader.forEach((h, i) => cell(h, i, bold, 9));
  y -= 20;
  Q.rows.forEach((row) => {
    ensure(20);
    row.forEach((v, i) => cell(v, i, font, 9.5));
    page.drawLine({
      start: { x: MARGIN, y: y - 5 },
      end: { x: PAGE_W - MARGIN, y: y - 5 },
      thickness: 0.3,
      color: rgb(0.8, 0.8, 0.83),
    });
    y -= 19;
  });
  y -= 6;

  // Totals
  Q.totals.forEach(([label, amount], i) => {
    ensure(20);
    const f = i === 0 ? bold : font;
    const w = f.widthOfTextAtSize(amount, 10);
    text(label, MARGIN + 242, 10, f);
    page.drawText(amount, {
      x: PAGE_W - MARGIN - w,
      y,
      size: 10,
      font: f,
      color: INK,
    });
    y -= 16;
  });
  y -= 12;

  // Terms
  Q.paragraphs.forEach((p) => paragraph(p, 10, 6));
  y -= 6;
  Q.closing.forEach((line, i) => {
    ensure(40);
    text(line, MARGIN, 10);
    y -= i === 0 ? 30 : 16;
  });
  y -= 14;
  ensure(60);
  text(Q.signature[0], MARGIN, 10);
  y -= 12;
  text(Q.signature[1], MARGIN + 70, 8, font, MUTED);

  doc.setTitle("Angebot Nr. 2026-0142");
  doc.setAuthor("Malerbetrieb Mustermann");
  doc.setSubject("Angebot (Beispiel, frei erfunden)");
  doc.setCreator(DEMO_PRODUCER.creator ?? "");
  doc.setProducer(DEMO_PRODUCER.producer ?? "");
  const fixed = new Date("2026-12-01T09:00:00Z");
  doc.setCreationDate(fixed);
  doc.setModificationDate(fixed);

  const bytes = await doc.save({ useObjectStreams: false });
  const out = resolve(
    dirname(fileURLToPath(import.meta.url)),
    "../public/beispiel-angebot.pdf",
  );
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, bytes);
  console.log(`wrote ${out} (${bytes.length} bytes, ${doc.getPageCount()} page(s))`);
}

void main();
