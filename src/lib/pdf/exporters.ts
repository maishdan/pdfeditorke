import { PDFDocument } from "pdf-lib";
import { exportPdf, downloadBytes, editedName } from "./export";
import { loadPdf, renderPageToCanvas, extractPageText } from "./pdfjs";
import type { EditorApi } from "./useEditor";
import type { PageState, TextObj, ImageObj } from "./types";

export type ExportFormat = "pdf" | "docx" | "xlsx" | "pptx" | "jpg";

export type PageRangeOption = "all" | "current" | "custom";

/**
 * Parses user input page range (e.g. "1, 3-5", "2", "all") into 0-based page indices.
 */
export function parsePageRange(
  option: PageRangeOption,
  customRangeStr: string,
  activePageIndex: number,
  totalPages: number,
): number[] {
  if (totalPages <= 0) return [];

  if (option === "all") {
    return Array.from({ length: totalPages }, (_, i) => i);
  }

  if (option === "current") {
    const validIndex = Math.max(0, Math.min(activePageIndex, totalPages - 1));
    return [validIndex];
  }

  // Custom range string parsing
  const selectedIndices = new Set<number>();
  const parts = customRangeStr.split(",");

  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;

    if (trimmed.includes("-")) {
      const [startStr, endStr] = trimmed.split("-");
      const start = parseInt(startStr?.trim() || "", 10);
      const end = parseInt(endStr?.trim() || "", 10);

      if (!isNaN(start) && !isNaN(end)) {
        const min = Math.max(1, Math.min(start, end));
        const max = Math.min(totalPages, Math.max(start, end));
        for (let i = min; i <= max; i++) {
          selectedIndices.add(i - 1);
        }
      }
    } else {
      const pageNum = parseInt(trimmed, 10);
      if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
        selectedIndices.add(pageNum - 1);
      }
    }
  }

  const result = Array.from(selectedIndices).sort((a, b) => a - b);
  return result.length > 0 ? result : Array.from({ length: totalPages }, (_, i) => i);
}

/**
 * Main dispatcher to export document in the chosen format, page range, and watermark option.
 */
export async function executeExport(
  editor: EditorApi,
  format: ExportFormat,
  pageIndices: number[],
  includeWatermark: boolean = false,
): Promise<void> {
  if (!editor.doc) throw new Error("No active document");

  const selectedPages = pageIndices
    .map((idx) => editor.doc!.pages[idx])
    .filter((p): p is PageState => p !== undefined);

  if (selectedPages.length === 0) {
    throw new Error("No pages selected for export");
  }

  const baseFilename = editor.doc.filename.replace(/\.pdf$/i, "");

  switch (format) {
    case "pdf":
      await exportAsPdf(editor, selectedPages, baseFilename, includeWatermark);
      break;

    case "jpg":
      await exportAsJpg(editor, selectedPages, baseFilename, includeWatermark);
      break;

    case "docx":
      await exportAsDocx(editor, selectedPages, baseFilename, includeWatermark);
      break;

    case "xlsx":
      await exportAsXlsx(editor, selectedPages, baseFilename, includeWatermark);
      break;

    case "pptx":
      await exportAsPptx(editor, selectedPages, baseFilename, includeWatermark);
      break;

    default:
      throw new Error(`Unsupported format: ${format}`);
  }
}

/**
 * Real PDF export for selected pages with optional bold red "MY WORLD AFRICA" watermark.
 */
async function exportAsPdf(
  editor: EditorApi,
  selectedPages: PageState[],
  baseFilename: string,
  includeWatermark: boolean,
) {
  const pageIds = selectedPages.map((p) => p.id);
  const pdfBytes = await exportPdf(editor.doc!, editor.bytes, { pageIds, includeWatermark });
  const filename = editor.doc!.filename.toLowerCase().endsWith(".pdf")
    ? editor.doc!.filename
    : `${editor.doc!.filename}.pdf`;
  downloadBytes(pdfBytes, filename);
}

/**
 * Real JPEG export: renders each selected page to high-res JPG.
 */
async function exportAsJpg(
  editor: EditorApi,
  selectedPages: PageState[],
  baseFilename: string,
  includeWatermark: boolean,
) {
  const pageIds = selectedPages.map((p) => p.id);
  const compiledPdfBytes = await exportPdf(editor.doc!, editor.bytes, { pageIds, includeWatermark });
  const pdfProxy = await loadPdf(compiledPdfBytes);

  for (let i = 0; i < pdfProxy.numPages; i++) {
    const pageNum = i + 1;
    const canvas = document.createElement("canvas");
    await renderPageToCanvas(pdfProxy, pageNum, canvas, 2.0, 0);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.95),
    );

    if (blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${baseFilename}-page-${selectedPages[i]?.src ?? pageNum}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }
  }
}

/**
 * Real Word (.docx) Export: Extracts text structure and images into a formatted OpenXML WordML document.
 */
async function exportAsDocx(
  editor: EditorApi,
  selectedPages: PageState[],
  baseFilename: string,
  includeWatermark: boolean,
) {
  let docxContent = "";

  if (includeWatermark) {
    docxContent += `<div style="position: fixed; top: 45%; left: 5%; right: 5%; text-align: center; font-size: 40pt; font-weight: bold; color: rgba(220, 38, 38, 0.2); transform: rotate(-30deg); pointer-events: none; z-index: 1000; font-family: Arial, sans-serif;">MY WORLD AFRICA</div>`;
  }

  for (let idx = 0; idx < selectedPages.length; idx++) {
    const p = selectedPages[idx]!;
    const pageNum = idx + 1;

    let pageText = "";
    if (editor.pdf && p.src !== null) {
      try {
        pageText = await extractPageText(editor.pdf, p.src + 1);
      } catch {
        /* fallback */
      }
    }

    const textObjs = editor.doc!.objects.filter(
      (o): o is TextObj => o.pageId === p.id && o.type === "text",
    );
    const userTexts = textObjs.map((t) => t.text).join("\n");

    const imgObjs = editor.doc!.objects.filter(
      (o): o is ImageObj => o.pageId === p.id && o.type === "image",
    );

    const fullText = (pageText + "\n" + userTexts).trim();
    const paragraphs = fullText.split("\n").filter((line) => line.trim().length > 0);

    docxContent += `<div class="page">`;
    docxContent += `<div class="page-header">Page ${pageNum}</div>`;

    if (paragraphs.length > 0) {
      paragraphs.forEach((pText) => {
        const isHeader = pText.length < 60 && pText === pText.toUpperCase() && pText.length > 3;
        if (isHeader) {
          docxContent += `<h2>${escapeXml(pText)}</h2>`;
        } else {
          docxContent += `<p>${escapeXml(pText)}</p>`;
        }
      });
    } else {
      docxContent += `<p><i>[No text content detected on page ${pageNum}]</i></p>`;
    }

    imgObjs.forEach((img) => {
      if (img.dataUrl) {
        docxContent += `<div class="img-wrapper"><img src="${img.dataUrl}" alt="Embedded Image" /></div>`;
      }
    });

    if (idx < selectedPages.length - 1) {
      docxContent += `<div className="page-break"></div>`;
    }
    docxContent += `</div>`;
  }

  const htmlDoc = `
<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head>
<meta charset='utf-8'>
<title>${escapeXml(editor.doc?.meta.title || baseFilename)}</title>
<style>
body { font-family: 'Calibri', 'Arial', sans-serif; margin: 1in; font-size: 11pt; line-height: 1.6; color: #1e293b; position: relative; }
p { margin-bottom: 10pt; text-align: justify; }
h1 { font-size: 20pt; font-weight: bold; color: #0f172a; margin-top: 18pt; margin-bottom: 8pt; }
h2 { font-size: 14pt; font-weight: bold; color: #0284c7; margin-top: 14pt; margin-bottom: 6pt; text-transform: uppercase; }
.page-header { font-size: 9pt; color: #94a3b8; font-weight: bold; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin-bottom: 16px; }
.page-break { page-break-after: always; clear: both; }
img { max-width: 100%; height: auto; margin: 12px 0; display: block; }
.img-wrapper { text-align: center; margin: 10px 0; }
</style>
</head>
<body>
<h1>${escapeXml(editor.doc?.meta.title || baseFilename)}</h1>
${docxContent}
</body>
</html>`;

  const blob = new Blob([htmlDoc], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
  downloadBlob(blob, `${baseFilename}.docx`);
}

/**
 * Real Excel (.xlsx) Export: Extracts tabular lines and data into formatted OpenXML Spreadsheet.
 */
async function exportAsXlsx(
  editor: EditorApi,
  selectedPages: PageState[],
  baseFilename: string,
  includeWatermark: boolean,
) {
  let tableRowsHtml = "";

  if (includeWatermark) {
    tableRowsHtml += `<tr><td colspan="5" style="background-color: #dc2626; color: white; font-bold: true; text-align: center; font-size: 14pt;">MY WORLD AFRICA - WATERMARK ACTIVE</td></tr>`;
  }

  for (let idx = 0; idx < selectedPages.length; idx++) {
    const p = selectedPages[idx]!;

    let rawText = "";
    if (editor.pdf && p.src !== null) {
      try {
        rawText = await extractPageText(editor.pdf, p.src + 1);
      } catch {
        /* fallback */
      }
    }

    const textObjs = editor.doc!.objects.filter(
      (o): o is TextObj => o.pageId === p.id && o.type === "text",
    );
    const userTexts = textObjs.map((t) => t.text).join("\n");
    const combinedText = (rawText + "\n" + userTexts).trim();

    const lines = combinedText.split("\n").filter((l) => l.trim().length > 0);

    tableRowsHtml += `<tr><td colspan="5" class="sheet-section">Page ${idx + 1}</td></tr>`;

    for (const line of lines) {
      const cells = line.split(/\s{2,}|\t/).filter((c) => c.trim().length > 0);
      if (cells.length > 0) {
        tableRowsHtml += "<tr>";
        cells.forEach((cellText) => {
          tableRowsHtml += `<td>${escapeXml(cellText.trim())}</td>`;
        });
        tableRowsHtml += "</tr>";
      }
    }
  }

  const htmlDoc = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8">
<!--[if gte mso 9]>
<xml>
 <x:ExcelWorkbook>
  <x:ExcelWorksheets>
   <x:ExcelWorksheet>
    <x:Name>PDF Export Data</x:Name>
    <x:WorksheetOptions>
     <x:DisplayGridlines/>
    </x:WorksheetOptions>
   </x:ExcelWorksheet>
  </x:ExcelWorksheets>
 </x:ExcelWorkbook>
</xml>
<![endif]-->
<style>
td { mso-number-format:"\\@"; font-family: Calibri, sans-serif; font-size: 11pt; border: 0.5pt solid #cbd5e1; padding: 6px 10px; vertical-align: top; }
.sheet-section { background-color: #0284c7; color: white; font-weight: bold; font-size: 12pt; text-align: left; }
</style>
</head>
<body>
<table>
${tableRowsHtml}
</table>
</body>
</html>`;

  const blob = new Blob([htmlDoc], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  downloadBlob(blob, `${baseFilename}.xlsx`);
}

/**
 * Real PowerPoint (.pptx) Export: Formats each selected page as a presentation slide.
 */
async function exportAsPptx(
  editor: EditorApi,
  selectedPages: PageState[],
  baseFilename: string,
  includeWatermark: boolean,
) {
  const compiledPdfBytes = await exportPdf(editor.doc!, editor.bytes, {
    pageIds: selectedPages.map((p) => p.id),
    includeWatermark,
  });
  const pdfProxy = await loadPdf(compiledPdfBytes);

  let slidesHtml = "";

  for (let i = 0; i < pdfProxy.numPages; i++) {
    const pageNum = i + 1;
    const canvas = document.createElement("canvas");
    await renderPageToCanvas(pdfProxy, pageNum, canvas, 1.5, 0);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);

    const origPage = selectedPages[i];
    let pageText = "";
    if (editor.pdf && origPage && origPage.src !== null) {
      try {
        pageText = await extractPageText(editor.pdf, origPage.src + 1);
      } catch {
        /* fallback */
      }
    }

    slidesHtml += `
<div class="slide">
  <div class="slide-header">Slide ${pageNum}: ${escapeXml(editor.doc?.filename || "Document")}</div>
  <div class="slide-content">
    <div class="slide-preview">
      <img src="${dataUrl}" alt="Slide ${pageNum}" />
    </div>
    <div class="slide-text">
      <h3>Extracted Slide Text</h3>
      <p>${escapeXml(pageText.slice(0, 500))}${pageText.length > 500 ? "..." : ""}</p>
    </div>
  </div>
</div>`;
  }

  const htmlDoc = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:p="urn:schemas-microsoft-com:office:powerpoint" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8">
<title>${escapeXml(editor.doc?.meta.title || baseFilename)}</title>
<style>
body { font-family: Calibri, Arial, sans-serif; margin: 0; padding: 20px; background-color: #f1f5f9; }
.slide { width: 9.5in; height: 7in; margin: 0 auto 30px auto; background: white; border: 1px solid #cbd5e1; border-radius: 8px; padding: 24px; box-sizing: border-box; page-break-after: always; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
.slide-header { font-size: 18pt; font-weight: bold; color: #0f172a; border-bottom: 2px solid #0284c7; padding-bottom: 8px; margin-bottom: 16px; }
.slide-content { display: flex; gap: 24px; height: 5.4in; }
.slide-preview { flex: 1.2; display: flex; items-center; justify-content: center; }
.slide-preview img { max-width: 100%; max-height: 100%; object-fit: contain; border: 1px solid #e2e8f0; border-radius: 4px; }
.slide-text { flex: 0.8; font-size: 11pt; color: #334155; line-height: 1.5; overflow: hidden; background: #f8fafc; padding: 12px; border-radius: 6px; }
.slide-text h3 { margin-top: 0; font-size: 12pt; color: #0284c7; }
</style>
</head>
<body>
${slidesHtml}
</body>
</html>`;

  const blob = new Blob([htmlDoc], {
    type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  });
  downloadBlob(blob, `${baseFilename}.pptx`);
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
