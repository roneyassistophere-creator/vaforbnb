/** House rules template: the 5-page PDF (with the printable sign), the Word document and the plain text file. */
import QRCode from "qrcode";
import { PAGE, type Doc, type Measure, type RGB } from "@/lib/tools/print-layout";
import { makeDocx, type Block, type Run } from "../print/office";
import { drawRich, lineHeight, richLines, type RichLine } from "../print/richText";
import { BOTTOM, C, M, Sheet, T, W } from "../print/template";
import { splitPlaceholders } from "../templates";
import * as hr from "./houseRulesTemplate";

const navy: RGB = [20, 33, 43];
const TINT: RGB = [253, 236, 236];
const MSG = 10.5;
const MLH = 13.8;

const qrModules = (text: string) => {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => !!q.modules.get(r, c)));
};

/** Placeholders become write-in lines on the printed sign. */
export const writeIn = (text: string) =>
  splitPlaceholders(text)
    .map((p) => (p.placeholder ? "____________" : p.text))
    .join("");

/** A message box that can carry on over several pages (the full version). */
function boxAcross(s: Sheet, lines: RichLine[], y: number, label: string): number {
  const x = M.x;
  let i = 0;
  let yy = y;
  let first = true;
  while (i < lines.length) {
    if (!first) {
      yy = s.newPage();
      s.add({ k: "text", x, y: yy + 9, text: `${label} (continued)`, font: "helvetica", style: "bold", size: T.small, color: C.muted });
      yy += 14;
    }
    let h = 0;
    let j = i;
    while (j < lines.length && yy + 8 + h + lineHeight(lines[j], MLH) + 10 <= BOTTOM) h += lineHeight(lines[j++], MLH);
    if (j === i) throw new Error("A message box line doesn't fit on a page.");
    s.add({ k: "rect", x, y: yy, w: W, h: h + 16, fill: C.cream, r: 6 });
    s.add(...drawRich(lines.slice(i, j), x + 12, yy + 7, MSG, MLH, { ink: C.ink, tint: TINT }));
    yy += h + 16;
    i = j;
    first = false;
  }
  return yy + 10;
}

export function layout(measure: Measure): Doc {
  const s = new Sheet(measure, { title: hr.title, job: "Stay legal", accent: navy, version: hr.version, site: hr.site });
  const x = M.x;

  /* Page 1: how to use and the 8 standard rules */
  let y = s.newPage();
  s.add({ k: "text", x, y: y + T.title, text: hr.title, font: "helvetica", style: "bold", size: T.title, color: C.ink });
  y += T.title + 8;
  y = s.text(x, y, W, hr.subtitle, { size: T.sub, color: C.body }) + 14;
  y = s.heading(x, y, W, { title: "How to use" });
  hr.howTo.forEach((h, i) => {
    s.add({ k: "rect", x, y: y + 1, w: 16, h: 16, fill: navy, r: 8 });
    s.add({ k: "text", x: x + 8, y: y + 12.4, text: String(i + 1), font: "helvetica", style: "bold", size: T.small + 0.5, color: C.white, align: "center" });
    y = s.text(x + 24, y + 2, W - 24, h, { size: T.body }) + 6;
  });
  y += 8;
  y = s.heading(x, y, W, { title: hr.step1.title });
  y = s.text(x, y - 3, W, hr.step1.intro, { size: T.small + 0.5, color: C.body }) + 4;
  y = s.table(x, y, [118, 128, W - 246], hr.step1.columns, hr.step1.rows, { size: T.small + 0.5, minRow: 15, pad: 5, left: true });
  s.check(y, "Page 1");

  /* Pages 2–3: the full version */
  y = s.newPage();
  y = s.heading(x, y, W, { title: "Full version: for your welcome book or digital guide" });
  y = boxAcross(s, richLines(measure, hr.fullVersion, MSG, W - 24), y, "Full version");
  if (s.pages.length !== 3) throw new Error(`The full version takes ${s.pages.length - 1} pages; it must fit on pages 2 and 3.`);

  /* Page 4: short version, reasonable vs not, the 8 mistakes, Make it yours */
  y = s.newPage();
  y = s.heading(x, y, W, { title: "Short version: for your listing's additional rules" });
  y = boxAcross(s, richLines(measure, hr.shortVersion, MSG, W - 24), y, "Short version");
  y = s.heading(x, y - 2, W, { title: hr.reasonable.title });
  y = s.table(x, y, [96, (W - 96) / 2, (W - 96) / 2], hr.reasonable.columns, hr.reasonable.rows, { size: T.small + 0.5, minRow: 14, pad: 4, left: true });
  y = s.text(x, y - 7, W, hr.reasonable.note, { size: T.small, color: C.body }) + 6;
  y = s.heading(x, y, W, { title: hr.mistakes.title });
  hr.mistakes.items.forEach((m, i) => {
    s.add({ k: "text", x, y: y + T.small + 1, text: `${i + 1}.`, font: "helvetica", style: "bold", size: T.small + 0.5, color: C.ink });
    y = s.text(x + 14, y, W - 14, m, { size: T.small + 0.5 }) + 2.5;
  });
  y += 6;
  const ph = 44;
  s.add({ k: "rect", x, y, w: W, h: ph, fill: [236, 236, 239], r: 8 });
  s.add({ k: "rect", x: x + 5, y: y + 4, w: 36, h: 36, fill: C.white, r: 3 });
  s.add({ k: "qr", x: x + 7, y: y + 6, size: 32, modules: qrModules(hr.generatorUrl), color: C.ink });
  s.add({ k: "text", x: x + 50, y: y + 17, text: hr.makeItYours.title, font: "helvetica", style: "bold", size: T.h - 1, color: C.ink });
  s.text(x + 50, y + 20, W - 58, hr.makeItYours.text, { size: T.small + 0.5 });
  y += ph + 5;
  y = s.text(x, y, W, hr.disclaimer, { size: T.tiny + 0.5, color: C.muted });
  s.text(x, BOTTOM - 9, W, hr.signNote, { size: T.small, bold: true, color: C.ink });
  s.check(y, "Page 4");
  if (y > BOTTOM - 12) throw new Error("Page 4 runs into the sign note.");

  /* Page 5: the printable sign (no site header) */
  y = s.newPage({ bare: true });
  const bx = 34;
  const bw = PAGE.A4.w - 2 * bx;
  s.add({ k: "rect", x: bx, y: 34, w: bw, h: PAGE.A4.h - 76, stroke: C.coral, lineWidth: 1.2, r: 10 });
  const ix = bx + 34;
  const iw = bw - 68;
  y = 84;
  y = s.text(ix, y, iw, writeIn(hr.sign.title), { size: 30, bold: true, color: C.ink, lh: 1.15 }) + 12;
  y = s.text(ix, y, iw, hr.sign.intro, { size: 14, color: C.body, lh: 1.35 }) + 22;
  for (const r of hr.sign.rules) {
    s.add({ k: "icon", x: ix, y: y + 1, size: 22, name: r.icon, color: navy });
    y = s.text(ix + 36, y, iw - 36, writeIn(r.text), { size: 16.5, color: C.ink, lh: 1.3 }) + 17;
  }
  y += 6;
  const fl = measure.lines(writeIn(hr.sign.footer), "helvetica", "normal", 12.5, iw - 28);
  const fh = fl.length * 17 + 20;
  s.add({ k: "rect", x: ix, y, w: iw, h: fh, fill: C.cream, r: 8 });
  s.text(ix + 14, y + 6, iw - 28, writeIn(hr.sign.footer), { size: 12.5, color: C.ink, lh: 1.36 });
  y += fh + 22;
  y = s.text(ix, y, iw, writeIn(hr.sign.signOff), { size: 14, bold: true, color: C.ink });
  if (y > PAGE.A4.h - 50) throw new Error("The sign doesn't fit on one page.");

  const total: number = s.pages.length;
  if (total !== 5) throw new Error(`The PDF is ${total} pages; it must be 5.`);
  return s.finish();
}

/* ---- Word ------------------------------------------------------------------------------ */

const NAVY = "14212B";
const boxLines = (text: string): Run[][] => {
  const lines: Run[][] = [[]];
  for (const p of splitPlaceholders(text)) {
    p.text.split("\n").forEach((seg, i) => {
      if (i > 0) lines.push([]);
      if (seg) lines[lines.length - 1].push(p.placeholder ? { text: seg, bold: true, color: NAVY, shade: "FDECEC" } : { text: seg });
    });
  }
  return lines;
};
const bigRuns = (text: string, size: number, bold = false): Run[] => splitPlaceholders(text).map((p) => (p.placeholder ? { text: p.text, bold: true, size, color: NAVY, shade: "FDECEC" } : { text: p.text, size, bold }));

export function houseRulesDocx(): Uint8Array {
  const list = (items: string[], numbered = false): Block[] => items.map((t, i) => ({ k: "p", runs: [{ text: numbered ? `${i + 1}. ` : "• ", bold: numbered }, { text: t }] }));
  const blocks: Block[] = [
    { k: "p", style: "Title", runs: [{ text: hr.title }] },
    { k: "p", style: "Subtitle", runs: [{ text: hr.subtitle }] },
    { k: "p", style: "Heading2", runs: [{ text: "How to use" }] },
    ...list(hr.howTo, true),
    { k: "p", style: "Heading1", runs: [{ text: hr.step1.title }] },
    { k: "p", runs: [{ text: hr.step1.intro }] },
    { k: "table", widths: [2300, 2500, 5000], head: hr.step1.columns, rows: hr.step1.rows },
    { k: "p", style: "Heading1", runs: [{ text: "Full version: for your welcome book or digital guide" }] },
    { k: "box", fill: "F5F5F7", lines: boxLines(hr.fullVersion) },
    { k: "p", style: "Heading1", runs: [{ text: "Short version: for your listing's additional rules" }] },
    { k: "box", fill: "F5F5F7", lines: boxLines(hr.shortVersion) },
    { k: "pagebreak" },
    // The sign, on its own page in large type, with your details typed in.
    { k: "p", spacingAfter: 240, runs: bigRuns(hr.sign.title, 30, true) },
    { k: "p", spacingAfter: 360, runs: [{ text: hr.sign.intro, size: 14, color: "424245" }] },
    ...hr.sign.rules.map((r): Block => ({ k: "p", spacingAfter: 200, runs: [{ text: "•  ", size: 17, bold: true }, ...bigRuns(r.text, 17)] })),
    { k: "box", fill: "F5F5F7", lines: [bigRuns(hr.sign.footer, 13)] },
    { k: "p", spacingAfter: 0, runs: bigRuns(hr.sign.signOff, 14, true) },
    { k: "pagebreak" },
    { k: "p", style: "Heading1", runs: [{ text: hr.exampleTitle }] },
    { k: "p", style: "Small", runs: [{ text: hr.exampleLabel, bold: true }] },
    { k: "box", fill: "F5F5F7", lines: boxLines(hr.exampleText) },
    { k: "p", style: "Heading1", runs: [{ text: hr.reasonable.title }] },
    { k: "p", runs: [{ text: hr.reasonable.intro }] },
    { k: "table", widths: [2000, 3900, 3900], head: hr.reasonable.columns, rows: hr.reasonable.rows },
    { k: "p", style: "Small", runs: [{ text: hr.reasonable.note }] },
    { k: "p", style: "Heading1", runs: [{ text: hr.ukRules.title }] },
    ...list(hr.ukRules.items),
    { k: "p", style: "Heading1", runs: [{ text: hr.wherePut.title }] },
    ...list(hr.wherePut.items),
    { k: "p", style: "Heading1", runs: [{ text: hr.mistakes.title }] },
    ...list(hr.mistakes.items, true),
    { k: "p", style: "Heading1", runs: [{ text: hr.makeItYours.title }] },
    { k: "p", runs: [{ text: hr.makeItYours.text }] },
    { k: "p", style: "Small", runs: [{ text: hr.disclaimer }] },
  ];
  return makeDocx({ title: hr.title, header: "Free resource · Stay legal", footer: `${hr.site} · ${hr.title} · v${hr.version} · Not legal advice. Free to use for your own properties.`, blocks, accent: NAVY });
}

export const houseRulesTxt = () => new TextEncoder().encode(hr.plainText());
