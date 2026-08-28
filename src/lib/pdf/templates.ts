import { DocState, uid, EditorObj } from "./types";

export function getTemplateState(templateId: string): DocState {
  const pageId = uid();
  const now = Date.now();

  let title = "Template";
  let objects: EditorObj[] = [];

  const logoObj: EditorObj = {
    id: "template-logo",
    pageId,
    type: "image",
    x: 247.64, // Center on A4 (595.28 / 2 - 100 / 2)
    y: 20,
    w: 100,
    h: 100,
    rotation: 0,
    opacity: 1,
    dataUrl: "", // To be populated by loader
    kind: "image"
  };

  if (templateId === "t1") {
    title = "Business Proposal";
    objects = [
      logoObj,
      {
        id: uid(), pageId, type: "text", x: 50, y: 130, w: 500, h: 50, rotation: 0, opacity: 1,
        text: "BUSINESS PROPOSAL", fontFamily: "Helvetica", fontSize: 32, color: "#1e293b",
        bold: true, italic: false, underline: false, strike: false, align: "center", lineHeight: 1, letterSpacing: 2, background: null
      },
      {
        id: uid(), pageId, type: "text", x: 50, y: 160, w: 500, h: 30, rotation: 0, opacity: 1,
        text: "Prepared for [Client Name]", fontFamily: "Helvetica", fontSize: 18, color: "#64748b",
        bold: false, italic: true, underline: false, strike: false, align: "center", lineHeight: 1.2, letterSpacing: 0, background: null
      },
      {
        id: uid(), pageId, type: "rect", x: 50, y: 220, w: 500, h: 2, rotation: 0, opacity: 1,
        fill: "#0ea5e9", stroke: "#0ea5e9", strokeWidth: 0
      },
      {
        id: uid(), pageId, type: "text", x: 50, y: 250, w: 500, h: 100, rotation: 0, opacity: 1,
        text: "EXECUTIVE SUMMARY\n\nMy World Africa is proud to present this proposal for your review. We specialize in digital excellence and professional services tailored to your specific needs.",
        fontFamily: "Helvetica", fontSize: 12, color: "#334155",
        bold: false, italic: false, underline: false, strike: false, align: "left", lineHeight: 1.5, letterSpacing: 0, background: null
      }
    ];
  } else if (templateId === "t2") {
    title = "Service Agreement";
    objects = [
      logoObj,
      {
        id: uid(), pageId, type: "text", x: 50, y: 110, w: 500, h: 40, rotation: 0, opacity: 1,
        text: "SERVICE AGREEMENT", fontFamily: "Times New Roman", fontSize: 24, color: "#000000",
        bold: true, italic: false, underline: true, strike: false, align: "center", lineHeight: 1, letterSpacing: 1, background: null
      },
      {
        id: uid(), pageId, type: "text", x: 50, y: 150, w: 500, h: 400, rotation: 0, opacity: 1,
        text: "This agreement is made between My World Africa (Provider) and the Client on this day of " + new Date().toLocaleDateString() + ".\n\n1. SCOPE OF WORK\nThe Provider agrees to perform services as described in the accompanying project brief.\n\n2. PAYMENT TERMS\nPayment shall be made within 30 days of invoice receipt.\n\n3. CONFIDENTIALITY\nBoth parties agree to maintain strict confidentiality regarding all shared information.",
        fontFamily: "Times New Roman", fontSize: 12, color: "#000000",
        bold: false, italic: false, underline: false, strike: false, align: "left", lineHeight: 1.8, letterSpacing: 0, background: null
      }
    ];
  } else if (templateId === "t3") {
    title = "Project Invoice";
    objects = [
      logoObj,
      {
        id: uid(), pageId, type: "text", x: 400, y: 130, w: 150, h: 40, rotation: 0, opacity: 1,
        text: "INVOICE", fontFamily: "Helvetica", fontSize: 28, color: "#f97316",
        bold: true, italic: false, underline: false, strike: false, align: "right", lineHeight: 1, letterSpacing: 0, background: null
      },
      {
        id: uid(), pageId, type: "text", x: 50, y: 50, w: 200, h: 60, rotation: 0, opacity: 1,
        text: "My World Africa\nNairobi, Kenya\nTel: 0701460110", fontFamily: "Helvetica", fontSize: 10, color: "#64748b",
        bold: false, italic: false, underline: false, strike: false, align: "left", lineHeight: 1.4, letterSpacing: 0, background: null
      },
      {
        id: uid(), pageId, type: "rect", x: 50, y: 150, w: 500, h: 30, rotation: 0, opacity: 1,
        fill: "#f8fafc", stroke: "#e2e8f0", strokeWidth: 1
      },
      {
        id: uid(), pageId, type: "text", x: 60, y: 158, w: 480, h: 20, rotation: 0, opacity: 1,
        text: "Description                                         Quantity          Rate          Total",
        fontFamily: "Helvetica", fontSize: 10, color: "#475569",
        bold: true, italic: false, underline: false, strike: false, align: "left", lineHeight: 1, letterSpacing: 0, background: null
      }
    ];
  } else if (templateId === "t4") {
    title = "Employment Contract";
    objects = [
      logoObj,
      {
        id: uid(), pageId, type: "text", x: 50, y: 130, w: 500, h: 40, rotation: 0, opacity: 1,
        text: "EMPLOYMENT AGREEMENT", fontFamily: "Helvetica", fontSize: 20, color: "#111827",
        bold: true, italic: false, underline: false, strike: false, align: "center", lineHeight: 1, letterSpacing: 1, background: null
      },
      {
        id: uid(), pageId, type: "text", x: 50, y: 140, w: 500, h: 100, rotation: 0, opacity: 1,
        text: "Date: " + new Date().toLocaleDateString() + "\nEmployee: [Full Name]\nPosition: [Job Title]\nDepartment: [Department Name]",
        fontFamily: "Helvetica", fontSize: 11, color: "#374151",
        bold: false, italic: false, underline: false, strike: false, align: "left", lineHeight: 1.6, letterSpacing: 0, background: null
      }
    ];
  } else if (templateId === "t5") {
    title = "Creative Portfolio";
    objects = [
      logoObj,
      {
        id: uid(), pageId, type: "rect", x: 0, y: 0, w: 200, h: 841, rotation: 0, opacity: 1,
        fill: "#1e293b", stroke: "#1e293b", strokeWidth: 0
      },
      {
        id: uid(), pageId, type: "text", x: 20, y: 100, w: 160, h: 100, rotation: 0, opacity: 1,
        text: "CREATIVE\nPORTFOLIO", fontFamily: "Helvetica", fontSize: 24, color: "#ffffff",
        bold: true, italic: false, underline: false, strike: false, align: "left", lineHeight: 1.1, letterSpacing: 2, background: null
      },
      {
        id: uid(), pageId, type: "ellipse", x: 250, y: 100, w: 300, h: 300, rotation: 0, opacity: 0.1,
        fill: "#0ea5e9", stroke: "#0ea5e9", strokeWidth: 0
      }
    ];
  }

  return {
    id: "template-" + templateId + "-" + now,
    filename: title + ".pdf",
    pages: [
      { id: pageId, src: null, pw: 595.28, ph: 841.89, rotation: 0 }
    ],
    objects,
    meta: { title, author: "My World Africa", subject: "Template", keywords: "template, pdf" },
    header: { text: "My World Africa • Professional Template", show: true, fontSize: 9, color: "#94a3b8" },
    footer: { text: "© 2026 My World Africa • Powered by PDF Editor Kenya", show: true, fontSize: 9, color: "#94a3b8" },
    watermark: { text: "OFFICIAL TEMPLATE", show: true, opacity: 0.05, color: "#000000" },
    updatedAt: now
  };
}
