/** Guest register template: the 3-page PDF (guide, printable register, two check-in cards), the Word document and the Excel register. */
import QRCode from "qrcode";
import type { Doc, Measure, RGB } from "@/lib/tools/print-layout";
import { makeDocx, type Block, type Run } from "../print/office";
import { makeWorkbook, S, type Cell } from "../print/workbook";
import { BOTTOM, C, M, Overflow, Sheet, T, W } from "../print/template";
import { splitPlaceholders } from "../templates";
import * as gr from "./guestRegisterTemplate";

const navy: RGB = [20, 33, 43];
const tint: RGB = [232, 238, 243];

const qrModules = (text: string) => {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => !!q.modules.get(r, c)));
};

function bullets(s: Sheet, x: number, y: number, w: number, items: string[], size = T.small + 1): number {
  let yy = y;
  for (const it of items) {
    s.add({ k: "rect", x: x + 1, y: yy + size * 0.55, w: 3, h: 3, fill: navy, r: 1.5 });
    yy = s.text(x + 11, yy, w - 11, it, { size }) + 3;
  }
  return yy;
}

/** One check-in card a guest fills in by hand. */
function card(s: Sheet, y: number, h: number) {
  const x = M.x;
  s.add({ k: "rect", x, y, w: W, h, stroke: C.line, lineWidth: 0.8, r: 8 });
  const ix = x + 18;
  const iw = W - 36;
  let yy = y + 14;
  const head = "Guest details for";
  s.add({ k: "text", x: ix, y: yy + 14, text: head, font: "helvetica", style: "bold", size: 15, color: C.ink });
  s.add({ k: "line", x1: ix + s.measure.width(head, "helvetica", "bold", 15) + 6, y1: yy + 15, x2: ix + iw, y2: yy + 15, color: C.line, width: 0.7 });
  yy += 26;
  yy = s.text(ix, yy, iw, `Welcome! UK law asks us to record a few details for every guest aged ${gr.minAge} or over. Please fill in one card for each adult guest.`, { size: T.body, color: C.body }) + 10;
  const half = (iw - 16) / 2;
  const G = 18;
  s.add({ k: "text", x: ix, y: yy + 10, text: "EVERY GUEST", font: "helvetica", style: "bold", size: T.small, color: navy });
  yy += 18;
  yy = s.field(ix, yy, iw, "Full name", 1, G);
  s.field(ix, yy, half, "Nationality", 1, G);
  yy = s.field(ix + half + 16, yy, half, "Date of arrival", 1, G) + 8;
  const boxTop = yy;
  yy += 10;
  s.add({ k: "text", x: ix, y: yy + 10, text: "ONLY IF YOU'RE NOT A BRITISH, IRISH OR COMMONWEALTH CITIZEN", font: "helvetica", style: "bold", size: T.small, color: navy });
  yy += 18;
  s.field(ix, yy, half, "Passport or ID number", 1, G);
  yy = s.field(ix + half + 16, yy, half, "Place of issue", 1, G);
  yy = s.field(ix, yy, iw, "Next destination after this stay", 1, G);
  yy = s.field(ix, yy, iw, "Address of your next destination (if known)", 1, G) + 4;
  s.page.items.unshift({ k: "rect", x: ix - 8, y: boxTop, w: iw + 16, h: yy - boxTop, fill: tint, r: 6 });
  yy += 10;
  yy = s.text(ix, yy, iw, `Privacy: we use these details only to keep the guest record the law requires. We store them securely and delete them after ${gr.keepMonths} months. Please don't send photos of passports.`, { size: T.small, color: C.muted });
  if (yy > y + h - 8) throw new Overflow(`A check-in card runs past its box (${Math.round(yy)} > ${Math.round(y + h - 8)}).`);
}

export function layout(measure: Measure): Doc {
  const s = new Sheet(measure, { title: gr.title, job: "Stay legal", accent: navy, version: gr.version, site: gr.site });
  const x = M.x;

  /* Page 1: how to use, what to record, keeping it safe */
  let y = s.newPage();
  s.add({ k: "text", x, y: y + T.title, text: gr.title, font: "helvetica", style: "bold", size: T.title, color: C.ink });
  y += T.title + 8;
  y = s.text(x, y, W, gr.subtitle, { size: T.sub, color: C.body }) + 12;
  y = s.heading(x, y, W, { title: "How to use" });
  gr.howTo.forEach((h, i) => {
    s.add({ k: "rect", x, y: y + 1, w: 16, h: 16, fill: navy, r: 8 });
    s.add({ k: "text", x: x + 8, y: y + 12.4, text: String(i + 1), font: "helvetica", style: "bold", size: T.small + 0.5, color: C.white, align: "center" });
    y = s.text(x + 24, y + 2, W - 24, h, { size: T.body }) + 5;
  });
  y += 8;
  y = s.heading(x, y, W, { title: gr.whatToRecord.title });
  y = s.text(x, y - 3, W, gr.whatToRecord.intro, { size: T.small + 0.5, color: C.body }) + 5;
  y = s.table(x, y, [170, W - 170], gr.whatToRecord.columns, gr.whatToRecord.rows, { size: T.small + 1, minRow: 17, pad: 6, left: true });
  y = s.text(x, y - 4, W, gr.whatToRecord.note, { size: T.small + 0.5, color: C.body }) + 12;
  y = s.heading(x, y, W, { title: gr.keeping.title });
  y = bullets(s, x, y, W, gr.keeping.items) + 8;
  y = s.heading(x, y, W, { title: gr.mistakes.title });
  gr.mistakes.items.forEach((m, i) => {
    s.add({ k: "text", x, y: y + T.small + 1.5, text: `${i + 1}.`, font: "helvetica", style: "bold", size: T.small + 1, color: C.ink });
    y = s.text(x + 14, y, W - 14, m, { size: T.small + 1 }) + 2.5;
  });
  y += 8;
  const ph = 50;
  s.add({ k: "rect", x, y, w: W, h: ph, fill: tint, r: 8 });
  s.add({ k: "rect", x: x + W - 48, y: y + 5, w: 40, h: 40, fill: C.white, r: 3 });
  s.add({ k: "qr", x: x + W - 46, y: y + 7, size: 36, modules: qrModules(gr.toolUrl), color: C.ink });
  s.add({ k: "link", x: x + W - 48, y: y + 5, w: 40, h: 40, url: gr.toolUrl });
  s.add({ k: "text", x: x + 12, y: y + 19, text: gr.makeItYours.title, font: "helvetica", style: "bold", size: T.h, color: C.ink });
  s.text(x + 12, y + 24, W - 76, gr.makeItYours.text, { size: T.small + 0.5, color: C.body });
  s.add({ k: "link", x: x + 12, y: y + 24, w: W - 76, h: 20, url: gr.toolUrl });
  y += ph + 8;
  y = s.text(x, y, W, gr.disclaimer, { size: T.tiny + 0.5, color: C.muted });
  s.check(y, "Page 1");

  /* Page 2: the printable register */
  y = s.newPage();
  s.add({ k: "text", x, y: y + 18, text: "Guest register", font: "helvetica", style: "bold", size: 18, color: C.ink });
  y += 26;
  const fw = (W - 20) / 3;
  s.field(x, y, fw * 2 + 10, "Property", 1, 14);
  y = s.field(x + fw * 2 + 20, y, fw, "Year", 1, 14) + 2;
  y = s.text(x, y, W, `Record every guest aged ${gr.minAge} or over. The last three columns are only for guests who aren't British, Irish or Commonwealth citizens. ${gr.exampleNote}`, { size: T.small + 0.5, color: C.body }) + 6;
  const widths = [60, 60, 100, 64, 74, 62, W - 420];
  const rows = [gr.exampleRow, ...Array.from({ length: gr.blankRows }, () => gr.printedColumns.map(() => ""))];
  const top = y;
  y = s.table(x, y, widths, gr.printedColumns, rows, { size: T.small + 0.5, minRow: 29, pad: 6, left: true });
  // Column lines, so each detail is written in its own column.
  let cx = x;
  for (const w of widths.slice(0, -1)) {
    cx += w;
    s.add({ k: "line", x1: cx - 3, y1: top + 4, x2: cx - 3, y2: y - 10, color: C.hair, width: 0.5 });
  }
  y = s.text(x, y - 4, W, `Keep this register secure, never in the property. Keep each record for at least ${gr.keepMonths} months, then shred it.`, { size: T.small, bold: true, color: C.ink });
  s.check(y, "Page 2");

  /* Page 3: two check-in cards with a cut line */
  y = s.newPage();
  const gap = 22;
  const ch = (BOTTOM - y - gap) / 2;
  card(s, y, ch);
  const cut = y + ch + gap / 2;
  for (let cx = x; cx < x + W; cx += 9) s.add({ k: "line", x1: cx, y1: cut, x2: Math.min(cx + 5, x + W), y2: cut, color: C.line, width: 0.7 });
  s.add({ k: "text", x: x + W / 2, y: cut - 3, text: "cut here", font: "helvetica", style: "normal", size: T.tiny, color: C.muted, align: "center" });
  card(s, y + ch + gap, ch);

  const doc = s.finish();
  if (doc.pages.length !== 3) throw new Overflow(`The guest register must be 3 pages (it's ${doc.pages.length}).`);
  return doc;
}

/* ---- Word ------------------------------------------------------------------------------ */

const NAVY = "14212B";
const boxLines = (text: string): Run[][] => {
  const lines: Run[][] = [[]];
  for (const p of splitPlaceholders(text)) {
    p.text.split("\n").forEach((seg, i) => {
      if (i > 0) lines.push([]);
      if (seg) lines[lines.length - 1].push(p.placeholder ? { text: seg, bold: true, color: NAVY, shade: "E8EEF3" } : { text: seg });
    });
  }
  return lines;
};

export function registerDocx(): Uint8Array {
  const list = (items: string[], numbered = false): Block[] => items.map((t, i) => ({ k: "p", runs: [{ text: numbered ? `${i + 1}. ` : "• ", bold: numbered }, { text: t }] }));
  const blocks: Block[] = [
    { k: "p", style: "Title", runs: [{ text: gr.title }] },
    { k: "p", style: "Subtitle", runs: [{ text: gr.subtitle }] },
    { k: "p", style: "Heading2", runs: [{ text: "How to use" }] },
    ...list(gr.howTo, true),
    { k: "p", style: "Heading1", runs: [{ text: gr.whatToRecord.title }] },
    { k: "p", runs: [{ text: gr.whatToRecord.intro }] },
    { k: "table", widths: [3200, 6664], head: gr.whatToRecord.columns, rows: gr.whatToRecord.rows },
    { k: "p", style: "Small", runs: [{ text: gr.whatToRecord.note }] },
    { k: "pagebreak" },
    { k: "p", style: "Heading1", runs: [{ text: "Guest register" }] },
    { k: "p", runs: [{ text: "Property: ______________________________     Year: __________" }] },
    { k: "p", style: "Small", runs: [{ text: `Record every guest aged ${gr.minAge} or over. The last three columns are only for guests who aren't British, Irish or Commonwealth citizens. ${gr.exampleNote}` }] },
    { k: "table", widths: [1100, 1100, 2000, 1300, 1450, 1200, 1714], head: gr.printedColumns, rows: [gr.exampleRow, ...Array.from({ length: gr.blankRows }, () => gr.printedColumns.map(() => ""))] },
    { k: "pagebreak" },
    ...gr.cards.flatMap((c): Block[] => [
      { k: "p", style: "Heading1", runs: [{ text: `${c.number}. ${c.title}` }] },
      { k: "p", style: "Small", runs: [{ text: `${c.kind === "reply" ? "Use when" : "Where to use it"}: `, bold: true }, { text: c.when }] },
      { k: "box", fill: "F7F3EC", lines: boxLines(c.text) },
    ]),
    { k: "p", style: "Heading1", runs: [{ text: gr.keeping.title }] },
    ...list(gr.keeping.items),
    { k: "p", style: "Heading1", runs: [{ text: gr.whichOne.title }] },
    { k: "table", widths: [2800, 3500, 3564], head: gr.whichOne.columns, rows: gr.whichOne.rows },
    { k: "p", style: "Heading1", runs: [{ text: gr.mistakes.title }] },
    ...list(gr.mistakes.items, true),
    { k: "p", style: "Heading1", runs: [{ text: gr.makeItYours.title }] },
    { k: "p", runs: [{ text: gr.makeItYours.text }] },
    { k: "p", style: "Small", runs: [{ text: gr.disclaimer }] },
  ];
  return makeDocx({ title: gr.title, header: "Free resource · Stay legal", footer: `${gr.site} · ${gr.title} · v${gr.version} · Not legal advice. Free to use for your own properties.`, blocks, accent: NAVY });
}

/* ---- Excel ----------------------------------------------------------------------------- */

export const ROWS = 500;

/** Keep until: departure (or arrival) plus the keep period, worked out. */
export const keepUntilFormula = (r: number) => `IF(E${r}<>"",EDATE(E${r},${gr.keepMonths}),IF(D${r}<>"",EDATE(D${r},${gr.keepMonths}),""))`;

export function registerXlsx(): Uint8Array {
  const n = gr.workbookColumns.length;
  const keepCol = n - 1;
  const example: Cell[] = ["EXAMPLE – delete", "Flat 2", "Airbnb", { v: 46351, s: S.date }, { v: 46354, s: S.date }, "Amélie Martin", "France", "", "12AB34567", "France", "Paris", "", { v: 46351, s: S.date }, { f: keepUntilFormula(2), s: S.date }];
  const rows: Cell[][] = [[...gr.workbookColumns], example, ...Array.from({ length: 200 }, (_, i) => [...Array(keepCol).fill(null), { f: keepUntilFormula(i + 3), s: S.date }] as Cell[])];
  const how: Cell[][] = [
    [{ v: gr.title, s: S.bold }],
    [gr.subtitle],
    [""],
    [{ v: "Who to record", s: S.bold }],
    ...gr.whatToRecord.rows.map((r) => [{ v: `${r[0]}: ${r[1]}`, s: S.wrap }] as Cell[]),
    [""],
    [{ v: "How to use this register", s: S.bold }],
    [{ v: "1. One row for each guest aged 16 or over. Delete the example row first.".replace("16", String(gr.minAge)), s: S.wrap }],
    [{ v: "2. Type dates as dd/mm/yyyy. Keep until works itself out: departure (or arrival) plus " + gr.keepMonths + " months.", s: S.wrap }],
    [{ v: "3. Fill in Passport or ID number, Place of issue and Next destination only for guests who aren't British, Irish or Commonwealth citizens.", s: S.wrap }],
    [{ v: "4. Password-protect this file, and delete rows once their keep-until date has passed.", s: S.wrap }],
    [""],
    [{ v: gr.makeItYours.text, s: S.wrap }],
    [{ v: gr.disclaimer, s: S.wrap }],
  ];
  return makeWorkbook([
    { name: "How to use", rows: how, widths: [110] },
    { name: "Register", rows, widths: [20, 18, 14, 14, 14, 26, 22, 20, 22, 18, 22, 30, 14, 20], header: true, colStyles: { 3: S.date, 4: S.date, 12: S.date, [keepCol]: S.date }, lists: [{ col: 2, values: ["Airbnb", "Booking.com", "Vrbo", "Direct", "Other"], rows: ROWS }] },
  ]);
}
