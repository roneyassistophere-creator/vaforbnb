/** Damage and incident report: the 3-page PDF (the form, what to do, the incident log), the Word form and the Excel log. */
import QRCode from "qrcode";
import type { Doc, Measure } from "@/lib/tools/print-layout";
import { makeDocx, type Block, type Run } from "../print/office";
import { makeWorkbook, S, type Cell } from "../print/workbook";
import { C, M, Overflow, Sheet, T, W } from "../print/template";
import { splitPlaceholders } from "../templates";
import * as dr from "./damageIncidentReport";

const accent = dr.violet;
const tint: [number, number, number] = [245, 245, 247];

const qrModules = (text: string) => {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => !!q.modules.get(r, c)));
};

/** A grid of write-in fields, `cols` across. Returns the bottom y. */
function fieldGrid(s: Sheet, x: number, y: number, w: number, labels: string[], cols: number, gap = 15): number {
  const g = 14;
  const fw = (w - g * (cols - 1)) / cols;
  let yy = y;
  for (let i = 0; i < labels.length; i += cols) {
    let end = yy;
    labels.slice(i, i + cols).forEach((l, j) => (end = Math.max(end, s.field(x + j * (fw + g), yy, fw, l, 1, gap))));
    yy = end - 3;
  }
  return yy;
}

/** A section band: "A  About the stay". */
function band(s: Sheet, x: number, y: number, letter: string, label: string): number {
  s.add({ k: "rect", x, y, w: W, h: 18, fill: tint, r: 4 });
  s.add({ k: "rect", x, y, w: 18, h: 18, fill: accent, r: 4 });
  s.add({ k: "text", x: x + 9, y: y + 12.6, text: letter, font: "helvetica", style: "bold", size: T.small + 1, color: C.white, align: "center" });
  s.add({ k: "text", x: x + 26, y: y + 12.6, text: label, font: "helvetica", style: "bold", size: T.body + 0.5, color: C.ink });
  return y + 24;
}

export function layout(measure: Measure): Doc {
  const s = new Sheet(measure, { title: dr.title, job: "Save time", accent, version: dr.version, site: dr.site });
  const x = M.x;

  /* Page 1: the form */
  let y = s.newPage();
  s.add({ k: "text", x, y: y + 20, text: dr.title, font: "helvetica", style: "bold", size: 19, color: C.ink });
  y += 26;
  y = s.text(x, y, W, "One form for each incident. Fill it in the same day. If anyone is in danger or hurt, call 999 first.", { size: T.small + 1, color: C.body }) + 8;

  y = band(s, x, y, "A", "About the stay");
  y = fieldGrid(s, x, y, W, dr.stayFields, 3) + 6;

  y = band(s, x, y, "B", "What happened");
  s.add({ k: "text", x, y: y + 8, text: "Type (tick one)", font: "helvetica", style: "bold", size: T.small, color: C.muted });
  y += 13;
  let tx = x;
  for (const t of dr.typeLabels) {
    const tw = measure.width(t, "helvetica", "normal", T.small + 1) + 26;
    if (tx + tw > x + W) {
      tx = x;
      y += 15;
    }
    s.box(tx, y + 1);
    s.add({ k: "text", x: tx + 13, y: y + 9, text: t, font: "helvetica", style: "normal", size: T.small + 1, color: C.ink });
    tx += tw;
  }
  y += 22;
  y = fieldGrid(s, x, y, W, dr.incidentFields, 4) + 2;
  y = s.field(x, y, W, "What happened? Write what you saw, not what you think happened.", 4, 17) - 2;
  y = s.table(x, y + 4, [150, 200, 100, W - 450], dr.itemColumns, Array.from({ length: 4 }, () => dr.itemColumns.map(() => "")), { size: T.small + 1, minRow: 21, writeIn: [0, 1, 2, 3], left: true }) - 2;

  y = band(s, x, y, "C", "Evidence (tick what you have)");
  const half = (W - 14) / 2;
  dr.evidence.forEach((e, i) => {
    const ex = x + (i % 2) * (half + 14);
    const ey = y + Math.floor(i / 2) * 15;
    s.box(ex, ey + 1);
    s.add({ k: "text", x: ex + 13, y: ey + 9, text: e, font: "helvetica", style: "normal", size: T.small + 1, color: C.ink });
  });
  y += Math.ceil(dr.evidence.length / 2) * 15 + 6;

  y = band(s, x, y, "D", "What you did");
  y = fieldGrid(s, x, y, W, dr.actionFields, 2) + 2;
  y = fieldGrid(s, x, y, W, ["Completed by", "Signature", "Date"], 3);
  s.check(y, "Page 1 (the form)");

  /* Page 2: what to do */
  y = s.newPage();
  s.add({ k: "text", x, y: y + T.title, text: "What to do when something happens", font: "helvetica", style: "bold", size: 19, color: C.ink });
  y += T.title + 10;
  y = s.heading(x, y, W, { title: "How to use" });
  dr.howTo.forEach((h, i) => {
    s.add({ k: "rect", x, y: y + 1, w: 15, h: 15, fill: accent, r: 7.5 });
    s.add({ k: "text", x: x + 7.5, y: y + 11.6, text: String(i + 1), font: "helvetica", style: "bold", size: T.small + 0.5, color: C.white, align: "center" });
    y = s.text(x + 23, y + 1.5, W - 23, h, { size: T.body - 0.5 }) + 4;
  });
  y += 6;
  y = s.heading(x, y, W, { title: dr.types.title });
  y = s.table(x, y, [96, 190, W - 286], dr.types.columns, dr.types.rows, { size: T.small + 0.5, minRow: 15, pad: 5, left: true });
  y = s.heading(x, y - 2, W, { title: dr.whatToDo.title });
  dr.steps.forEach((st, i) => {
    s.add({ k: "text", x, y: y + T.small + 1.5, text: `${i + 1}.`, font: "helvetica", style: "bold", size: T.small + 1, color: C.ink });
    y = s.text(x + 14, y, W - 14, st, { size: T.small + 1 }) + 2.5;
  });
  y += 8;
  y = s.heading(x, y, W, { title: dr.mistakes.title });
  dr.mistakes.items.forEach((m, i) => {
    s.add({ k: "text", x, y: y + T.small + 1.5, text: `${i + 1}.`, font: "helvetica", style: "bold", size: T.small + 1, color: C.ink });
    y = s.text(x + 14, y, W - 14, m, { size: T.small + 1 }) + 2.5;
  });
  y += 8;
  const ph = 50;
  s.add({ k: "rect", x, y, w: W, h: ph, fill: tint, r: 8 });
  s.add({ k: "rect", x: x + W - 48, y: y + 5, w: 40, h: 40, fill: C.white, r: 3 });
  s.add({ k: "qr", x: x + W - 46, y: y + 7, size: 36, modules: qrModules(dr.toolUrl), color: C.ink });
  s.add({ k: "link", x: x + W - 48, y: y + 5, w: 40, h: 40, url: dr.toolUrl });
  s.add({ k: "text", x: x + 12, y: y + 19, text: dr.makeItYours.title, font: "helvetica", style: "bold", size: T.h, color: C.ink });
  s.text(x + 12, y + 24, W - 76, dr.makeItYours.text, { size: T.small + 0.5, color: C.body });
  s.add({ k: "link", x: x + 12, y: y + 24, w: W - 76, h: 20, url: dr.toolUrl });
  y += ph + 8;
  y = s.text(x, y, W, dr.disclaimer, { size: T.tiny + 0.5, color: C.muted });
  s.check(y, "Page 2");

  /* Page 3: the incident log */
  y = s.newPage();
  s.add({ k: "text", x, y: y + 18, text: "Incident log", font: "helvetica", style: "bold", size: 18, color: C.ink });
  y += 26;
  y = s.text(x, y, W, "One line for each incident, so you can see patterns and costs over the year. Keep the full form, photos and receipts with it.", { size: T.small + 0.5, color: C.body }) + 6;
  const widths = [52, 70, 60, 62, 150, 44, 50, W - 488];
  const top = y;
  y = s.table(x, y, widths, dr.printedLogColumns, Array.from({ length: 23 }, () => dr.printedLogColumns.map(() => "")), { size: T.small + 0.5, minRow: 28, left: true });
  let cx = x;
  for (const w of widths.slice(0, -1)) {
    cx += w;
    s.add({ k: "line", x1: cx, y1: top + 4, x2: cx, y2: y - 10, color: C.hair, width: 0.5 });
  }
  s.check(y, "Page 3");

  const doc = s.finish();
  if (doc.pages.length !== 3) throw new Overflow(`The damage report must be 3 pages (it's ${doc.pages.length}).`);
  return doc;
}

/* ---- Word ------------------------------------------------------------------------------ */

const VIOLET = "14212B";
const boxLines = (text: string): Run[][] => {
  const lines: Run[][] = [[]];
  for (const p of splitPlaceholders(text)) {
    p.text.split("\n").forEach((seg, i) => {
      if (i > 0) lines.push([]);
      if (seg) lines[lines.length - 1].push(p.placeholder ? { text: seg, bold: true, color: VIOLET, shade: "F5F5F7" } : { text: seg });
    });
  }
  return lines;
};

export function reportDocx(): Uint8Array {
  const list = (items: string[], numbered = false): Block[] => items.map((t, i) => ({ k: "p", runs: [{ text: numbered ? `${i + 1}. ` : "• ", bold: numbered }, { text: t }] }));
  const tick = (items: string[]): Block[] => items.map((t) => ({ k: "p", spacingAfter: 40, runs: [{ text: "☐  ", font: "Segoe UI Symbol", size: 12 }, { text: t }] }));
  const fields = (labels: string[]): Block => ({ k: "table", widths: [3600, 6264], head: ["Detail", "Write here"], rows: labels.map((l) => [l, ""]) });
  const blocks: Block[] = [
    { k: "p", style: "Title", runs: [{ text: dr.title }] },
    { k: "p", style: "Subtitle", runs: [{ text: "One form for each incident. Fill it in the same day. If anyone is in danger or hurt, call 999 first." }] },
    { k: "p", style: "Heading1", runs: [{ text: "A. About the stay" }] },
    fields(dr.stayFields),
    { k: "p", style: "Heading1", runs: [{ text: "B. What happened" }] },
    { k: "p", style: "Small", runs: [{ text: "Type (tick one)", bold: true }] },
    ...tick(dr.typeLabels),
    fields(dr.incidentFields),
    { k: "p", runs: [{ text: "What happened? Write what you saw, not what you think happened.", bold: true }] },
    { k: "box", fill: "FFFFFF", lines: [[{ text: " " }], [{ text: " " }], [{ text: " " }], [{ text: " " }]] },
    { k: "table", widths: [2800, 3600, 1900, 1564], head: dr.itemColumns, rows: Array.from({ length: 4 }, () => dr.itemColumns.map(() => "")) },
    { k: "p", style: "Heading1", runs: [{ text: "C. Evidence (tick what you have)" }] },
    ...tick(dr.evidence),
    { k: "p", style: "Heading1", runs: [{ text: "D. What you did" }] },
    fields([...dr.actionFields, "Completed by", "Signature", "Date"]),
    { k: "pagebreak" },
    { k: "p", style: "Heading1", runs: [{ text: "How to use" }] },
    ...list(dr.howTo, true),
    { k: "p", style: "Heading1", runs: [{ text: dr.types.title }] },
    { k: "p", runs: [{ text: dr.types.intro }] },
    { k: "table", widths: [1900, 3800, 4164], head: dr.types.columns, rows: dr.types.rows },
    { k: "p", style: "Heading1", runs: [{ text: dr.whatToDo.title }] },
    ...list(dr.steps, true),
    { k: "p", style: "Heading1", runs: [{ text: dr.evidenceList.title }] },
    ...list(dr.evidence),
    { k: "p", style: "Heading1", runs: [{ text: "The messages" }] },
    ...dr.cards.flatMap((c): Block[] => [
      { k: "p", style: "Heading2", runs: [{ text: c.kind === "reply" ? `Reply: ${c.title}` : `${c.number}. ${c.title}` }] },
      { k: "p", style: "Small", runs: [{ text: c.kind === "reply" ? "Use when: " : "When to send: ", bold: true }, { text: c.when }] },
      { k: "box", fill: "F5F5F7", lines: boxLines(c.text) },
    ]),
    { k: "p", style: "Heading1", runs: [{ text: dr.mistakes.title }] },
    ...list(dr.mistakes.items, true),
    { k: "p", style: "Heading1", runs: [{ text: dr.makeItYours.title }] },
    { k: "p", runs: [{ text: dr.makeItYours.text }] },
    { k: "p", style: "Small", runs: [{ text: dr.disclaimer }] },
  ];
  return makeDocx({ title: dr.title, header: "Free resource · Save time", footer: `${dr.site} · ${dr.title} · v${dr.version} · Free to use for your own properties. Please don't resell.`, blocks, accent: VIOLET });
}

/* ---- Excel ----------------------------------------------------------------------------- */

export const ROWS = 300;
/** Still to recover: cost less recovered, blank until a cost is typed. */
export const stillFormula = (r: number) => `IF(L${r}="","",L${r}-N(M${r}))`;

export function logXlsx(): Uint8Array {
  const n = dr.logColumns.length;
  const date = (v: number): Cell => ({ v, s: S.date });
  const example: Cell[] = [date(46354), "EXAMPLE – delete", "HM123456", "Airbnb", "Sam Taylor", "Damage", "Red wine stain on the sofa cushion", "Y", date(46354), date(46355), null, { v: 85, s: S.money }, { v: 85, s: S.money }, { f: stillFormula(2), s: S.money }, "Closed"];
  const rows: Cell[][] = [[...dr.logColumns], example, ...Array.from({ length: 150 }, (_, i) => [...Array(13).fill(null), { f: stillFormula(i + 3), s: S.money }] as Cell[])];
  const how: Cell[][] = [
    [{ v: "Incident log", s: S.bold }],
    [{ v: "One row for each incident. Keep the full report form, photos and receipts with it.", s: S.wrap }],
    [""],
    [{ v: "1. Delete the example row first.", s: S.wrap }],
    [{ v: "2. Type dates as dd/mm/yyyy, and costs as numbers.", s: S.wrap }],
    [{ v: "3. Still to recover works itself out: cost less recovered.", s: S.wrap }],
    [{ v: "4. Choose a Type and a Status from the drop-down lists. Filter by Status to see what's still open.", s: S.wrap }],
    [""],
    [{ v: "What to do, in order", s: S.bold }],
    ...dr.steps.map((st, i) => [{ v: `${i + 1}. ${st}`, s: S.wrap }] as Cell[]),
    [""],
    [{ v: dr.disclaimer, s: S.wrap }],
  ];
  return makeWorkbook([
    { name: "How to use", rows: how, widths: [110] },
    {
      name: "Incident log",
      rows,
      widths: [13, 18, 16, 13, 18, 18, 40, 10, 14, 16, 14, 11, 12, 16, 16],
      header: true,
      colStyles: { 0: S.date, 8: S.date, 9: S.date, 10: S.date, 11: S.money, 12: S.money, [n - 2]: S.money },
      lists: [
        { col: 5, values: dr.typeLabels, rows: ROWS },
        { col: 7, values: ["Y", "N"], rows: ROWS },
        { col: n - 1, values: dr.statuses, rows: ROWS },
      ],
    },
  ]);
}
