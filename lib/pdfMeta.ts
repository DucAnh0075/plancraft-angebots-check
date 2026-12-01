import type { ProducerInfo } from "./types";

/**
 * OWNER: B3 (domain logic).
 * Reads /Creator and /Producer from a PDF with pdf-lib and classifies the
 * tool (Word, Excel, LibreOffice, Pages, Google Docs, known trade software,
 * scanner apps). Never throws: returns null for non-PDFs or unreadable files.
 */
export async function readProducer(
  bytes: Uint8Array,
): Promise<ProducerInfo | null> {
  void bytes;
  return null;
}
