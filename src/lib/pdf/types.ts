export type ToolId =
  | "select"
  | "text"
  | "image"
  | "draw"
  | "highlight"
  | "rect"
  | "ellipse"
  | "line"
  | "arrow"
  | "triangle"
  | "signature"
  | "stamp"
  | "watermark"
  | "redact"
  | "whiteout"
  | "eraser"
  | "comment"
  | "fontPicker"
  | "brushEraser"
  | "qrCode"
  | "askAi";

export type Rotation = 0 | 90 | 180 | 270;

export interface PageState {
  /** stable id */
  id: string;
  /** index in the ORIGINAL pdf, or null for a blank inserted page */
  src: number | null;
  /** unrotated page size in PDF points */
  pw: number;
  ph: number;
  /** user-applied rotation delta */
  rotation: Rotation;
}

interface BaseObj {
  id: string;
  pageId: string;
  /** displayed-space coords, top-left origin, PDF points */
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  opacity: number;
  locked?: boolean;
  isOriginal?: boolean;
}

export interface TextObj extends BaseObj {
  type: "text";
  text: string;
  fontFamily: string;
  fontSize: number;
  color: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
  align: "left" | "center" | "right";
  lineHeight: number;
  letterSpacing: number;
  background: string | null;
}

export interface ImageObj extends BaseObj {
  type: "image";
  dataUrl: string;
  /** marks signature images for the UI */
  kind: "image" | "signature";
}

export interface DrawObj extends BaseObj {
  type: "draw";
  /** points relative to x,y */
  points: Array<[number, number]>;
  stroke: string;
  strokeWidth: number;
}

export interface ShapeObj extends BaseObj {
  type: "rect" | "ellipse" | "line" | "arrow" | "highlight" | "triangle";
  fill: string | null;
  stroke: string;
  strokeWidth: number;
}

export interface StampObj extends BaseObj {
  type: "stamp";
  text: string;
  color: string;
}

export interface RedactObj extends BaseObj {
  type: "redact";
  fill: string;
}

export type EditorObj = TextObj | ImageObj | DrawObj | ShapeObj | StampObj | RedactObj;

export interface DocState {
  id: string;
  filename: string;
  pages: PageState[];
  objects: EditorObj[];
  meta: {
    title: string;
    author: string;
    subject: string;
    keywords: string;
  };
  header?: {
    text: string;
    show: boolean;
    fontSize: number;
    color: string;
  };
  footer?: {
    text: string;
    show: boolean;
    fontSize: number;
    color: string;
  };
  watermark?: {
    text: string;
    show: boolean;
    opacity: number;
    color: string;
  };
  branding?: {
    logoUrl: string | null;
    showLogo: boolean;
    position: "top-center" | "top-right" | "top-left";
  };
  updatedAt: number;
  isStarred?: boolean;
  isDeleted?: boolean;
  isShared?: boolean;
  shareId?: string;
}

export const FONTS = [
  "Helvetica",
  "Arial",
  "Times New Roman",
  "Courier",
  "Georgia",
  "Verdana",
  "Trebuchet MS",
  "Inter",
  "Roboto",
];

export const STAMPS = [
  "APPROVED",
  "REJECTED",
  "DRAFT",
  "CONFIDENTIAL",
  "COPY",
  "REVIEWED",
  "PAID",
  "ORIGINAL",
  "SAMPLE",
  "DEMO",
];

export function displaySize(p: PageState) {
  return p.rotation === 90 || p.rotation === 270
    ? { dw: p.ph, dh: p.pw }
    : { dw: p.pw, dh: p.ph };
}

export function uid() {
  return Math.random().toString(36).slice(2, 10);
}
