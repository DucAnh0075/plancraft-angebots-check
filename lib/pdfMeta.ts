import { PDFDocument } from "pdf-lib";
import type { ProducerInfo, ProducerTool } from "./types";

/**
 * Reads /Creator and /Producer from a PDF with pdf-lib and classifies the
 * tool (Word, Excel, LibreOffice, Pages, Google Docs, known trade software,
 * scanner apps). Never throws: returns null for non-PDFs or unreadable files.
 */

type Rule = { tool: ProducerTool; pattern: RegExp; label: string };

// Order matters: first match wins. Scanner and trade software come first so a
// scan made with an Office-branded app is not reported as Word.
const RULES: Rule[] = [
  { tool: "scanner", pattern: /adobe\s*scan/i, label: "Adobe Scan" },
  { tool: "scanner", pattern: /camscanner/i, label: "CamScanner" },
  {
    tool: "scanner",
    pattern: /(microsoft|office)\s*lens/i,
    label: "Microsoft Lens",
  },
  { tool: "scanner", pattern: /genius\s*scan/i, label: "Genius Scan" },
  { tool: "scanner", pattern: /scanbot/i, label: "Scanbot" },
  { tool: "scanner", pattern: /\bnotes\b.*quartz|quartz.*\bnotes\b/i, label: "Notizen (iOS)" },
  { tool: "trade-software", pattern: /plancraft/i, label: "Plancraft" },
  { tool: "trade-software", pattern: /\bhero\b/i, label: "HERO" },
  { tool: "trade-software", pattern: /tooltime/i, label: "ToolTime" },
  { tool: "trade-software", pattern: /craftnote/i, label: "Craftnote" },
  { tool: "trade-software", pattern: /openhandwerk/i, label: "openHandwerk" },
  { tool: "trade-software", pattern: /das\s+programm/i, label: "Das Programm" },
  { tool: "trade-software", pattern: /lexware|lexoffice/i, label: "Lexware" },
  { tool: "trade-software", pattern: /sevdesk/i, label: "sevDesk" },
  { tool: "trade-software", pattern: /topkontor/i, label: "TopKontor" },
  { tool: "trade-software", pattern: /\bpds\b/i, label: "pds" },
  { tool: "trade-software", pattern: /\blabel\b/i, label: "Label" },
  { tool: "trade-software", pattern: /mos['’]?aik/i, label: "MOS'aik" },
  { tool: "word", pattern: /\bword\b/i, label: "Microsoft Word" },
  { tool: "excel", pattern: /\bexcel\b/i, label: "Microsoft Excel" },
  { tool: "libreoffice", pattern: /libreoffice/i, label: "LibreOffice" },
  { tool: "libreoffice", pattern: /openoffice/i, label: "OpenOffice" },
  { tool: "google-docs", pattern: /google\s*docs/i, label: "Google Docs" },
  { tool: "google-docs", pattern: /skia\/pdf.*\bdocs\b|\bdocs\b.*skia\/pdf/i, label: "Google Docs" },
  { tool: "pages", pattern: /\bpages\b/i, label: "Apple Pages" },
];

function clean(value: string | undefined): string | null {
  const v = value?.replace(/\0/g, "").trim();
  return v ? v : null;
}

export function classifyProducer(
  creator: string | null,
  producer: string | null,
): Pick<ProducerInfo, "tool" | "label"> {
  const text = `${creator ?? ""} | ${producer ?? ""}`;
  const hit = RULES.find((r) => r.pattern.test(text));
  return hit ? { tool: hit.tool, label: hit.label } : { tool: "unknown", label: null };
}

function looksLikePdf(bytes: Uint8Array): boolean {
  const head = String.fromCharCode(...bytes.subarray(0, 1024));
  return head.includes("%PDF-");
}

export async function readProducer(
  bytes: Uint8Array,
): Promise<ProducerInfo | null> {
  try {
    if (!bytes || bytes.length < 8 || !looksLikePdf(bytes)) return null;
    const doc = await PDFDocument.load(bytes, {
      ignoreEncryption: true,
      updateMetadata: false,
    });
    const creator = clean(doc.getCreator());
    const producer = clean(doc.getProducer());
    return { creator, producer, ...classifyProducer(creator, producer) };
  } catch {
    return null;
  }
}
