/**
 * The SOP starter pack's files: seven items (PDF, plus Word or Excel to edit),
 * the one-page "Start here", the README and the "Download all" zip. Every PDF
 * is one A4 page; the five SOPs share one layout.
 */
import QRCode from "qrcode";
import type { Doc, Measure, RGB } from "@/lib/tools/print-layout";
import { makeDocx, type Block } from "../print/office";
import { BOTTOM, C, M, Overflow, Sheet, T, W } from "../print/template";
import { makeWorkbook, S, type Cell } from "../print/workbook";
import { makeZip } from "../zip";
import { allSteps } from "../packs/plan";
import * as sp from "./sopStarterPack";

const violet: RGB = [91, 63, 160];
const tint: RGB = [240, 236, 248];
const VIOLET = "5B3FA0";
const footerNote = "Free to use for your own properties. Please don't resell.";
const qr = (text: string) => {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => !!q.modules.get(r, c)));
};
const sheet = (measure: Measure, title: string) => new Sheet(measure, { title, job: "Save time", accent: violet, version: sp.version, site: sp.site, footerNote });

function one(s: Sheet, y: number, where: string): Doc {
  s.check(y, where);
  const doc = s.finish();
  if (doc.pages.length !== 1) throw new Overflow(`${where} must be one page.`);
  return doc;
}
function box(s: Sheet, y: number, text: string, o: { fill?: RGB; size?: number; bold?: boolean } = {}) {
  const size = o.size ?? T.body;
  const lines = s.measure.lines(text, "helvetica", o.bold ? "bold" : "normal", size, W - 24);
  const h = lines.length * size * 1.32 + 14;
  s.add({ k: "rect", x: M.x, y, w: W, h, fill: o.fill ?? tint, r: 6 });
  s.text(M.x + 12, y + 6, W - 24, text, { size, bold: o.bold });
  return y + h + 10;
}

/** The meta row: When · Who · What you need. */
function meta(s: Sheet, y: number, sop: sp.Sop): number {
  const cols: [string, string][] = [["When", sop.when], ["Who", sop.who], ["What you need", sop.need.join(", ")]];
  const w = (W - 2 * 12) / 3;
  let end = y;
  cols.forEach(([label, text], i) => {
    const x = M.x + i * (w + 12);
    s.add({ k: "text", x, y: y + 8, text: label.toUpperCase(), font: "helvetica", style: "bold", size: T.tiny + 0.5, color: violet });
    end = Math.max(end, s.text(x, y + 11, w, text, { size: T.small + 1 }));
  });
  s.add({ k: "line", x1: M.x, y1: end + 7, x2: M.x + W, y2: end + 7, color: C.hair, width: 0.6 });
  return end + 16;
}

export function sopLayout(measure: Measure, item: sp.Item): Doc {
  const sop = item.sop!;
  const s = sheet(measure, item.title);
  let y = s.newPage();
  s.add({ k: "text", x: M.x, y: y + 8, text: "STANDARD OPERATING PROCEDURE", font: "helvetica", style: "bold", size: T.small, color: violet });
  y = s.text(M.x, y + 12, W, item.title, { size: 20, bold: true, lh: 1.15 }) + 6;
  y = box(s, y, sop.purpose, { size: T.body + 0.5, bold: true });
  y = meta(s, y, sop);
  y = s.heading(M.x, y, W, { title: "Steps" });
  sop.steps.forEach((st, i) => {
    const lines = measure.lines(st, "helvetica", "normal", T.body, W - 44);
    s.box(M.x, y + 1.5, 9);
    s.add({ k: "text", x: M.x + 16, y: y + 9, text: `${i + 1}.`, font: "helvetica", style: "bold", size: T.body, color: C.ink });
    lines.forEach((l, j) => s.add({ k: "text", x: M.x + 32, y: y + 9 + j * 12.4, text: l, font: "helvetica", style: "normal", size: T.body, color: C.ink }));
    y += lines.length * 12.4 + 6;
  });
  y += 6;
  y = s.heading(M.x, y, W, { title: "Before you finish, check" });
  let cx = M.x;
  for (const c of sop.checks) {
    const tw = measure.width(c, "helvetica", "normal", T.small + 1) + 30;
    if (cx + tw > M.x + W) {
      cx = M.x;
      y += 15;
    }
    s.box(cx, y + 1, 9);
    s.add({ k: "text", x: cx + 14, y: y + 9, text: c, font: "helvetica", style: "normal", size: T.small + 1, color: C.ink });
    cx += tw;
  }
  y += 22;
  y = s.heading(M.x, y, W, { title: "If something goes wrong" });
  y = s.table(M.x, y, [190, W - 190], ["If…", "Do this"], sop.problems, { size: T.small + 1, left: true, minRow: 16, pad: 6 });
  const fw = (W - 2 * 14) / 3;
  y = s.field(M.x, y, W, "Notes for your property", 3, 17) + 2;
  sp.reviewFields.forEach((f, i) => s.field(M.x + i * (fw + 14), y, fw, f, 1, 13));
  y += 32;
  return one(s, y, item.title);
}

export function blankLayout(measure: Measure): Doc {
  const item = sp.items[0];
  const s = sheet(measure, item.title);
  let y = s.newPage();
  s.add({ k: "text", x: M.x, y: y + 8, text: "STANDARD OPERATING PROCEDURE", font: "helvetica", style: "bold", size: T.small, color: violet });
  y += 14;
  y = s.field(M.x, y, W, sp.blankFields[0], 1, 16);
  y = s.field(M.x, y, W, sp.blankFields[1], 2, 15);
  const w = (W - 2 * 12) / 3;
  sp.blankFields.slice(2).forEach((f, i) => s.field(M.x + i * (w + 12), y, w, f, 1, 15));
  y += 38;
  y = s.heading(M.x, y, W, { title: "Steps" });
  for (let i = 0; i < 10; i++) {
    s.box(M.x, y + 6, 9);
    s.add({ k: "text", x: M.x + 16, y: y + 14, text: `${i + 1}.`, font: "helvetica", style: "bold", size: T.body, color: C.ink });
    s.add({ k: "line", x1: M.x + 34, y1: y + 18, x2: M.x + W, y2: y + 18, color: C.line, width: 0.6 });
    y += 23;
  }
  y += 6;
  y = s.heading(M.x, y, W, { title: "Before you finish, check" });
  y = s.field(M.x, y - 10, W, "", 2, 16) + 2;
  y = s.heading(M.x, y, W, { title: "If something goes wrong" });
  y = s.table(M.x, y, [190, W - 190], ["If…", "Do this"], Array.from({ length: 3 }, () => ["", ""]), { size: T.small + 1, minRow: 24, writeIn: [0, 1] });
  const fw = (W - 2 * 14) / 3;
  sp.reviewFields.forEach((f, i) => s.field(M.x + i * (fw + 14), y, fw, f, 1, 13));
  y += 32;
  y = s.text(M.x, y, W, "Write each step as one action, starting with a verb. If a step needs a decision, put it under “If something goes wrong”.", { size: T.small, color: C.muted });
  return one(s, y, "SOP template");
}

export function trackerLayout(measure: Measure): Doc {
  const item = sp.items[6];
  const s = sheet(measure, item.title);
  let y = s.newPage();
  y = s.text(M.x, y, W, item.title, { size: 20, bold: true, lh: 1.15 });
  y = s.text(M.x, y + 2, W, `Our suggestion: review each SOP every ${sp.reviewMonths} months, and whenever something changes. The Excel version works out the next review date.`, { size: T.body, color: C.body }) + 10;
  const cols = ["SOP", "Owner", "Where it's saved", "Last reviewed", "Next review", "Notes"];
  const widths = [118, 70, 105, 62, 62, W - 417];
  const rows = [...sp.items.filter((i) => i.sop).map((i) => [i.title, "", "", "", "", ""]), ...Array.from({ length: 14 }, () => cols.map(() => ""))];
  const top = y;
  y = s.table(M.x, y, widths, cols, rows, { size: T.small + 0.5, minRow: 27, left: true });
  let cx = M.x;
  for (const w of widths.slice(0, -1)) {
    cx += w;
    s.add({ k: "line", x1: cx, y1: top + 4, x2: cx, y2: y - 10, color: C.hair, width: 0.5 });
  }
  return one(s, y, "SOP tracker");
}

/* ---- Start here ------------------------------------------------------------------------- */

export function startHereLayout(measure: Measure, updated: string): Doc {
  const s = sheet(measure, sp.title);
  let y = s.newPage();
  s.add({ k: "qr", x: M.x + W - 56, y: y - 4, size: 56, modules: qr(sp.pageUrl), color: C.ink });
  s.add({ k: "link", x: M.x + W - 58, y: y - 6, w: 60, h: 60, url: sp.pageUrl });
  s.add({ k: "text", x: M.x, y: y + 8, text: "START HERE", font: "helvetica", style: "bold", size: T.small, color: violet });
  y = s.text(M.x, y + 13, W - 70, "SOP starter pack: your routine", { size: 18, bold: true, lh: 1.15 });
  y = s.text(M.x, y + 1, W - 70, `v${sp.version} · Updated ${updated} · ${sp.site}/free-resources/${sp.slug}`, { size: T.small, color: C.muted }) + 14;
  y = s.text(M.x, y, W, sp.plan.intro.replace(" Your progress is saved on this device only.", ""), { size: T.body, color: C.body }) + 10;
  const steps = allSteps(sp.plan);
  sp.plan.stages.forEach((st, si) => {
    y = s.heading(M.x, y, W, { title: st.title });
    for (const p of steps.filter((x) => x.stage === si)) {
      const item = p.refs[0].startsWith("item:") ? sp.items.find((i) => `item:${i.key}` === p.refs[0]) : null;
      const where = item ? `File ${String(sp.items.indexOf(item) + 1).padStart(2, "0")}` : `${sp.site}/free-tools/${p.refs[0].slice(5)}`;
      s.box(M.x, y + 1.5, 9);
      const lines = measure.lines(`${p.n}. ${p.title}. ${p.why} (${where})`, "helvetica", "normal", T.body, W - 18);
      lines.forEach((l, i) => s.add({ k: "text", x: M.x + 16, y: y + 9 + i * 12.4, text: l, font: "helvetica", style: "normal", size: T.body, color: C.ink }));
      y += lines.length * 12.4 + 6;
    }
    y += 6;
  });
  y = box(s, y, sp.plan.doneText);
  y = s.text(M.x, y, W, sp.disclaimer, { size: T.tiny + 0.5, color: C.muted });
  if (y > BOTTOM) throw new Overflow("Start here runs off the page.");
  return one(s, y, "Start here");
}

/* ---- Word versions ---------------------------------------------------------------------- */

const footer = `${sp.site} · ${sp.title} · v${sp.version} · ${footerNote}`;
const h1 = (text: string): Block => ({ k: "p", style: "Heading1", runs: [{ text }] });
const small = (text: string): Block => ({ k: "p", style: "Small", runs: [{ text }] });
const tick = (t: string, n?: number): Block => ({ k: "p", spacingAfter: 60, runs: [{ text: "☐  ", font: "Segoe UI Symbol", size: 12 }, ...(n ? [{ text: `${n}. `, bold: true }] : []), { text: t }] });
const reviewTable: Block = { k: "table", widths: [3288, 3288, 3288], head: sp.reviewFields, rows: [["", "", ""]] };
const wordDoc = (title: string, blocks: Block[]) => makeDocx({ title, header: "Free resource · Save time", footer, accent: VIOLET, blocks: [{ k: "p", style: "Small", runs: [{ text: "STANDARD OPERATING PROCEDURE", bold: true, color: VIOLET }] }, { k: "p", style: "Title", runs: [{ text: title }] }, ...blocks, small(sp.disclaimer)] });

export function sopDocx(item: sp.Item): Uint8Array {
  const sop = item.sop!;
  return wordDoc(item.title, [
    { k: "box", fill: "F0ECF8", lines: [[{ text: sop.purpose, bold: true }]] },
    { k: "table", widths: [3288, 3288, 3288], head: ["When", "Who", "What you need"], rows: [[sop.when, sop.who, sop.need.join(", ")]] },
    h1("Steps"),
    ...sop.steps.map((st, i) => tick(st, i + 1)),
    h1("Before you finish, check"),
    ...sop.checks.map((c) => tick(c)),
    h1("If something goes wrong"),
    { k: "table", widths: [3600, 6264], head: ["If…", "Do this"], rows: sop.problems },
    h1("Notes for your property"),
    { k: "box", fill: "FFFFFF", lines: [[{ text: " " }], [{ text: " " }], [{ text: " " }]] },
    reviewTable,
  ]);
}

export const blankDocx = () =>
  wordDoc("SOP template", [
    { k: "table", widths: [3600, 6264], head: ["Detail", "Your answer"], rows: sp.blankFields.map((f) => [f, ""]) },
    h1("Steps"),
    ...Array.from({ length: 10 }, (_, i) => tick("", i + 1)),
    h1("Before you finish, check"),
    ...Array.from({ length: 3 }, () => tick("")),
    h1("If something goes wrong"),
    { k: "table", widths: [3600, 6264], head: ["If…", "Do this"], rows: Array.from({ length: 3 }, () => ["", ""]) },
    reviewTable,
    small("Write each step as one action, starting with a verb. If a step needs a decision, put it under “If something goes wrong”."),
  ]);

/* ---- Excel tracker ---------------------------------------------------------------------- */

export const nextFormula = (r: number) => `IF(OR(E${r}="",F${r}=""),"",EDATE(E${r},F${r}))`;
export const statusFormula = (r: number) => `IF(G${r}="","",IF(G${r}<TODAY(),"Overdue",IF(G${r}-TODAY()<=30,"Due soon","OK")))`;

export function trackerXlsx(): Uint8Array {
  const sops = sp.items.filter((i) => i.sop);
  const row = (r: number, a: Cell[]): Cell[] => [...a, { f: nextFormula(r), s: S.date }, { f: statusFormula(r) }, null];
  const rows: Cell[][] = [
    [...sp.trackerColumns],
    ...sops.map((i, n) => row(n + 2, [i.title, i.what, "", "", null, sp.reviewMonths])),
    ...Array.from({ length: 40 }, (_, n) => row(sops.length + n + 2, [null, null, null, null, null, sp.reviewMonths])),
  ];
  const how: Cell[][] = [
    [{ v: "SOP tracker", s: S.bold }],
    [{ v: "List every SOP, who owns it, where it's saved and when it's next reviewed.", s: S.wrap }],
    [""],
    [{ v: "1. The five SOPs from this pack are listed. Add your own SOPs underneath.", s: S.wrap }],
    [{ v: "2. Type the date you last reviewed each one in Last reviewed (dd/mm/yyyy).", s: S.wrap }],
    [{ v: `3. Review every (months) is set to ${sp.reviewMonths}, our suggestion. Change it for any SOP.`, s: S.wrap }],
    [{ v: "4. Next review and Status work themselves out: Overdue once the date has passed, Due soon within 30 days.", s: S.wrap }],
    [""],
    [{ v: sp.disclaimer, s: S.wrap }],
  ];
  return makeWorkbook([
    { name: "How to use", rows: how, widths: [110] },
    { name: "SOP tracker", rows, widths: [24, 50, 16, 24, 14, 12, 16, 14, 30], header: true, colStyles: { 4: S.date, 6: S.date }, textTint: [{ col: 7, rows: 60, equals: "Overdue" }] },
  ]);
}

/* ---- README and zip --------------------------------------------------------------------- */

export function readme(updated: string): string {
  return [
    `${sp.title} · v${sp.version} · ${updated}`,
    "From VA for BnB. Free to use for your own properties. Please don't resell.",
    "",
    `The pack page: ${sp.pageUrl}`,
    "",
    "WHAT'S IN THIS FOLDER",
    `${sp.startHereInZip}  Your routine (start here)`,
    ...sp.items.map((i, n) => `${sp.inZip(i, n + 1)}  ${i.title}, v${sp.version}`),
    ...sp.items.map((i) => `editable/${sp.fileName(i, i.editable)}  ${i.title} (${i.editable === "xlsx" ? "Excel" : "Word"}), v${sp.version}`),
    "README.txt  This file",
    "",
    sp.disclaimer,
  ].join("\r\n") + "\r\n";
}

export function packZip(files: { startHere: Uint8Array; pdfs: Uint8Array[]; editables: Uint8Array[] }, updated: string, date = new Date()): Uint8Array {
  return makeZip(
    [
      { name: sp.startHereInZip, data: files.startHere },
      ...sp.items.map((i, n) => ({ name: sp.inZip(i, n + 1), data: files.pdfs[n] })),
      ...sp.items.map((i, n) => ({ name: `editable/${sp.fileName(i, i.editable)}`, data: files.editables[n] })),
      { name: "README.txt", data: new TextEncoder().encode(readme(updated)) },
    ],
    date,
  );
}

export const layouts = (measure: Measure, updated: string) => ({
  startHere: startHereLayout(measure, updated),
  items: sp.items.map((i) => (i.key === "a" ? blankLayout(measure) : i.key === "g" ? trackerLayout(measure) : sopLayout(measure, i))),
});
export const editables = () => sp.items.map((i) => (i.key === "a" ? blankDocx() : i.key === "g" ? trackerXlsx() : sopDocx(i)));
