import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { classifyProducer, readProducer } from "./pdfMeta";

async function pdfWith(creator?: string, producer?: string): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.addPage();
  doc.setCreator(creator ?? "");
  doc.setProducer(producer ?? "");
  return doc.save();
}

describe("readProducer", () => {
  it("detects Word in the sample PDF", async () => {
    const bytes = new Uint8Array(
      readFileSync(resolve(__dirname, "../public/beispiel-angebot.pdf")),
    );
    const info = await readProducer(bytes);
    expect(info).toMatchObject({ tool: "word", label: "Microsoft Word" });
    expect(info?.creator).toContain("Word");
  });

  it("detects LibreOffice", async () => {
    const info = await readProducer(await pdfWith("LibreOffice 7.6", "LibreOffice 7.6"));
    expect(info).toMatchObject({ tool: "libreoffice", label: "LibreOffice" });
  });

  it("returns null for non-PDF bytes", async () => {
    const random = new Uint8Array(512).map((_, i) => (i * 37 + 11) % 256);
    expect(await readProducer(random)).toBeNull();
    expect(await readProducer(new Uint8Array())).toBeNull();
  });

  it("never throws on a corrupt PDF", async () => {
    const bytes = new TextEncoder().encode("%PDF-1.7\nnot really a pdf");
    const info = await readProducer(bytes);
    expect(info === null || info.tool === "unknown").toBe(true);
  });

  it("returns unknown without useful metadata", async () => {
    const info = await readProducer(await pdfWith("", ""));
    expect(info).toEqual({ creator: null, producer: null, tool: "unknown", label: null });
  });
});

describe("classifyProducer", () => {
  it.each([
    ["Microsoft® Word für Microsoft 365", null, "word"],
    ["Word", "Microsoft: Print To PDF", "word"],
    [null, "Microsoft® Excel® 2019", "excel"],
    ["Writer", "LibreOffice 24.2", "libreoffice"],
    [null, "OpenOffice.org 3.2", "libreoffice"],
    ["Pages", "macOS Version 14.5 Quartz PDFContext", "pages"],
    [null, "Skia/PDF m126 Google Docs Renderer", "google-docs"],
    ["plancraft", null, "trade-software"],
    ["HERO Software GmbH", null, "trade-software"],
    ["Lexware office", null, "trade-software"],
    ["Adobe Scan for Android", null, "scanner"],
    ["CamScanner", null, "scanner"],
    ["Microsoft Lens", null, "scanner"],
    ["Notes", "iOS Version 17 Quartz PDFContext", "scanner"],
    ["Chrome", "Skia/PDF m126", "unknown"],
  ])("%s / %s -> %s", (creator, producer, tool) => {
    expect(classifyProducer(creator, producer).tool).toBe(tool);
  });
});
