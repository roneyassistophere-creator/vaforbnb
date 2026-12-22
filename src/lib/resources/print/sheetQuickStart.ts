/**
 * The "spreadsheet quick start" print layout (1 A4 page), shared by every
 * spreadsheet resource: a tab map (each tab with its one-line job and a
 * "You fill in" / "Works out for you" chip), numbered steps, the colour key
 * and a "Make it yours" panel with a QR code to the resource page.
 */
import QRCode from "qrcode";
import type { Doc, Measure, RGB } from "@/lib/tools/print-layout";
import { sheetTabKinds, type SheetTab } from "../types";
import { C, M, Overflow, Sheet, T, W } from "./template";

export type Swatch = "yellow" | "white" | "blue" | "red";
export type QuickStart = {
  title: string;
  subtitle: string;
  job: string;
  accent: RGB;
  tint: RGB;
  version: string;
  updated: string;
  site: string;
  tabs: SheetTab[];
  steps: string[];
  colourKey: { label: string; swatch: Swatch }[];
  /** Status key (e.g. Overdue · Due soon · OK · Add dates): the label as the workbook shows it, and what it means. Readable in black and white. */
  statusKey?: { label: string; meaning: string; fill: RGB | null; text: RGB; italic?: boolean }[];
  panel: { title: string; text: string; path: string };
  disclaimer: string;
};

const qrModules = (text: string) => {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => !!q.modules.get(r, c)));
};

/** Spreadsheet colours as hosts see them in the workbook. */
const SW: Record<Swatch, { fill: RGB; stroke: RGB; text: RGB; sample: string }> = {
  yellow: { fill: [255, 244, 214], stroke: [222, 205, 160], text: C.ink, sample: "" },
  white: { fill: C.white, stroke: C.line, text: C.ink, sample: "" },
  blue: { fill: C.white, stroke: C.line, text: [0, 0, 238], sample: "Example" },
  red: { fill: [255, 199, 206], stroke: [230, 160, 170], text: [156, 0, 6], sample: "Check" },
};

export function sheetQuickStart(measure: Measure, q: QuickStart): Doc {
  const s = new Sheet(measure, { title: q.title, job: q.job, accent: q.accent, version: q.version, site: q.site, footerNote: q.disclaimer.split(".")[0] + "." });
  const x = M.x;
  let y = s.newPage();

  // Title.
  s.add({ k: "text", x, y: y + 8, text: "SPREADSHEET QUICK START", font: "helvetica", style: "bold", size: T.small, color: q.accent });
  y = s.text(x, y + 13, W, `${q.title}: quick start`, { size: 20, bold: true, lh: 1.15 });
  y = s.text(x, y + 2, W, `${q.subtitle} · v${q.version} · Updated ${q.updated}`, { size: T.body, color: C.muted }) + 12;

  // Tab map: two columns of cards.
  y = s.heading(x, y, W, { title: `The ${q.tabs.length} tabs`, note: "Tabs along the bottom of the workbook" });
  const gap = 10;
  const cw = (W - gap) / 2;
  for (let i = 0; i < q.tabs.length; i += 2) {
    const row = q.tabs.slice(i, i + 2);
    const jobLines = row.map((t) => measure.lines(t.job, "helvetica", "normal", T.small, cw - 18));
    const h = Math.max(...jobLines.map((l) => l.length)) * 10 + 30;
    row.forEach((t, j) => {
      const cx = x + j * (cw + gap);
      s.add({ k: "rect", x: cx, y, w: cw, h, stroke: C.line, lineWidth: 0.7, r: 5 });
      s.add({ k: "text", x: cx + 9, y: y + 15, text: `${i + j + 1}. ${t.name}`, font: "helvetica", style: "bold", size: 10, color: C.ink });
      const chip = sheetTabKinds[t.kind];
      const chipW = measure.width(chip, "helvetica", "bold", T.tiny) + 10;
      const auto = t.kind === "auto";
      s.add({ k: "rect", x: cx + cw - 9 - chipW, y: y + 6, w: chipW, h: 12, fill: auto ? q.tint : t.kind === "fill" ? ([255, 244, 214] as RGB) : t.kind === "edit" ? C.white : C.cream, ...(t.kind === "edit" ? { stroke: C.line, lineWidth: 0.7 } : {}), r: 6 });
      s.add({ k: "text", x: cx + cw - 9 - chipW / 2, y: y + 14.4, text: chip, font: "helvetica", style: "bold", size: T.tiny, color: auto ? q.accent : C.ink, align: "center" });
      jobLines[j].forEach((l, k) => s.add({ k: "text", x: cx + 9, y: y + 28 + k * 10, text: l, font: "helvetica", style: "normal", size: T.small, color: C.body }));
    });
    y += h + 7;
  }
  y += 6;

  // Steps.
  y = s.heading(x, y, W, { title: `${q.steps.length} steps` });
  q.steps.forEach((t, i) => {
    s.add({ k: "rect", x, y: y + 0.5, w: 14, h: 14, fill: q.accent, r: 7 });
    s.add({ k: "text", x: x + 7, y: y + 10.3, text: String(i + 1), font: "helvetica", style: "bold", size: T.small, color: C.white, align: "center" });
    y = s.text(x + 22, y + 1, W - 22, t, { size: T.body }) + 5;
  });
  y += 8;

  // Colour key (only for workbooks that use one).
  if (q.colourKey.length) {
    y = s.heading(x, y, W, { title: "Colour key" });
    const kw = (W - gap) / 2;
    q.colourKey.forEach((k, i) => {
      const cx = x + (i % 2) * (kw + gap);
      const cy = y + Math.floor(i / 2) * 24;
      const sw = SW[k.swatch];
      s.add({ k: "rect", x: cx, y: cy, w: 46, h: 17, fill: sw.fill, stroke: sw.stroke, lineWidth: 0.7, r: 2 });
      if (sw.sample) s.add({ k: "text", x: cx + 23, y: cy + 11.6, text: sw.sample, font: "helvetica", style: "bold", size: T.tiny, color: sw.text, align: "center" });
      s.add({ k: "text", x: cx + 54, y: cy + 11.8, text: k.label, font: "helvetica", style: "normal", size: T.body, color: C.ink });
    });
    y += Math.ceil(q.colourKey.length / 2) * 24 + 12;
  }

  // Status key: each status as the workbook shows it (bold label in its colours) and what it means.
  if (q.statusKey?.length) {
    y = s.heading(x, y, W, { title: "What each status means" });
    const kw = (W - gap) / 2;
    const lw = 62;
    for (let i = 0; i < q.statusKey.length; i += 2) {
      let rowEnd = y + 22;
      q.statusKey.slice(i, i + 2).forEach((k, j) => {
        const cx = x + j * (kw + gap);
        s.add({ k: "rect", x: cx, y, w: lw, h: 17, fill: k.fill ?? C.white, stroke: k.fill ? k.text : C.line, lineWidth: 0.9, r: 3 });
        s.add({ k: "text", x: cx + lw / 2, y: y + 11.6, text: k.label, font: "helvetica", style: k.italic ? "bolditalic" : "bold", size: T.small, color: k.text, align: "center" });
        rowEnd = Math.max(rowEnd, s.text(cx + lw + 8, y + 2, kw - lw - 8, k.meaning, { size: T.small + 0.5, color: C.ink }) + 6);
      });
      y = rowEnd;
    }
    y += 8;
  }

  // Make it yours: a tinted panel with the page address and a QR code.
  const web = `${q.site}${q.panel.path}`;
  const url = `https://www.${web}`;
  const ph = 74;
  s.add({ k: "rect", x, y, w: W, h: ph, fill: q.tint, r: 8 });
  s.add({ k: "qr", x: x + W - 66, y: y + 8, size: 58, modules: qrModules(url), color: C.ink });
  s.add({ k: "link", x: x + W - 68, y: y + 6, w: 62, h: 62, url });
  s.add({ k: "text", x: x + 14, y: y + 20, text: q.panel.title, font: "helvetica", style: "bold", size: T.h, color: C.ink });
  let py = s.text(x + 14, y + 26, W - 100, q.panel.text, { size: T.body, color: C.body });
  s.add({ k: "text", x: x + 14, y: py + 11, text: web, font: "helvetica", style: "bold", size: T.body + 0.5, color: q.accent });
  s.add({ k: "link", x: x + 14, y: py + 2, w: measure.width(web, "helvetica", "bold", T.body + 0.5), h: 12, url });
  py += 16;
  y += ph + 12;

  // Disclaimer.
  y = s.text(x, y, W, q.disclaimer, { size: T.small, color: C.muted });
  s.check(y, "The quick start");
  const doc = s.finish();
  if (doc.pages.length !== 1) throw new Overflow("The quick start must fit on one page.");
  return doc;
}
