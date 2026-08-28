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

  // Cancel any existing render tasks on this canvas if we were tracking them
  // For now, we just ensure we await the current one.
  return page.render({ canvas, canvasContext: ctx, viewport }).promise;
}

export async function renderTextLayer(
  doc: import("pdfjs-dist").PDFDocumentProxy,
  pageNumber: number,
  container: HTMLElement,
  scale: number,
  rotationDelta = 0,
) {
  const lib = await getLib();
  const page = await doc.getPage(pageNumber);
  const viewport = page.getViewport({
    scale,
    rotation: (page.rotate + rotationDelta) % 360,
  });

  container.innerHTML = "";
  const content = await page.getTextContent();

  // Use the modern API or fallback
  try {
    if (typeof (lib as any).renderTextLayer === 'function') {
      return (lib as any).renderTextLayer({
        textContentSource: content,
        container,
        viewport,
      }).promise;
    }
  } catch (e) {
    console.warn("Standard renderTextLayer failed", e);
  }
  return null;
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
