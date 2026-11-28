/**
 * Reusable print layout: lays out positioned items on fixed-size pages,
 * measuring text with the PDF's own font metrics, so the on-screen preview
 * and the downloaded PDF paginate identically. Used by the Welcome guide
 * builder (and the Cleaning checklist generator next).
 *
 * Units are PDF points (1/72 inch). Text y is the baseline.
 */
import { safePdfText, type Pdf } from "@/lib/tools/pdf";
import { ICONS } from "./icons";

export { ICONS };

export type PageSize = { w: number; h: number; name: string };
export const PAGE: Record<"A4" | "A5" | "A6" | "PHONE", PageSize> = {
  A4: { w: 595.28, h: 841.89, name: "A4" },
  A5: { w: 419.53, h: 595.28, name: "A5" },
  A6: { w: 297.64, h: 419.53, name: "A6" },
  /** Phone-friendly: a narrow single column. */
  PHONE: { w: 300, h: 600, name: "Phone" },
};

export type Font = "helvetica" | "times";
export type Style = "normal" | "bold" | "italic" | "bolditalic";
export type RGB = [number, number, number];

export type Item =
  | { k: "text"; x: number; y: number; text: string; font: Font; style: Style; size: number; color: RGB; align?: "left" | "center" | "right" }
  | { k: "rect"; x: number; y: number; w: number; h: number; fill?: RGB; stroke?: RGB; r?: number; lineWidth?: number }
  | { k: "line"; x1: number; y1: number; x2: number; y2: number; color: RGB; width: number }
  | { k: "icon"; x: number; y: number; size: number; name: string; color: RGB }
  | { k: "image"; x: number; y: number; w: number; h: number; src: string }
  | { k: "qr"; x: number; y: number; size: number; modules: boolean[][]; color: RGB }
  /** A clickable area in the PDF: a web address, or a page in the same document (1-based). Invisible in previews. */
  | { k: "link"; x: number; y: number; w: number; h: number; url?: string; page?: number };

export type Page = { items: Item[]; /** e.g. "emergency", for marking pages. */ tags?: string[] };
export type Doc = { size: PageSize; pages: Page[] };

/** Splits text into lines that fit a width, using a font's metrics. */
export type Measure = { lines: (text: string, font: Font, style: Style, size: number, width: number) => string[]; width: (text: string, font: Font, style: Style, size: number) => number };

/** Logical font → the font registered in the PDF (for example "helvetica" → "NotoSans" for Polish). */
export type FontAlias = Partial<Record<Font, string>>;

/** Text needs a Unicode font when it has characters the standard PDF fonts can't draw (beyond Latin-1). */
export const needsUnicode = (text: string) => /[^\u0000-\u00ff]/.test(safePdfText(text));

/** Register a Unicode TTF (regular and bold, base64) under `name`; then pass { helvetica: name } as the alias. */
export function registerFont(pdf: Pdf, name: string, regular: string, bold: string) {
  pdf.addFileToVFS(`${name}-Regular.ttf`, regular);
  pdf.addFont(`${name}-Regular.ttf`, name, "normal");
  pdf.addFileToVFS(`${name}-Bold.ttf`, bold);
  pdf.addFont(`${name}-Bold.ttf`, name, "bold");
}

/** A measurer backed by a jsPDF document (works in the browser and in tests). */
export function pdfMeasure(pdf: Pdf, alias: FontAlias = {}): Measure {
  const set = (font: Font, style: Style, size: number) => {
    pdf.setFont(alias[font] ?? font, style);
    pdf.setFontSize(size);
  };
  return {
    lines(text, font, style, size, width) {
      set(font, style, size);
      return (pdf.splitTextToSize(safePdfText(text), width) as string[]).flatMap((l) => l.split("\n"));
    },
    width(text, font, style, size) {
      set(font, style, size);
      return pdf.getTextWidth(safePdfText(text));
    },
  };
}

export const hexToRgb = (hex: string): RGB => {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const mix = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t)) as RGB;
export const WHITE: RGB = [255, 255, 255];

/**
 * A flowing column on fixed pages: add text and boxes top to bottom, and it
 * starts a new page when the next piece doesn't fit.
 */
export class Flow {
  pages: Page[] = [];
  y = 0;
  constructor(
    public size: PageSize,
    public margin: { top: number; right: number; bottom: number; left: number },
    public measure: Measure,
    /** Called on every new page (for running headers). */
    public onPage?: (page: Page, flow: Flow) => void,
  ) {
    this.newPage();
  }
  get page() {
    return this.pages[this.pages.length - 1];
  }
  get width() {
    return this.size.w - this.margin.left - this.margin.right;
  }
  get bottom() {
    return this.size.h - this.margin.bottom;
  }
  newPage(tags?: string[]) {
    this.pages.push({ items: [], tags });
    this.y = this.margin.top;
    this.onPage?.(this.page, this);
  }
  /** Start a new page unless `h` points still fit. */
  ensure(h: number) {
    if (this.y + h > this.bottom && this.y > this.margin.top + 0.5) this.newPage();
  }
  space(h: number) {
    this.y += h;
  }
  add(item: Item) {
    this.page.items.push(item);
  }
  /** Wrapped text; keeps at least `keep` lines together and splits the rest across pages. */
  text(text: string, o: { font: Font; style?: Style; size: number; color: RGB; indent?: number; width?: number; lineHeight?: number; keep?: number; align?: "left" | "center" | "right"; x?: number }) {
    const style = o.style ?? "normal";
    const lh = o.size * (o.lineHeight ?? 1.4);
    const x = o.x ?? this.margin.left + (o.indent ?? 0);
    const width = o.width ?? this.width - (o.indent ?? 0);
    const lines = this.measure.lines(text, o.font, style, o.size, width);
    this.ensure(lh * Math.min(lines.length, o.keep ?? 2));
    for (const line of lines) {
      this.ensure(lh);
      const ax = o.align === "center" ? x + width / 2 : o.align === "right" ? x + width : x;
      this.add({ k: "text", x: ax, y: this.y + o.size, text: line, font: o.font, style, size: o.size, color: o.color, align: o.align });
      this.y += lh;
    }
    return lines.length;
  }
}

/** Draw a laid-out document into a jsPDF document (one PDF page per page). */
export function renderPdf(pdf: Pdf, doc: Doc, alias: FontAlias = {}) {
  doc.pages.forEach((page, i) => {
    if (i > 0) pdf.addPage([doc.size.w, doc.size.h], doc.size.w > doc.size.h ? "landscape" : "portrait");
    for (const it of page.items) drawItem(pdf, it, alias);
  });
}

function drawItem(pdf: Pdf, it: Item, alias: FontAlias) {
  switch (it.k) {
    case "text":
      pdf.setFont(alias[it.font] ?? it.font, it.style);
      pdf.setFontSize(it.size);
      pdf.setTextColor(...it.color);
      pdf.text(safePdfText(it.text), it.x, it.y, { align: it.align ?? "left", baseline: "alphabetic" });
      return;
    case "rect": {
      const mode = it.fill && it.stroke ? "FD" : it.fill ? "F" : "S";
      if (it.fill) pdf.setFillColor(...it.fill);
      if (it.stroke) {
        pdf.setDrawColor(...it.stroke);
        pdf.setLineWidth(it.lineWidth ?? 0.75);
      }
      if (it.r) pdf.roundedRect(it.x, it.y, it.w, it.h, it.r, it.r, mode);
      else pdf.rect(it.x, it.y, it.w, it.h, mode);
      return;
    }
    case "line":
      pdf.setDrawColor(...it.color);
      pdf.setLineWidth(it.width);
      pdf.line(it.x1, it.y1, it.x2, it.y2);
      return;
    case "link":
      if (it.url) pdf.link(it.x, it.y, it.w, it.h, { url: it.url });
      else if (it.page) pdf.link(it.x, it.y, it.w, it.h, { pageNumber: it.page });
      return;
    case "icon": {
      const s = it.size / 24;
      pdf.setDrawColor(...it.color);
      pdf.setLineWidth(Math.max(0.6, 1.6 * s));
      for (const p of ICONS[it.name] ?? ICONS.note) {
        if (p[0] === "l") pdf.line(it.x + p[1] * s, it.y + p[2] * s, it.x + p[3] * s, it.y + p[4] * s);
        else if (p[0] === "c") pdf.circle(it.x + p[1] * s, it.y + p[2] * s, p[3] * s, "S");
        else pdf.roundedRect(it.x + p[1] * s, it.y + p[2] * s, p[3] * s, p[4] * s, (p[5] ?? 0) * s, (p[5] ?? 0) * s, "S");
      }
      return;
    }
    case "image":
      try {
        pdf.addImage(it.src, it.src.startsWith("data:image/png") ? "PNG" : "JPEG", it.x, it.y, it.w, it.h);
      } catch {
        // A broken image never stops the PDF.
      }
      return;
    case "qr": {
      const n = it.modules.length;
      const cell = it.size / n;
      pdf.setFillColor(...it.color);
      it.modules.forEach((row, r) => row.forEach((on, c) => on && pdf.rect(it.x + c * cell, it.y + r * cell, cell + 0.05, cell + 0.05, "F")));
      return;
    }
  }
}

/** Corner cut marks around a card at (x, y, w, h). */
export function cutMarks(x: number, y: number, w: number, h: number, color: RGB = [150, 150, 150]): Item[] {
  const m = 8;
  const g = 3;
  const out: Item[] = [];
  for (const [cx, cy, dx, dy] of [
    [x, y, -1, -1],
    [x + w, y, 1, -1],
    [x, y + h, -1, 1],
    [x + w, y + h, 1, 1],
  ]) {
    out.push({ k: "line", x1: cx + dx * g, y1: cy, x2: cx + dx * (g + m), y2: cy, color, width: 0.4 });
    out.push({ k: "line", x1: cx, y1: cy + dy * g, x2: cx, y2: cy + dy * (g + m), color, width: 0.4 });
  }
  return out;
}

/** Plain text of a page, in reading order (the preview's text mode). */
export const pageText = (p: Page) =>
  p.items
    .filter((i): i is Extract<Item, { k: "text" }> => i.k === "text")
    .map((i) => i.text)
    .join("\n");
