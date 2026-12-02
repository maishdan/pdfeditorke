import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

interface ZipEntry {
  filename: string;
  compressedSize: number;
  uncompressedSize: number;
  compressionMethod: number;
  offset: number;
  dataOffset: number;
}

function parseZip(buffer: ArrayBuffer): ZipEntry[] {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const entries: ZipEntry[] = [];
  let pos = 0;

  while (pos < bytes.length - 30) {
    const sig = view.getUint32(pos, true);
    if (sig !== 0x04034b50) {
      pos++;
      continue;
    }

    const compressionMethod = view.getUint16(pos + 8, true);
    const compressedSize = view.getUint32(pos + 18, true);
    const uncompressedSize = view.getUint32(pos + 22, true);
    const filenameLen = view.getUint16(pos + 26, true);
    const extraLen = view.getUint16(pos + 28, true);

    const filenameBytes = bytes.subarray(pos + 30, pos + 30 + filenameLen);
    const filename = new TextDecoder("utf-8").decode(filenameBytes);
    const dataOffset = pos + 30 + filenameLen + extraLen;

    entries.push({
      filename,
      compressedSize,
      uncompressedSize,
      compressionMethod,
      offset: pos,
      dataOffset,
    });

    pos = dataOffset + compressedSize;
  }

  return entries;
}

async function decompressDeflate(compressedBytes: Uint8Array): Promise<Uint8Array> {
  try {
    if (typeof DecompressStream !== "undefined") {
      const ds = new DecompressStream("deflate-raw");
      const writer = ds.writable.getWriter();
      writer.write(compressedBytes);
      writer.close();

      const response = new Response(ds.readable);
      const decompressedArrayBuffer = await response.arrayBuffer();
      return new Uint8Array(decompressedArrayBuffer);
    }
  } catch (e) {
    console.warn("DecompressStream failed, fallback:", e);
  }
  return compressedBytes;
}

function extractParagraphsFromXml(xmlText: string): Array<{ text: string; isHeader: boolean }> {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, "text/xml");
  const paragraphs: Array<{ text: string; isHeader: boolean }> = [];

  const pNodes = xmlDoc.getElementsByTagName("w:p");
  for (let i = 0; i < pNodes.length; i++) {
    const p = pNodes[i]!;
    const textRuns = p.getElementsByTagName("w:t");
    let pText = "";
    for (let j = 0; j < textRuns.length; j++) {
      pText += textRuns[j]!.textContent || "";
    }

    pText = pText.trim();
    if (pText.length > 0) {
      const pStyle = p.getElementsByTagName("w:pStyle")[0];
      const styleVal = pStyle?.getAttribute("w:val")?.toLowerCase() || "";
      const isHeader =
        styleVal.includes("heading") ||
        styleVal.includes("title") ||
        (pText.length < 60 && pText === pText.toUpperCase() && pText.length > 3);

      paragraphs.push({ text: pText, isHeader });
    }
  }

  return paragraphs;
}

function wrapText(text: string, font: any, fontSize: number, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const width = font.widthOfTextAtSize(testLine, fontSize);
    if (width <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }

  if (currentLine) lines.push(currentLine);
  return lines.length > 0 ? lines : [text];
}

/**
 * Converts a Word document (.docx / .doc) into a valid PDF document Uint8Array.
 */
export async function convertDocxToPdfBytes(file: File): Promise<Uint8Array> {
  const buffer = await file.arrayBuffer();
  let xmlText = "";

  try {
    const entries = parseZip(buffer);
    const docEntry = entries.find((e) => e.filename === "word/document.xml");

    if (docEntry) {
      const compressedData = new Uint8Array(buffer, docEntry.dataOffset, docEntry.compressedSize);
      let decompressed: Uint8Array;
      if (docEntry.compressionMethod === 8) {
        decompressed = await decompressDeflate(compressedData);
      } else {
        decompressed = compressedData;
      }
      xmlText = new TextDecoder("utf-8").decode(decompressed);
    }
  } catch (err) {
    console.warn("ZIP parsing error, attempting raw text decoding:", err);
  }

  if (!xmlText) {
    const raw = new TextDecoder("utf-8", { fatal: false }).decode(new Uint8Array(buffer));
    const matches = raw.match(/<w:t[^>]*>(.*?)<\/w:t>/g);
    if (matches) {
      xmlText = `<w:document>${matches.map((m) => `<w:p>${m}</w:p>`).join("")}</w:document>`;
    }
  }

  const paragraphs = xmlText
    ? extractParagraphsFromXml(xmlText)
    : [{ text: file.name.replace(/\.(docx|doc)$/i, ""), isHeader: true }];

  const pdfDoc = await PDFDocument.create();
  const fontNormal = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pw = 595.28; // A4 width
  const ph = 841.89; // A4 height
  const margin = 50;
  const contentWidth = pw - margin * 2;

  let page = pdfDoc.addPage([pw, ph]);
  let currentY = ph - margin;

  // Title Header
  const title = file.name.replace(/\.(docx|doc)$/i, "");
  page.drawText(title, {
    x: margin,
    y: currentY - 14,
    size: 16,
    font: fontBold,
    color: rgb(0.01, 0.52, 0.78),
  });
  currentY -= 30;

  page.drawLine({
    start: { x: margin, y: currentY },
    end: { x: pw - margin, y: currentY },
    thickness: 1,
    color: rgb(0.85, 0.88, 0.92),
  });
  currentY -= 20;

  for (const pItem of paragraphs) {
    const fontSize = pItem.isHeader ? 13 : 11;
    const font = pItem.isHeader ? fontBold : fontNormal;
    const lineHeight = fontSize * 1.45;

    const lines = wrapText(pItem.text, font, fontSize, contentWidth);

    for (const line of lines) {
      if (currentY - lineHeight < margin) {
        page = pdfDoc.addPage([pw, ph]);
        currentY = ph - margin;
      }

      page.drawText(line, {
        x: margin,
        y: currentY - fontSize,
        size: fontSize,
        font,
        color: pItem.isHeader ? rgb(0.06, 0.09, 0.16) : rgb(0.2, 0.25, 0.33),
      });

      currentY -= lineHeight;
    }

    currentY -= pItem.isHeader ? 10 : 6;
  }

  return pdfDoc.save();
}
