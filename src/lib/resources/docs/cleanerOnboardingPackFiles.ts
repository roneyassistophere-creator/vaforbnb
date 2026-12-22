/**
 * The Cleaner onboarding pack's files: six items (PDF, plus Word or Excel to
 * edit), the one-page "Start here", the README and the "Download all" zip.
 * Every PDF is one A4 page.
 */
import QRCode from "qrcode";
import type { Doc, Measure, RGB } from "@/lib/tools/print-layout";
import { makeDocx, type Block, type Run } from "../print/office";
import { BOTTOM, C, M, Overflow, Sheet, T, W } from "../print/template";
import { makeWorkbook, S, type Cell } from "../print/workbook";
import { makeZip } from "../zip";
import { allSteps } from "../packs/plan";
import * as cp from "./cleanerOnboardingPack";

const violet: RGB = [91, 63, 160];
const tint: RGB = [240, 236, 248];
const VIOLET = "5B3FA0";
const footerNote = "Free to use for your own properties. Please don't resell.";
const qr = (text: string) => {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => !!q.modules.get(r, c)));
};

const sheet = (measure: Measure, title: string) => new Sheet(measure, { title, job: "Save time", accent: violet, version: cp.version, site: cp.site, footerNote });

function head(s: Sheet, y: number, title: string, sub?: string) {
  y = s.text(M.x, y, W, title, { size: 20, bold: true, lh: 1.15 });
  if (sub) y = s.text(M.x, y + 2, W, sub, { size: T.body + 0.5, color: C.body });
  return y + 10;
}
function box(s: Sheet, y: number, text: string, o: { outline?: RGB; fill?: RGB; size?: number; bold?: boolean } = {}) {
  const size = o.size ?? T.body;
  const lines = s.measure.lines(text, "helvetica", o.bold ? "bold" : "normal", size, W - 24);
  const h = lines.length * size * 1.32 + 14;
  s.add({ k: "rect", x: M.x, y, w: W, h, fill: o.fill, stroke: o.outline, lineWidth: o.outline ? 1.2 : undefined, r: 6 });
  s.text(M.x + 12, y + 6, W - 24, text, { size, bold: o.bold });
  return y + h + 10;
}
function one(s: Sheet, y: number, where: string): Doc {
  s.check(y, where);
  const doc = s.finish();
  if (doc.pages.length !== 1) throw new Overflow(`${where} must be one page.`);
  return doc;
}
const tasks = (s: Sheet, x: number, y: number, w: number, list: string[], size = T.body) => {
  let yy = y;
  for (const t of list) {
    const lines = s.measure.lines(t, "helvetica", "normal", size, w - 18);
    s.box(x, yy + 1.5, 9);
    lines.forEach((l, i) => s.add({ k: "text", x: x + 16, y: yy + 9 + i * size * 1.3, text: l, font: "helvetica", style: "normal", size, color: C.ink }));
    yy += lines.length * size * 1.3 + 5;
  }
  return yy;
};

/* ---- A: property brief -------------------------------------------------------------------- */

export function briefLayout(measure: Measure): Doc {
  const s = sheet(measure, cp.items[0].title);
  let y = head(s, s.newPage(), cp.items[0].title, "Fill it in once, give your cleaner a copy, and update it when anything changes.");
  y = box(s, y, cp.briefNote, { outline: C.coral, size: T.small + 1, bold: true });
  const col = (W - 18) / 2;
  let yl = y;
  let yr = y;
  cp.briefSections.forEach((sec) => {
    const left = yl <= yr;
    const x = left ? M.x : M.x + col + 18;
    let yy = s.heading(x, left ? yl : yr, col, { title: sec.title }) - 4;
    for (const f of sec.fields) yy = s.field(x, yy, col, f, 1, 17) - 4;
    yy += 8;
    if (left) yl = yy;
    else yr = yy;
  });
  return one(s, Math.max(yl, yr), "Property brief");
}

/* ---- B: agreement checklist ------------------------------------------------------------- */

export function agreementLayout(measure: Measure): Doc {
  const s = sheet(measure, cp.items[1].title);
  let y = head(s, s.newPage(), cp.items[1].title, "Agree these before the first clean, and keep a written copy (an email or message is fine).");
  y = s.table(M.x, y, [92, 250, 44, W - 386], cp.agreementColumns, cp.agreement.map((a) => [a.topic, a.agree, "", ""]), { size: T.small + 1, left: true, ticks: [2], writeIn: [3], minRow: 24, pad: 8 });
  y = s.text(M.x, y, W, `Employment status: ${cp.sources.employment.title}, gov.uk/guidance/check-employment-status-for-tax`, { size: T.small, color: C.body }) + 4;
  y = s.text(M.x, y, W, cp.disclaimer, { size: T.tiny + 0.5, color: C.muted });
  return one(s, y, "Agreement checklist");
}

/* ---- C: first clean sign-off ------------------------------------------------------------ */

export function signOffLayout(measure: Measure): Doc {
  const s = sheet(measure, cp.items[2].title);
  let y = head(s, s.newPage(), cp.items[2].title, "Do the first clean together. Tick Shown as you go through each part, and Confident once your cleaner could do it alone.");
  const headRow = ["What to cover", ...cp.signOffColumns];
  let yy = y;
  for (const a of cp.signOff) {
    yy = s.heading(M.x, yy, W, { title: a.area }) - 4;
    yy = s.table(M.x, yy, [W - 120, 60, 60], headRow, a.items.map((it) => [it, "", ""]), { size: T.small + 1, ticks: [1, 2], minRow: 17, pad: 5 }) - 2;
  }
  y = yy + 4;
  const fw = (W - 2 * 14) / 3;
  cp.signOffFields.slice(0, 3).forEach((f, i) => s.field(M.x + i * (fw + 14), y, fw, f, 1, 14));
  y += 34;
  cp.signOffFields.slice(3).forEach((f, i) => s.field(M.x + i * (fw + 14), y, fw, f, 1, 14));
  y += 34;
  return one(s, y, "First clean sign-off");
}

/* ---- D: photo guide --------------------------------------------------------------------- */

export function photoLayout(measure: Measure): Doc {
  const s = sheet(measure, cp.items[3].title);
  let y = head(s, s.newPage(), cp.items[3].title, "Take the same photos at every turnover. They show the property was ready, and they're your evidence if anything is damaged.");
  const col = (W - 18) / 2;
  s.heading(M.x, y, col, { title: "Before you start" });
  s.heading(M.x + col + 18, y, col, { title: "When you finish" });
  const yl = tasks(s, M.x, y + 21, col, cp.photoBefore);
  const yr = tasks(s, M.x + col + 18, y + 21, col, cp.photoAfter);
  y = Math.max(yl, yr) + 10;
  y = s.heading(M.x, y, W, { title: "How to take them" });
  cp.photoTips.forEach((t, i) => {
    s.add({ k: "text", x: M.x, y: y + T.body + 0.5, text: `${i + 1}.`, font: "helvetica", style: "bold", size: T.body, color: C.ink });
    y = s.text(M.x + 14, y, W - 14, t, { size: T.body }) + 4;
  });
  y += 8;
  y = s.heading(M.x, y, W, { title: "The after shots, room by room" });
  y = s.table(M.x, y, [140, W - 140], ["Room", "What the photo should show"], cp.photoRooms, { size: T.body - 0.5, left: true, minRow: 17, pad: 6 });
  y = box(s, y, cp.photoShare, { fill: tint, size: T.body + 1, bold: true });
  y = s.heading(M.x, y, W, { title: "Photo log" });
  y = s.table(M.x, y, [70, 130, 70, 70, W - 340], cp.photoLogColumns, Array.from({ length: 6 }, () => cp.photoLogColumns.map(() => "")), { size: T.small, minRow: 21, ticks: [2, 3] });
  return one(s, y, "Photo guide");
}

/* ---- E: what to report card ------------------------------------------------------------- */

export function reportLayout(measure: Measure): Doc {
  const s = sheet(measure, cp.items[4].title);
  let y = head(s, s.newPage(), "What to report");
  y = box(s, y, cp.emergency, { outline: C.coral, size: 13, bold: true });
  const big = 12.5;
  y = s.heading(M.x, y, W, { title: "Tell the host straight away" });
  y = tasks(s, M.x, y, W, cp.reportNow, big) + 8;
  y = s.heading(M.x, y, W, { title: "Report at the end of the clean" });
  y = tasks(s, M.x, y, W, cp.reportEnd, big) + 8;
  y = s.heading(M.x, y, W, { title: "How to report" });
  y = box(s, y, cp.reportHow.replace("{Cleaner Name}", "there").replace("{Property Name}", "the property"), { fill: C.cream, size: T.body + 1 });
  y = s.field(M.x, y, W, "Host contact", 1, 16);
  return one(s, y, "What to report card");
}

/* ---- F: turnover log -------------------------------------------------------------------- */

export function logLayout(measure: Measure): Doc {
  const s = sheet(measure, cp.items[5].title);
  let y = head(s, s.newPage(), cp.items[5].title, "One row per turnover. The Excel version works out the hours.");
  const widths = [50, 78, 70, 40, 40, 50, 105, 40, W - 473];
  const top = y;
  y = s.table(M.x, y, widths, cp.printedLogColumns, Array.from({ length: 24 }, () => cp.printedLogColumns.map(() => "")), { size: T.small, minRow: 26, left: true });
  let cx = M.x;
  for (const w of widths.slice(0, -1)) {
    cx += w;
    s.add({ k: "line", x1: cx, y1: top + 4, x2: cx, y2: y - 10, color: C.hair, width: 0.5 });
  }
  return one(s, y, "Turnover log");
}

/* ---- Start here ------------------------------------------------------------------------- */

export function startHereLayout(measure: Measure, updated: string): Doc {
  const s = sheet(measure, cp.title);
  let y = s.newPage();
  s.add({ k: "qr", x: M.x + W - 56, y: y - 4, size: 56, modules: qr(cp.pageUrl), color: C.ink });
  s.add({ k: "link", x: M.x + W - 58, y: y - 6, w: 60, h: 60, url: cp.pageUrl });
  s.add({ k: "text", x: M.x, y: y + 8, text: "START HERE", font: "helvetica", style: "bold", size: T.small, color: violet });
  y = s.text(M.x, y + 13, W - 70, "Cleaner onboarding pack: your routine", { size: 18, bold: true, lh: 1.15 });
  y = s.text(M.x, y + 1, W - 70, `v${cp.version} · Updated ${updated} · ${cp.site}/free-resources/${cp.slug}`, { size: T.small, color: C.muted }) + 14;
  y = s.text(M.x, y, W, cp.plan.intro.replace(" Your progress is saved on this device only.", ""), { size: T.body, color: C.body }) + 10;
  const steps = allSteps(cp.plan);
  cp.plan.stages.forEach((st, si) => {
    y = s.heading(M.x, y, W, { title: st.title });
    for (const p of steps.filter((x) => x.stage === si)) {
      const item = p.refs[0].startsWith("item:") ? cp.items.find((i) => `item:${i.key}` === p.refs[0]) : null;
      const where = item ? `File ${String(cp.items.indexOf(item) + 1).padStart(2, "0")}` : `${cp.site}/free-tools/${p.refs[0].slice(5)}`;
      s.box(M.x, y + 1.5, 9);
      const text = `${p.n}. ${p.title}. ${p.why} (${where})`;
      const lines = measure.lines(text, "helvetica", "normal", T.body, W - 18);
      lines.forEach((l, i) => s.add({ k: "text", x: M.x + 16, y: y + 9 + i * 12.4, text: l, font: "helvetica", style: "normal", size: T.body, color: C.ink }));
      y += lines.length * 12.4 + 6;
    }
    y += 6;
  });
  y = box(s, y, cp.plan.doneText, { fill: tint, size: T.body });
  y = s.text(M.x, y, W, cp.disclaimer, { size: T.tiny + 0.5, color: C.muted });
  if (y > BOTTOM) throw new Overflow("Start here runs off the page.");
  return one(s, y, "Start here");
}

/* ---- Word versions ---------------------------------------------------------------------- */

const footer = `${cp.site} · ${cp.title} · v${cp.version} · ${footerNote}`;
const h1 = (text: string): Block => ({ k: "p", style: "Heading1", runs: [{ text }] });
const small = (text: string): Block => ({ k: "p", style: "Small", runs: [{ text }] });
const tickList = (items: string[]): Block[] => items.map((t) => ({ k: "p", spacingAfter: 40, runs: [{ text: "☐  ", font: "Segoe UI Symbol", size: 12 }, { text: t }] }));
const doc = (title: string, sub: string, blocks: Block[]) => makeDocx({ title, header: "Free resource · Save time", footer, accent: VIOLET, blocks: [{ k: "p", style: "Title", runs: [{ text: title }] }, { k: "p", style: "Subtitle", runs: [{ text: sub }] }, ...blocks, small(cp.disclaimer)] });

export const briefDocx = () =>
  doc(cp.items[0].title, "Fill it in once, give your cleaner a copy, and update it when anything changes.", [
    { k: "p", runs: [{ text: cp.briefNote, bold: true, color: "B8383A" }] },
    ...cp.briefSections.flatMap((sec): Block[] => [h1(sec.title), { k: "table", widths: [4200, 5664], head: ["Detail", "Your answer"], rows: sec.fields.map((f) => [f, ""]) }]),
  ]);

export const agreementDocx = () =>
  doc(cp.items[1].title, "Agree these before the first clean, and keep a written copy (an email or message is fine).", [
    { k: "table", widths: [1700, 4600, 900, 2664], head: cp.agreementColumns, rows: cp.agreement.map((a) => [a.topic, a.agree, "☐", ""]) },
    small(`Employment status: ${cp.sources.employment.title}, ${cp.sources.employment.url}`),
  ]);

export const signOffDocx = () =>
  doc(cp.items[2].title, "Do the first clean together. Tick Shown as you go through each part, and Confident once your cleaner could do it alone.", [
    ...cp.signOff.flatMap((a): Block[] => [h1(a.area), { k: "table", widths: [6864, 1500, 1500], head: ["What to cover", ...cp.signOffColumns], rows: a.items.map((it) => [it, "☐", "☐"]) }]),
    { k: "table", widths: [3600, 6264], head: ["Detail", "Write here"], rows: cp.signOffFields.map((f) => [f, ""]) },
  ]);

export const photoDocx = () =>
  doc(cp.items[3].title, "Take the same photos at every turnover. They show the property was ready, and they're your evidence if anything is damaged.", [
    h1("Before you start"),
    ...tickList(cp.photoBefore),
    h1("When you finish"),
    ...tickList(cp.photoAfter),
    h1("How to take them"),
    ...cp.photoTips.map((t, i): Block => ({ k: "p", runs: [{ text: `${i + 1}. `, bold: true }, { text: t }] })),
    h1("The after shots, room by room"),
    { k: "table", widths: [2800, 7064], head: ["Room", "What the photo should show"], rows: cp.photoRooms },
    h1("Photo log"),
    { k: "table", widths: [1500, 2800, 1300, 1300, 2964], head: cp.photoLogColumns, rows: Array.from({ length: 10 }, () => ["", "", "☐", "☐", ""]) },
    { k: "p", runs: [{ text: cp.photoShare, bold: true }] },
  ]);

const msgRuns = (text: string): Run[][] => text.split("\n").map((l) => [{ text: l }]);
export const reportDocx = () =>
  doc("What to report", cp.emergency, [
    h1("Tell the host straight away"),
    ...tickList(cp.reportNow),
    h1("Report at the end of the clean"),
    ...tickList(cp.reportEnd),
    h1("How to report"),
    { k: "box", fill: "F7F3EC", lines: msgRuns(cp.reportHow) },
    { k: "p", runs: [{ text: "Host contact: ______________________________", bold: true }] },
  ]);

/* ---- Excel log -------------------------------------------------------------------------- */

/** MOD so a clean that runs past midnight (22:00 to 01:00) gives 3, not -21. */
export const hoursFormula = (r: number) => `IF(OR(E${r}="",F${r}=""),"",ROUND(MOD(F${r}-E${r},1)*24,2))`;
export function logWorkbook(): Uint8Array {
  const date = (v: number): Cell => ({ v, s: S.date });
  const example: Cell[] = [date(46354), "EXAMPLE – delete", "HM123456", "Alex", { v: 0.4583333333, s: S.time }, { v: 0.5833333333, s: S.time }, { f: hoursFormula(2), s: S.hours }, "Y", "Y", "Wine stain on sofa cushion (photos sent)", "Toilet roll, dishwasher tablets", { v: 45, s: S.money }, date(46356)];
  const rows: Cell[][] = [[...cp.logColumns], example, ...Array.from({ length: 300 }, (_, i) => [...Array(6).fill(null), { f: hoursFormula(i + 3), s: S.hours }] as Cell[])];
  const how: Cell[][] = [
    [{ v: "Turnover and pay log", s: S.bold }],
    [{ v: "One row per turnover, so nothing is missed or paid twice.", s: S.wrap }],
    [""],
    [{ v: "1. Delete the example row first.", s: S.wrap }],
    [{ v: "2. Type Start and Finish as times, for example 11:00 and 14:00. Hours works itself out, even for a clean that runs past midnight.", s: S.wrap }],
    [{ v: "3. Before photos? and After photos?: choose Y or N.", s: S.wrap }],
    [{ v: "4. Type the date you paid in Paid (date). Filter Paid (date) for blanks to see what's still to pay.", s: S.wrap }],
    [""],
    [{ v: cp.disclaimer, s: S.wrap }],
  ];
  return makeWorkbook([
    { name: "How to use", rows: how, widths: [110] },
    { name: "Turnover log", rows, widths: [13, 18, 16, 14, 9, 9, 12, 11, 11, 34, 26, 11, 13], header: true, colStyles: { 0: S.date, 4: S.time, 5: S.time, 6: S.hours, 11: S.money, 12: S.date }, lists: [{ col: 7, values: ["Y", "N"], rows: 302 }, { col: 8, values: ["Y", "N"], rows: 302 }] },
  ]);
}

/* ---- README and zip --------------------------------------------------------------------- */

export function readme(updated: string): string {
  return [
    `${cp.title} · v${cp.version} · ${updated}`,
    "From VA for BnB. Free to use for your own properties. Please don't resell.",
    "",
    `The pack page: ${cp.pageUrl}`,
    "",
    "WHAT'S IN THIS FOLDER",
    `${cp.startHereInZip}  Your routine (start here)`,
    ...cp.items.map((i, n) => `${cp.inZip(i, n + 1)}  ${i.title}, v${cp.version}`),
    ...cp.items.map((i) => `editable/${cp.fileName(i, i.editable)}  ${i.title} (${i.editable === "xlsx" ? "Excel" : "Word"}), v${cp.version}`),
    "README.txt  This file",
    "",
    cp.disclaimer,
  ].join("\r\n") + "\r\n";
}

export function packZip(files: { startHere: Uint8Array; pdfs: Uint8Array[]; editables: Uint8Array[] }, updated: string, date = new Date()): Uint8Array {
  return makeZip(
    [
      { name: cp.startHereInZip, data: files.startHere },
      ...cp.items.map((i, n) => ({ name: cp.inZip(i, n + 1), data: files.pdfs[n] })),
      ...cp.items.map((i, n) => ({ name: `editable/${cp.fileName(i, i.editable)}`, data: files.editables[n] })),
      { name: "README.txt", data: new TextEncoder().encode(readme(updated)) },
    ],
    date,
  );
}

export const layouts = (measure: Measure, updated: string) => ({ startHere: startHereLayout(measure, updated), items: [briefLayout(measure), agreementLayout(measure), signOffLayout(measure), photoLayout(measure), reportLayout(measure), logLayout(measure)] });
export const editables = () => [briefDocx(), agreementDocx(), signOffDocx(), photoDocx(), reportDocx(), logWorkbook()];
