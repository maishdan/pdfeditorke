import {
  PDFDocument,
  StandardFonts,
  degrees,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import { displaySize, type DocState, type EditorObj, type PageState } from "./types";

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h;
  const n = parseInt(full || "000000", 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

type FontSet = Record<string, PDFFont>;

async function buildFonts(doc: PDFDocument): Promise<FontSet> {
  const entries: Array<[string, StandardFonts]> = [
    ["helv", StandardFonts.Helvetica],
    ["helv-b", StandardFonts.HelveticaBold],
    ["helv-i", StandardFonts.HelveticaOblique],
    ["helv-bi", StandardFonts.HelveticaBoldOblique],
    ["times", StandardFonts.TimesRoman],
    ["times-b", StandardFonts.TimesRomanBold],
    ["times-i", StandardFonts.TimesRomanItalic],
    ["times-bi", StandardFonts.TimesRomanBoldItalic],
    ["cour", StandardFonts.Courier],
    ["cour-b", StandardFonts.CourierBold],
    ["cour-i", StandardFonts.CourierOblique],
    ["cour-bi", StandardFonts.CourierBoldOblique],
  ];
  const out: FontSet = {};
  for (const [key, name] of entries) out[key] = await doc.embedFont(name);
  return out;
}

export function fontKey(family: string, bold: boolean, italic: boolean) {
  const f = family.toLowerCase();
  const base = /times|georgia|serif/.test(f)
    ? "times"
    : /courier|mono/.test(f)
      ? "cour"
      : "helv";
  const suffix = bold && italic ? "-bi" : bold ? "-b" : italic ? "-i" : "";
  return base + suffix;
}

/** Bottom-left anchor so a top-left-space box rotates around its own centre. */
function anchor(o: EditorObj, dh: number) {
  const a = (-o.rotation * Math.PI) / 180;
  const cx = o.x + o.w / 2;
  const cy = dh - o.y - o.h / 2;
  const hx = o.w / 2;
  const hy = o.h / 2;
  return {
    x: cx - (hx * Math.cos(a) - hy * Math.sin(a)),
    y: cy - (hx * Math.sin(a) + hy * Math.cos(a)),
    rotate: degrees(-o.rotation),
  };
}

function dataUrlToBytes(dataUrl: string) {
  const base64 = dataUrl.split(",")[1] ?? "";
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function drawObject(page: PDFPage, o: EditorObj, dh: number, fonts: FontSet, images: Map<string, unknown>) {
  const pos = anchor(o, dh);
  switch (o.type) {
    case "text": {
      const font = fonts[fontKey(o.fontFamily, o.bold, o.italic)] ?? fonts["helv"]!;

      // If it was an original text element, we whiteout the area underneath
      if (o.isOriginal || o.background) {
        page.drawRectangle({
          ...pos,
          width: o.w,
          height: o.h,
          color: o.background ? hexToRgb(o.background) : rgb(1, 1, 1),
          opacity: o.opacity,
        });
      }
      const lines = o.text.split("\n");
      const lh = o.fontSize * o.lineHeight;
      const a = (-o.rotation * Math.PI) / 180;
      lines.forEach((line, i) => {
        const width = font.widthOfTextAtSize(line, o.fontSize);
        let offX = 4;
        if (o.align === "center") offX = Math.max(0, (o.w - width) / 2);
        if (o.align === "right") offX = Math.max(0, o.w - width - 4);
        // Align text top-down from o.y with 4pt top padding matching screen ObjectView
        const offY = o.h - 4 - o.fontSize * 0.8 - i * lh;
        const px = pos.x + offX * Math.cos(a) - offY * Math.sin(a);
        const py = pos.y + offX * Math.sin(a) + offY * Math.cos(a);
        page.drawText(line, {
          x: px,
          y: py,
          size: o.fontSize,
          font,
          color: hexToRgb(o.color),
          opacity: o.opacity,
          rotate: pos.rotate,
        });
        if (o.underline || o.strike) {
          const uy = offY + (o.strike ? o.fontSize * 0.3 : -o.fontSize * 0.12);
          const sx = pos.x + offX * Math.cos(a) - uy * Math.sin(a);
          const sy = pos.y + offX * Math.sin(a) + uy * Math.cos(a);
          page.drawLine({
            start: { x: sx, y: sy },
            end: { x: sx + width * Math.cos(a), y: sy + width * Math.sin(a) },
            thickness: Math.max(0.6, o.fontSize * 0.05),
            color: hexToRgb(o.color),
            opacity: o.opacity,
          });
        }
      });
      break;
    }
    case "image": {
      const img = images.get(o.id);
      if (img) {
        page.drawImage(img as never, {
          ...pos,
          width: o.w,
          height: o.h,
          opacity: o.opacity,
        });
      }
      break;
    }
    case "draw": {
      const a = (-o.rotation * Math.PI) / 180;
      const map = ([px, py]: [number, number]) => {
        const lx = px;
        const ly = o.h - py;
        return {
          x: pos.x + lx * Math.cos(a) - ly * Math.sin(a),
          y: pos.y + lx * Math.sin(a) + ly * Math.cos(a),
        };
      };
      for (let i = 1; i < o.points.length; i++) {
        page.drawLine({
          start: map(o.points[i - 1]!),
          end: map(o.points[i]!),
          thickness: o.strokeWidth,
          color: hexToRgb(o.stroke),
          opacity: o.opacity,
          lineCap: 1,
        });
      }
      break;
    }
    case "highlight":
    case "rect": {
      page.drawRectangle({
        ...pos,
        width: o.w,
        height: o.h,
        color: o.fill ? hexToRgb(o.fill) : undefined,
        borderColor: o.strokeWidth > 0 ? hexToRgb(o.stroke) : undefined,
        borderWidth: o.strokeWidth,
        opacity: o.opacity,
        borderOpacity: o.opacity,
      });
      break;
    }
    case "ellipse": {
      page.drawEllipse({
        x: o.x + o.w / 2,
        y: dh - o.y - o.h / 2,
        xScale: o.w / 2,
        yScale: o.h / 2,
        color: o.fill ? hexToRgb(o.fill) : undefined,
        borderColor: o.strokeWidth > 0 ? hexToRgb(o.stroke) : undefined,
        borderWidth: o.strokeWidth,
        opacity: o.opacity,
        borderOpacity: o.opacity,
        rotate: degrees(-o.rotation),
      });
      break;
    }
    case "triangle": {
      const a = (-o.rotation * Math.PI) / 180;
      const map = (px: number, py: number) => {
        const lx = px;
        const ly = o.h - py;
        return {
          x: pos.x + lx * Math.cos(a) - ly * Math.sin(a),
          y: pos.y + lx * Math.sin(a) + ly * Math.cos(a),
        };
      };
      const p1 = map(o.w / 2, 0);
      const p2 = map(0, o.h);
      const p3 = map(o.w, o.h);

      const path = `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} L ${p3.x} ${p3.y} Z`;
      page.drawSvgPath(path, {
        color: o.fill ? hexToRgb(o.fill) : undefined,
        borderColor: o.strokeWidth > 0 ? hexToRgb(o.stroke) : undefined,
        borderWidth: o.strokeWidth,
        opacity: o.opacity,
        borderOpacity: o.opacity,
      });
      break;
    }
    case "line":
    case "arrow": {
      const start = { x: o.x, y: dh - o.y - o.h };
      const end = { x: o.x + o.w, y: dh - o.y };
      page.drawLine({
        start,
        end,
        thickness: o.strokeWidth,
        color: hexToRgb(o.stroke),
        opacity: o.opacity,
      });
      if (o.type === "arrow") {
        const ang = Math.atan2(end.y - start.y, end.x - start.x);
        const head = 8 + o.strokeWidth * 2;
        for (const d of [Math.PI * 0.82, -Math.PI * 0.82]) {
          page.drawLine({
            start: end,
            end: {
              x: end.x + head * Math.cos(ang + d),
              y: end.y + head * Math.sin(ang + d),
            },
            thickness: o.strokeWidth,
            color: hexToRgb(o.stroke),
            opacity: o.opacity,
          });
        }
      }
      break;
    }
    case "stamp": {
      const font = fonts["helv-b"]!;
      const size = Math.min(o.h * 0.5, (o.w * 1.6) / Math.max(o.text.length, 1));
      page.drawRectangle({
        ...pos,
        width: o.w,
        height: o.h,
        borderColor: hexToRgb(o.color),
        borderWidth: 2,
        opacity: o.opacity,
        borderOpacity: o.opacity,
      });
      const width = font.widthOfTextAtSize(o.text, size);
      const a = (-o.rotation * Math.PI) / 180;
      const offX = (o.w - width) / 2;
      const offY = (o.h - size) / 2 + size * 0.18;
      page.drawText(o.text, {
        x: pos.x + offX * Math.cos(a) - offY * Math.sin(a),
        y: pos.y + offX * Math.sin(a) + offY * Math.cos(a),
        size,
        font,
        color: hexToRgb(o.color),
        opacity: o.opacity,
        rotate: pos.rotate,
      });
      break;
    }
    case "redact": {
      page.drawRectangle({
        ...pos,
        width: o.w,
        height: o.h,
        color: rgb(0, 0, 0),
        opacity: 1,
      });
      break;
    }
  }
}

export interface ExportOptions {
  /** limit to a subset of page ids (used by extract/split) */
  pageIds?: string[];
  /** whether to draw bold red "MY WORLD AFRICA" centered watermark */
  includeWatermark?: boolean;
}

export async function exportPdf(
  state: DocState,
  originalBytes: Uint8Array | null,
  options: ExportOptions = {},
): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  const fonts = await buildFonts(out);

  const src = originalBytes
    ? await PDFDocument.load(new Uint8Array(originalBytes), { ignoreEncryption: true })
    : null;

  const pages = options.pageIds
    ? state.pages.filter((p) => options.pageIds!.includes(p.id))
    : state.pages;

  // embed images once per object
  const images = new Map<string, unknown>();
  for (const o of state.objects) {
    if (o.type === "image") {
      try {
        const bytes = dataUrlToBytes(o.dataUrl);
        const lower = o.dataUrl.toLowerCase();
        let embedded;
        if (lower.startsWith("data:image/jpeg") || lower.startsWith("data:image/jpg")) {
          embedded = await out.embedJpg(bytes);
        } else {
          embedded = await out.embedPng(bytes);
        }
        images.set(o.id, embedded);
      } catch (err) {
        console.error("Failed to embed image:", o.id, err);
      }
    }
  }

  const embedCache = new Map<number, unknown>();

  for (const p of pages) {
    const { dw, dh } = displaySize(p);
    const page = out.addPage([dw, dh]);
    if (src && p.src !== null) {
      let emb = embedCache.get(p.src);
      if (!emb) {
        const [copied] = await out.embedPdf(src, [p.src]);
        emb = copied;
        embedCache.set(p.src, emb);
      }
      const common = { width: p.pw, height: p.ph } as const;
      if (p.rotation === 0) page.drawPage(emb as never, { x: 0, y: 0, ...common });
      else if (p.rotation === 90)
        page.drawPage(emb as never, { x: 0, y: dh, rotate: degrees(-90), ...common });
      else if (p.rotation === 180)
        page.drawPage(emb as never, { x: dw, y: dh, rotate: degrees(180), ...common });
      else page.drawPage(emb as never, { x: dw, y: 0, rotate: degrees(90), ...common });
    }
    for (const o of state.objects.filter((o) => o.pageId === p.id)) {
      drawObject(page, o, dh, fonts, images);
    }

    // draw header
    if (state.header?.show && state.header.text) {
      const font = fonts["helv"]!;
      const width = font.widthOfTextAtSize(state.header.text, state.header.fontSize);
      page.drawText(state.header.text, {
        x: (dw - width) / 2,
        y: dh - state.header.fontSize - 15,
        size: state.header.fontSize,
        font,
        color: hexToRgb(state.header.color),
      });
    }

    // draw footer
    if (state.footer?.show && state.footer.text) {
      const font = fonts["helv"]!;
      const width = font.widthOfTextAtSize(state.footer.text, state.footer.fontSize);
      page.drawText(state.footer.text, {
        x: (dw - width) / 2,
        y: 15,
        size: state.footer.fontSize,
        font,
        color: hexToRgb(state.footer.color),
      });
    }

    // draw export watermark (MY WORLD AFRICA red bold centered)
    if (options.includeWatermark) {
      const font = fonts["helv-b"]!;
      const text = "MY WORLD AFRICA";
      const size = 48;
      const width = font.widthOfTextAtSize(text, size);
      page.drawText(text, {
        x: (dw - width) / 2,
        y: dh / 2,
        size,
        font,
        color: rgb(0.88, 0.12, 0.12),
        opacity: 0.25,
        rotate: degrees(35),
      });
    }

    // draw watermark
    if (state.watermark?.show && state.watermark.text) {
      const font = fonts["helv-b"]!;
      const size = 60;
      const width = font.widthOfTextAtSize(state.watermark.text, size);
      const height = size;
      page.drawText(state.watermark.text, {
        x: (dw - width) / 2 + (width / 2),
        y: (dh - height) / 2 + (height / 2),
        size,
        font,
        color: hexToRgb(state.watermark.color),
        opacity: state.watermark.opacity,
        rotate: degrees(45),
      });
    }

    // draw branding logo
    if (state.branding?.showLogo && state.branding.logoUrl) {
      try {
        const logoBytes = dataUrlToBytes(state.branding.logoUrl);
        let embeddedLogo;
        if (state.branding.logoUrl.includes("png")) {
          embeddedLogo = await out.embedPng(logoBytes);
        } else {
          embeddedLogo = await out.embedJpg(logoBytes);
        }

        const logoWidth = 50;
        const logoHeight = (embeddedLogo.height / embeddedLogo.width) * logoWidth;
        let logoX = (dw - logoWidth) / 2;
        if (state.branding.position === "top-left") logoX = 20;
        if (state.branding.position === "top-right") logoX = dw - logoWidth - 20;

        page.drawImage(embeddedLogo, {
          x: logoX,
          y: dh - logoHeight - 20,
          width: logoWidth,
          height: logoHeight,
        });
      } catch (err) {
        console.error("Failed to draw branding logo:", err);
      }
    }
  }

  out.setTitle(state.meta.title || state.filename);
  out.setAuthor(state.meta.author);
  out.setSubject(state.meta.subject);
  out.setKeywords(state.meta.keywords ? state.meta.keywords.split(",").map((k) => k.trim()) : []);
  out.setProducer("PDF Editor Kenya");
  out.setCreator("PDF Editor Kenya");

  return out.save();
}

export function downloadBytes(bytes: Uint8Array, filename: string) {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  const blob = new Blob([buffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function editedName(filename: string) {
  return filename.toLowerCase().endsWith(".pdf") ? filename : `${filename}.pdf`;
}

export function pageStateFromSizes(
  sizes: Array<{ pw: number; ph: number }>,
  makeId: () => string,
): PageState[] {
  return sizes.map((s, i) => ({ id: makeId(), src: i, pw: s.pw, ph: s.ph, rotation: 0 }));
}
