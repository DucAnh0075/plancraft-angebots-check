export function toBase64(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("base64");
}

/**
 * Wraps pasted quote text in explicit delimiters so the model can tell the
 * document (data) from the instructions. A delimiter tag inside the text is
 * neutralised so the text cannot break out of the block.
 */
export function wrapDocumentText(bytes: Uint8Array): string {
  const text = new TextDecoder("utf-8").decode(bytes);
  const safe = text.replace(/<\/?quote_document>/gi, "[tag removed]");
  return `<quote_document>\n${safe}\n</quote_document>`;
}
