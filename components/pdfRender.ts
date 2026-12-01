/**
 * Renders the first pages of a PDF to JPEG data URLs in the browser.
 * pdfjs-dist is loaded with a dynamic import so it never reaches the server
 * bundle or the initial client bundle.
 */
export interface RenderedPdf {
  pages: string[];
  totalPages: number;
}

export async function renderPdfPages(
  source: ArrayBuffer,
  maxPages = 2,
  targetWidth = 900,
): Promise<RenderedPdf> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();

  const task = pdfjs.getDocument({ data: new Uint8Array(source) });
  const doc = await task.promise;
  const pages: string[] = [];
  const count = Math.min(doc.numPages, maxPages);
  for (let i = 1; i <= count; i++) {
    const page = await doc.getPage(i);
    const base = page.getViewport({ scale: 1 });
    const scale = targetWidth / base.width;
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    await page.render({ canvas, viewport }).promise;
    pages.push(canvas.toDataURL("image/jpeg", 0.85));
    page.cleanup();
  }
  const totalPages = doc.numPages;
  void task.destroy();
  return { pages, totalPages };
}
