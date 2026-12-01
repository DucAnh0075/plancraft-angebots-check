import type { SupportedMimeType } from "../types";

/** Detects the real file type from magic bytes. Null if not supported. */
export function sniffMimeType(
  bytes: Uint8Array,
): Exclude<SupportedMimeType, "text/plain"> | null {
  const startsWith = (sig: number[]) =>
    bytes.length >= sig.length && sig.every((b, i) => bytes[i] === b);
  if (startsWith([0x25, 0x50, 0x44, 0x46])) return "application/pdf"; // %PDF
  if (startsWith([0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith([0x89, 0x50, 0x4e, 0x47])) return "image/png";
  return null;
}
