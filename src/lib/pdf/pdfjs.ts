import type { PDFDocumentProxy } from "pdfjs-dist";

let libPromise: Promise<typeof import("pdfjs-dist")> | null = null;

async function getLib() {
  if (!libPromise) {
    libPromise = (async () => {
      const lib = await import("pdfjs-dist");
      const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
      lib.GlobalWorkerOptions.workerSrc = worker.default;
      return lib;
    })();
  }
  return libPromise;
}

export async function loadPdf(bytes: Uint8Array): Promise<PDFDocumentProxy> {
  const lib = await getLib();
  // pdf.js transfers/detaches the buffer, so always hand it a copy
  return lib.getDocument({ data: new Uint8Array(bytes) }).promise;
}

export async function renderPageToCanvas(
  doc: PDFDocumentProxy,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  scale: number,
  rotationDelta = 0,
) {
  const page = await doc.getPage(pageNumber);
  const viewport = page.getViewport({
    scale,
    rotation: (page.rotate + rotationDelta) % 360,
  });
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  await page.render({ canvas, canvasContext: ctx, viewport }).promise;
}

export async function getPageSizes(doc: PDFDocumentProxy) {
  const sizes: Array<{ pw: number; ph: number }> = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const vp = page.getViewport({ scale: 1 });
    sizes.push({ pw: vp.width, ph: vp.height });
  }
  return sizes;
}

export async function extractPageText(doc: PDFDocumentProxy, pageNumber: number) {
  const page = await doc.getPage(pageNumber);
  const content = await page.getTextContent();
  return content.items
    .map((i) => ("str" in i ? i.str : ""))
    .join(" ")
    .replace(/\s+/g, " ");
}
