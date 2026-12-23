/**
 * The Fire safety pack's files: six items (PDF, plus Word or Excel to edit),
 * the one-page "Start here", the README and the "Download all" zip. Every file
 * carries the disclaimer; the risk assessment and log book carry the GOV.UK
 * line; the risk assessment carries the "helps you record" warning.
 */
import QRCode from "qrcode";
import { PAGE, type Doc, type Measure, type RGB } from "@/lib/tools/print-layout";
import { makeDocx, type Block, type Run } from "../print/office";
import { BOTTOM, C, M, Overflow, Sheet, T, W } from "../print/template";
import { makeWorkbook, S, type Cell } from "../print/workbook";
import { makeZip } from "../zip";
import { allSteps, nationNote } from "../packs/plan";
import * as fp from "./fireSafetyPack";

const INK = C.ink;
const CORAL = C.coral;
const ACCENT = "14212B";
const footerNote = "General fire safety templates, not legal advice.";
const qr = (text: string) => {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => !!q.modules.get(r, c)));
};
const pageUrl = `https://www.${fp.site}/free-resources/${fp.slug}`;

function sheet(measure: Measure, title: string) {
  return new Sheet(measure, { title, job: "Stay legal", accent: INK, version: fp.version, site: fp.site, footerNote, bareNote: `${title} from VA for BnB` });
}

/** A titled page start: title, subtitle and optional lines under it. Returns y. */
function head(s: Sheet, y: number, title: string, sub?: string) {
  y = s.text(M.x, y, W, title, { size: T.title, bold: true, lh: 1.15 });
  if (sub) y = s.text(M.x, y + 2, W, sub, { size: T.sub, color: C.body });
  return y + 8;
}
/** A box with an outline (coral) or a tint, holding wrapped text. Returns the y under it. */
function box(s: Sheet, y: number, text: string, o: { outline?: RGB; fill?: RGB; size?: number; bold?: boolean } = {}) {
  const size = o.size ?? T.body;
  const lines = s.measure.lines(text, "helvetica", o.bold ? "bold" : "normal", size, W - 24);
  const h = lines.length * size * 1.32 + 16;
  s.add({ k: "rect", x: M.x, y, w: W, h, fill: o.fill, stroke: o.outline, lineWidth: o.outline ? 1.4 : undefined, r: 6 });
  s.text(M.x + 12, y + 7, W - 24, text, { size, bold: o.bold });
  return y + h + 10;
}
const disclaimerSize = T.small;

/* ---- Item A: fire risk assessment template ------------------------------------------------- */

export function fraLayout(measure: Measure): Doc {
  const s = sheet(measure, fp.items[0].title);
  let y = s.newPage();
  let section = "";
  const ensure = (h: number, continued = true) => {
    if (y + h <= BOTTOM) return;
    y = s.newPage();
    if (!continued) return;
    s.add({ k: "text", x: M.x, y: y + 9, text: `${section} (continued)`, font: "helvetica", style: "bold", size: T.small, color: C.muted });
    y += 18;
  };
  y = head(s, y, "Fire risk assessment", "For holiday lets and other small paying guest accommodation");
  y = s.text(M.x, y, W, fp.govukLine, { size: T.small, color: C.muted }) + 8;
  y = box(s, y, fp.helpsRecord, { outline: CORAL, bold: true });
  /** A section heading, kept on the same page as at least `need` points of what follows. */
  const heading = (t: string, need = 60) => {
    ensure(need, false);
    section = t;
    y = s.heading(M.x, y, W, { title: t });
  };
  const fields = (list: string[], lines = 1) => {
    for (const f of list) {
      const flines = measure.lines(f, "helvetica", "bold", T.small, W);
      ensure(flines.length * 9.6 + 12 + lines * 17 + 6);
      flines.forEach((l, i) => s.add({ k: "text", x: M.x, y: y + 8 + i * 9.6, text: l, font: "helvetica", style: "bold", size: T.small, color: C.muted }));
      let yy = y + 12 + (flines.length - 1) * 9.6;
      for (let i = 0; i < lines; i++) {
        yy += 17;
        s.add({ k: "line", x1: M.x, y1: yy, x2: M.x + W, y2: yy, color: C.line, width: 0.7 });
      }
      y = yy + 6;
    }
  };
  /** Rows with Yes / No / N/A boxes and a notes line; the header repeats on new pages. */
  const ticks = (rows: string[]) => {
    const tw = 285;
    const cols = [tw, 34, 34, 34];
    const head = () => {
      s.add({ k: "rect", x: M.x, y, w: W, h: 16, fill: C.cream, r: 2 });
      ["Check", "Yes", "No", "N/A", "Notes"].forEach((h, i) => {
        const x = M.x + cols.slice(0, i).reduce((a, b) => a + b, 0) + (i === 0 || i === 4 ? 6 : cols[i] / 2);
        s.add({ k: "text", x, y: y + 11, text: h, font: "helvetica", style: "bold", size: T.small, color: INK, align: i === 0 || i === 4 ? "left" : "center" });
      });
      y += 16;
    };
    ensure(40);
    head();
    for (const r of rows) {
      const lines = measure.lines(r, "helvetica", "normal", T.body, tw - 10);
      const h = Math.max(22, lines.length * 12.4 + 9);
      if (y + h > BOTTOM) {
        ensure(BOTTOM);
        head();
      }
      lines.forEach((l, i) => s.add({ k: "text", x: M.x + 6, y: y + 12 + i * 12.4, text: l, font: "helvetica", style: "normal", size: T.body, color: INK }));
      let x = M.x + tw;
      for (let i = 1; i < 4; i++) {
        s.box(x + cols[i] / 2 - 4.75, y + 5);
        x += cols[i];
      }
      s.add({ k: "line", x1: x + 6, y1: y + h - 5, x2: M.x + W - 4, y2: y + h - 5, color: C.line, width: 0.6 });
      y += h;
      s.add({ k: "line", x1: M.x, y1: y, x2: M.x + W, y2: y, color: C.hair, width: 0.5 });
    }
    y += 10;
  };
  const writeTable = (cols: string[], widths: number[], rows: number) => {
    ensure(40 + rows * 22);
    y = s.table(M.x, y, widths, cols, Array.from({ length: rows }, () => cols.map(() => "")), { writeIn: cols.map((_, i) => i), minRow: 22 });
  };

  heading(`Section ${fp.fraSections[0]}`);
  fields(fp.fraPremisesFields);
  heading(`Section ${fp.fraSections[1]}`);
  ticks(fp.fraHazards);
  heading(`Section ${fp.fraSections[2]}`);
  fields(fp.fraPeopleFields, 3);
  heading(`Section ${fp.fraSections[3]}`);
  ticks(fp.fraProtection);
  heading(`Section ${fp.fraSections[4]}`);
  ticks(fp.fraManagement);
  heading(`Section ${fp.fraSections[5]}`, 60 + 8 * 17);
  ensure(40 + 8 * 17);
  y = s.text(M.x, y, W, fp.fraArrangements, { size: T.body, color: C.body }) + 4;
  const top = y;
  for (let i = 0; i < 8; i++) {
    y += 17;
    s.add({ k: "line", x1: M.x + 8, y1: y, x2: M.x + W - 8, y2: y, color: C.line, width: 0.6 });
  }
  s.add({ k: "rect", x: M.x, y: top, w: W, h: y - top + 8, stroke: C.line, lineWidth: 0.7, r: 4 });
  y += 20;
  heading(`Section ${fp.fraSections[6]}`, 60 + 8 * 22);
  writeTable(fp.fraActionColumns, [203, 90, 80, 75, 75], 8);
  heading(`Section ${fp.fraSections[7]}`, 60 + 4 * 22 + 60);
  writeTable(fp.fraReviewColumns, [100, 120, 203, 100], 4);
  ensure(60);
  s.add({ k: "text", x: M.x, y: y + 22, text: "Responsible person", font: "helvetica", style: "bold", size: T.small, color: C.muted });
  s.add({ k: "line", x1: M.x + 90, y1: y + 22, x2: M.x + 330, y2: y + 22, color: C.line, width: 0.7 });
  s.add({ k: "text", x: M.x + 350, y: y + 22, text: "Date", font: "helvetica", style: "bold", size: T.small, color: C.muted });
  s.add({ k: "line", x1: M.x + 375, y1: y + 22, x2: M.x + W, y2: y + 22, color: C.line, width: 0.7 });
  y += 40;
  ensure(40);
  y = s.text(M.x, y, W, fp.disclaimer, { size: disclaimerSize, color: C.muted });
  return s.finish();
}

/* ---- Item B: fire action notice (a sign) ---------------------------------------------------------- */

const placeholder = /\{([^}]+)\}/;

export function noticeLayout(measure: Measure): Doc {
  const s = sheet(measure, fp.items[1].title);
  s.newPage({ bare: true });
  const x = 40;
  const w = PAGE.A4.w - 80;
  // Title band: white on black, readable in black and white.
  s.add({ k: "rect", x, y: 36, w, h: 64, fill: INK, r: 6 });
  s.add({ k: "text", x: x + w / 2, y: 80, text: fp.noticeTitle, font: "helvetica", style: "bold", size: 34, color: C.white, align: "center" });
  // A simple exit icon: a door with an arrow.
  const ix = x + w - 60;
  s.add({ k: "rect", x: ix, y: 46, w: 26, h: 44, stroke: C.white, lineWidth: 2, r: 1 });
  s.add({ k: "line", x1: ix + 30, y1: 68, x2: ix + 46, y2: 68, color: C.white, width: 2.5 });
  s.add({ k: "line", x1: ix + 40, y1: 62, x2: ix + 46, y2: 68, color: C.white, width: 2.5 });
  s.add({ k: "line", x1: ix + 40, y1: 74, x2: ix + 46, y2: 68, color: C.white, width: 2.5 });
  let y = 118;
  const SIZE = 18;
  const LH = SIZE * 1.25;
  const tx = x + 40;
  const tw = w - 40;
  /** Text with a {placeholder}: the words, then a write-in line labelled with the placeholder. */
  const words = (text: string, at: number) => {
    let yy = at;
    let rest = text;
    while (rest) {
      const m = placeholder.exec(rest);
      const before = (m ? rest.slice(0, m.index) : rest).trim();
      if (before) {
        const lines = measure.lines(before, "helvetica", "bold", SIZE, tw);
        lines.forEach((l, i) => s.add({ k: "text", x: tx, y: yy + SIZE + i * LH, text: l, font: "helvetica", style: "bold", size: SIZE, color: INK }));
        yy += lines.length * LH;
      }
      if (!m) break;
      yy += 18;
      s.add({ k: "line", x1: tx, y1: yy, x2: tx + tw, y2: yy, color: INK, width: 0.9 });
      s.add({ k: "text", x: tx, y: yy + 9, text: m[1], font: "helvetica", style: "normal", size: T.small, color: C.muted });
      yy += 14;
      rest = rest.slice(m.index + m[0].length).replace(/^[.\s]+/, "");
    }
    return yy;
  };
  fp.noticeSteps.forEach((st, i) => {
    const text = st.replace("{For flats} ", "Flats: ");
    s.add({ k: "rect", x, y: y + 1, w: 26, h: 26, fill: INK, r: 13 });
    s.add({ k: "text", x: x + 13, y: y + 19.5, text: String(i + 1), font: "helvetica", style: "bold", size: 15, color: C.white, align: "center" });
    y = words(text, y) + 10;
  });
  y += 2;
  const bl = measure.lines(fp.noticeBox, "helvetica", "bold", 17, w - 28);
  const bh = bl.length * 22 + 18;
  s.add({ k: "rect", x, y, w, h: bh, stroke: INK, lineWidth: 2.5, r: 6 });
  bl.forEach((l, i) => s.add({ k: "text", x: x + w / 2, y: y + 26 + i * 22, text: l, font: "helvetica", style: "bold", size: 17, color: INK, align: "center" }));
  y += bh + 10;
  // Flats (optional): the building's fire policy.
  s.add({ k: "rect", x, y, w, h: 54, stroke: C.line, lineWidth: 1, r: 6 });
  s.add({ k: "text", x: x + 12, y: y + 17, text: "Flats (optional): This building's fire policy:", font: "helvetica", style: "bold", size: 12, color: INK });
  s.add({ k: "line", x1: x + 12, y1: y + 38, x2: x + w - 12, y2: y + 38, color: INK, width: 0.8 });
  s.add({ k: "text", x: x + 12, y: y + 48, text: "As set by the building's responsible person", font: "helvetica", style: "normal", size: T.small, color: C.muted });
  y += 66;
  // Footer: host and nearest exit.
  s.add({ k: "text", x, y: y + 12, text: "Your host:", font: "helvetica", style: "bold", size: 12, color: INK });
  s.add({ k: "line", x1: x + 66, y1: y + 13, x2: x + w * 0.58, y2: y + 13, color: INK, width: 0.8 });
  s.add({ k: "text", x: x + w * 0.61, y: y + 12, text: "Nearest exit:", font: "helvetica", style: "bold", size: 12, color: INK });
  s.add({ k: "line", x1: x + w * 0.61 + 80, y1: y + 13, x2: x + w, y2: y + 13, color: INK, width: 0.8 });
  s.add({ k: "text", x, y: y + 23, text: "Host name and contact", font: "helvetica", style: "normal", size: T.tiny, color: C.muted });
  y += 36;
  y = s.text(x, y, w, fp.disclaimer, { size: T.tiny, color: C.muted });
  if (y > PAGE.A4.h - 30) throw new Overflow(`The fire action notice runs off the page (${Math.round(y)}).`);
  const doc = s.finish();
  if (doc.pages.length !== 1) throw new Overflow("The fire action notice must be one page.");
  return doc;
}

/* ---- Item C: fire escape plan ---------------------------------------------------------------------- */

const MM5 = 14.1732;

export function escapeLayout(measure: Measure): Doc {
  const s = sheet(measure, fp.items[2].title);
  let y = s.newPage();
  y = head(s, y, "Fire escape plan");
  y = box(s, y, fp.escapeInstructions, { fill: C.cream });
  // Fields in a row.
  const fw = (W - 20) / 3;
  fp.escapeFields.forEach((f, i) => {
    const fx = M.x + i * (fw + 10);
    s.add({ k: "text", x: fx, y: y + 8, text: f, font: "helvetica", style: "bold", size: T.small, color: C.muted });
    s.add({ k: "line", x1: fx, y1: y + 26, x2: fx + fw, y2: y + 26, color: C.line, width: 0.7 });
  });
  y += 36;
  // Key.
  s.add({ k: "text", x: M.x, y: y + 8, text: "Key", font: "helvetica", style: "bold", size: T.small, color: INK });
  const glyph = (gx: number, gy: number, key: number) => {
    const c = INK;
    if (key === 0) s.add({ k: "rect", x: gx, y: gy, w: 9, h: 9, fill: c, r: 4.5 });
    else if (key === 1) {
      s.add({ k: "rect", x: gx - 2, y: gy - 1, w: 20, h: 11, stroke: c, lineWidth: 0.9, r: 1 });
      s.add({ k: "text", x: gx + 8, y: gy + 7.2, text: "EXIT", font: "helvetica", style: "bold", size: 5.5, color: c, align: "center" });
    } else if (key === 2) {
      s.add({ k: "line", x1: gx, y1: gy + 4.5, x2: gx + 14, y2: gy + 4.5, color: c, width: 1.4 });
      s.add({ k: "line", x1: gx + 10, y1: gy + 1, x2: gx + 14, y2: gy + 4.5, color: c, width: 1.4 });
      s.add({ k: "line", x1: gx + 10, y1: gy + 8, x2: gx + 14, y2: gy + 4.5, color: c, width: 1.4 });
    } else {
      const letter = ["", "", "", "A", "FB", "E", "T"][key];
      s.add({ k: "rect", x: gx, y: gy - 1, w: 12, h: 11, stroke: c, lineWidth: 0.9, r: 5.5 });
      s.add({ k: "text", x: gx + 6, y: gy + 6.8, text: letter, font: "helvetica", style: "bold", size: letter.length > 1 ? 5 : 6.5, color: c, align: "center" });
    }
  };
  let kx = M.x + 26;
  fp.escapeKey.forEach((k, i) => {
    glyph(kx, y + 1, i);
    const lx = kx + (i === 1 ? 22 : 17);
    s.add({ k: "text", x: lx, y: y + 8, text: k, font: "helvetica", style: "normal", size: T.small, color: INK });
    kx = lx + measure.width(k, "helvetica", "normal", T.small) + 12;
  });
  y += 22;
  // Two 5mm grids.
  const cols = Math.floor(W / MM5);
  const gw = cols * MM5;
  const disclaimerH = measure.lines(fp.disclaimer, "helvetica", "normal", T.tiny, W).length * T.tiny * 1.32 + 6;
  const rows = Math.floor((BOTTOM - y - disclaimerH - 2 * 16 - 12) / 2 / MM5);
  for (const floor of fp.escapeFloors) {
    s.add({ k: "text", x: M.x, y: y + 10, text: floor, font: "helvetica", style: "bold", size: T.body, color: INK });
    y += 14;
    for (let c = 0; c <= cols; c++) s.add({ k: "line", x1: M.x + c * MM5, y1: y, x2: M.x + c * MM5, y2: y + rows * MM5, color: C.hair, width: 0.4 });
    for (let r = 0; r <= rows; r++) s.add({ k: "line", x1: M.x, y1: y + r * MM5, x2: M.x + gw, y2: y + r * MM5, color: C.hair, width: 0.4 });
    s.add({ k: "rect", x: M.x, y, w: gw, h: rows * MM5, stroke: C.line, lineWidth: 0.8 });
    y += rows * MM5 + 6;
  }
  y = s.text(M.x, y, W, fp.disclaimer, { size: T.tiny, color: C.muted });
  s.check(y, "The escape plan");
  const doc = s.finish();
  if (doc.pages.length !== 1) throw new Overflow("The escape plan must be one page.");
  return doc;
}

/* ---- Item D: log book (printable) -------------------------------------------------------------------- */

export function logLayout(measure: Measure): Doc {
  const s = sheet(measure, fp.items[3].title);
  let y = s.newPage();
  y = head(s, y, "Fire safety log book", "Record every test, check and service");
  y = s.text(M.x, y, W, fp.govukLine, { size: T.small, color: C.muted }) + 8;
  y = s.heading(M.x, y, W, { title: "Schedule" });
  y = s.table(M.x, y, [205, 168, 75, 75], ["Check", "How often", "Last done", "Next due"], fp.schedule.map(([c, f]) => [c, f, "", ""]), { size: T.small + 0.5, left: true, writeIn: [2, 3], minRow: 24, pad: 8 });
  y = s.text(M.x, y, W, "Write the date in Last done and work out Next due: Monthly and Regularly +1 month, Every 6 months +6 months, Yearly +12 months. The spreadsheet version does this for you, and shows what's overdue.", { size: T.small, color: C.muted });
  s.check(y, "The log book's schedule");
  // Changeover log: 20 rows.
  y = s.newPage();
  y = s.heading(M.x, y, W, { title: "Changeover log", note: "Before every new guest" });
  const cw = [52, 66, 44, 44, 52, 52, 48, 60, 105];
  y = s.table(M.x, y, cw, fp.changeoverColumns.slice(0, 9), Array.from({ length: 20 }, () => cw.map(() => "")), { writeIn: cw.map((_, i) => i), minRow: 27, size: T.small });
  y = s.text(M.x, y - 4, W, "Any N? Fix it before the guest arrives.", { size: T.small, bold: true });
  s.check(y, "The changeover log");
  // Monthly log: 12 months.
  y = s.newPage();
  y = s.heading(M.x, y, W, { title: "Monthly log", note: "One row a month" });
  const mw = [70, 70, 95, 95, 113, 80];
  y = s.table(M.x, y, mw, fp.monthlyColumns, Array.from({ length: 12 }, () => mw.map(() => "")), { writeIn: mw.map((_, i) => i), minRow: 40, size: T.small });
  s.check(y, "The monthly log");
  // Servicing and incidents.
  y = s.newPage();
  y = s.heading(M.x, y, W, { title: "Servicing and repairs" });
  const sw = [60, 130, 110, 65, 90, 68];
  y = s.table(M.x, y, sw, fp.servicingColumns, Array.from({ length: 9 }, () => sw.map(() => "")), { writeIn: sw.map((_, i) => i), minRow: 26, size: T.small });
  y = s.heading(M.x, y + 4, W, { title: "Incidents and false alarms" });
  const iw = [60, 190, 173, 100];
  y = s.table(M.x, y, iw, fp.incidentColumns, Array.from({ length: 7 }, () => iw.map(() => "")), { writeIn: iw.map((_, i) => i), minRow: 26, size: T.small });
  y = s.text(M.x, y, W, fp.disclaimer, { size: disclaimerSize, color: C.muted });
  s.check(y, "The log book's last page");
  return s.finish();
}

/* ---- Item E: furniture label check -------------------------------------------------------------------- */

export function furnitureLayout(measure: Measure): Doc {
  const s = sheet(measure, fp.items[4].title);
  let y = s.newPage();
  y = head(s, y, "Furniture label check");
  y = s.text(M.x, y, W, fp.furnitureIntro, { size: T.body }) + 8;
  const fw = [95, 140, 90, 118, 80];
  y = s.table(M.x, y, fw, fp.furnitureColumns, Array.from({ length: 20 }, () => fw.map(() => "")), { writeIn: fw.map((_, i) => i), minRow: 23, size: T.small });
  y = box(s, y - 2, fp.furnitureNote, { fill: C.cream, size: T.small + 0.5 });
  y = s.text(M.x, y, W, fp.disclaimer, { size: T.tiny, color: C.muted });
  s.check(y, "The furniture label check");
  const doc = s.finish();
  if (doc.pages.length !== 1) throw new Overflow("The furniture label check must be one page.");
  return doc;
}

/* ---- Item F: changeover card (two A6 cards on A4, with cut lines) ---------------------------------------- */

export function cardLayout(measure: Measure): Doc {
  const s = sheet(measure, fp.items[5].title);
  s.newPage({ bare: true });
  const cw = PAGE.A6.h; // A6 landscape: 419.5 × 297.6
  const ch = PAGE.A6.w;
  const x = (PAGE.A4.w - cw) / 2;
  const tops = [36, 36 + ch + 24];
  const dashed = (x1: number, y1: number, x2: number, y2: number) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    for (let d = 0; d < len; d += 8) {
      const a = d / len;
      const b = Math.min(1, (d + 4) / len);
      s.add({ k: "line", x1: x1 + (x2 - x1) * a, y1: y1 + (y2 - y1) * a, x2: x1 + (x2 - x1) * b, y2: y1 + (y2 - y1) * b, color: C.muted, width: 0.5 });
    }
  };
  for (const top of tops) {
    dashed(x, top, x + cw, top);
    dashed(x, top + ch, x + cw, top + ch);
    dashed(x, top, x, top + ch);
    dashed(x + cw, top, x + cw, top + ch);
    const px = x + 18;
    const pw = cw - 36;
    s.add({ k: "rect", x: px, y: top + 16, w: pw, h: 4, fill: INK, r: 2 });
    s.add({ k: "text", x: px, y: top + 42, text: fp.cardTitle, font: "helvetica", style: "bold", size: 15, color: INK });
    let yy = top + 56;
    for (const line of fp.cardLines) {
      const text = line.replace("{Host contact}", "__________________");
      const lines = measure.lines(text, "helvetica", "normal", 9.5, pw - 20);
      s.box(px, yy + 1);
      lines.forEach((l, i) => s.add({ k: "text", x: px + 18, y: yy + 9 + i * 12, text: l, font: "helvetica", style: "normal", size: 9.5, color: INK }));
      yy += lines.length * 12 + 7;
    }
    s.add({ k: "text", x: px, y: top + ch - 32, text: fp.cardFooter, font: "helvetica", style: "bold", size: 9.5, color: INK });
    s.add({ k: "text", x: px, y: top + ch - 18, text: `Fire safety pack · v${fp.version} · ${fp.site}`, font: "helvetica", style: "normal", size: T.tiny, color: C.muted });
    if (yy > top + ch - 40) throw new Overflow("The changeover card's checks don't fit the A6 card.");
  }
  s.add({ k: "text", x, y: tops[1] + ch + 22, text: "Cut along the dashed lines. Each card is A6.", font: "helvetica", style: "normal", size: T.small, color: C.muted });
  s.text(x, tops[1] + ch + 30, cw, fp.disclaimer, { size: T.tiny, color: C.muted });
  return s.finish();
}

/* ---- Start here (one page) ----------------------------------------------------------------------------- */

export function startHereLayout(measure: Measure, updated: string): Doc {
  const s = sheet(measure, fp.title);
  let y = s.newPage();
  s.add({ k: "qr", x: M.x + W - 56, y: y - 4, size: 56, modules: qr(pageUrl), color: INK });
  s.add({ k: "link", x: M.x + W - 58, y: y - 6, w: 60, h: 60, url: pageUrl });
  s.add({ k: "text", x: M.x, y: y + 8, text: "START HERE", font: "helvetica", style: "bold", size: T.small, color: CORAL });
  y = s.text(M.x, y + 13, W - 70, "Fire safety pack: your routine", { size: 18, bold: true, lh: 1.15 });
  y = s.text(M.x, y + 1, W - 70, `v${fp.version} · Updated ${updated} · ${fp.site}/free-resources/${fp.slug}`, { size: T.small, color: C.muted }) + 8;
  y = box(s, y, fp.warning, { outline: CORAL, size: T.small + 0.5, bold: true });
  s.add({ k: "text", x: M.x, y: y + 8, text: fp.fitsTitle, font: "helvetica", style: "bold", size: T.small + 0.5, color: INK });
  y = box(s, y + 12, fp.fits, { fill: C.cream, size: T.small });
  const steps = allSteps(fp.plan);
  fp.plan.stages.forEach((st, si) => {
    s.add({ k: "text", x: M.x, y: y + 9, text: st.title, font: "helvetica", style: "bold", size: T.body, color: INK });
    y += 14;
    for (const p of steps.filter((x) => x.stage === si)) {
      const item = p.refs[0].startsWith("item:") ? fp.items.find((i) => `item:${i.key}` === p.refs[0]) : null;
      const n = item ? fp.items.indexOf(item) + 1 : 0;
      const where = item ? `File ${String(n).padStart(2, "0")}` : `${fp.site}/free-tools/holiday-let-certificate-reminders`;
      s.box(M.x, y + 1.5, 8.5);
      const text = `${p.n}. ${p.title}: ${p.why} (${where})`;
      const lines = measure.lines(text, "helvetica", "normal", T.small + 0.5, W - 16);
      lines.forEach((l, i) => s.add({ k: "text", x: M.x + 14, y: y + 8.5 + i * 10.5, text: l, font: "helvetica", style: "normal", size: T.small + 0.5, color: INK }));
      y += lines.length * 10.5 + 3;
    }
    y += 3;
  });
  y += 2;
  const rows = fp.nations.map((n) => {
    const note = nationNote(n);
    const parts = [...note.cards.map((c) => `${c.status}: ${c.line}`), ...note.brief.map((c) => `${c.status}: ${c.q}`), ...note.extra.map((e) => `${e.text} (${e.source})`), ...note.external.map((e) => `See ${e.label}.`)];
    const anchors = [...note.cards, ...note.brief].map((c) => `#${c.anchor}`).join(" ");
    return [note.label, parts.join(" "), anchors];
  });
  y = s.heading(M.x, y, W, { title: "Your nation", note: `From the UK Rules Hub · Checked ${fp.rulesChecked}` });
  y = s.table(M.x, y, [70, 343, 110], ["Nation", "What's different", "Rules Hub card"], rows, { size: T.tiny + 0.5, left: true, minRow: 13, pad: 4 });
  y = s.text(M.x, y - 6, W, `Rules Hub cards: ${fp.site}/uk-short-let-rules, then the card name.`, { size: T.tiny, color: C.muted }) + 4;
  y = s.text(M.x, y, W, fp.disclaimer, { size: T.tiny, color: C.muted });
  s.check(y, "Start here");
  const doc = s.finish();
  if (doc.pages.length !== 1) throw new Overflow("Start here must be one page.");
  return doc;
}

/* ---- Word versions ------------------------------------------------------------------------------------- */

const footer = `${fp.site} · ${footerNote}`;
const small = (text: string): Block => ({ k: "p", style: "Small", runs: [{ text }] });
const h1 = (text: string): Block => ({ k: "p", style: "Heading1", runs: [{ text }] });
const blankRows = (n: number, cols: number) => Array.from({ length: n }, () => Array.from({ length: cols }, () => ""));
const tickRows = (list: string[]) => list.map((r) => [r, "☐", "☐", "☐", ""]);
const shadeRuns = (text: string): Run[] => text.split(/(\{[^}]+\})/).filter(Boolean).map((p) => (p.startsWith("{") ? { text: `[${p.slice(1, -1)}]`, shade: "FDECEC", bold: true } : { text: p }));

export function fraDocx(): Uint8Array {
  const blocks: Block[] = [
    { k: "p", style: "Title", runs: [{ text: "Fire risk assessment" }] },
    { k: "p", style: "Subtitle", runs: [{ text: "For holiday lets and other small paying guest accommodation" }] },
    small(fp.govukLine),
    { k: "box", fill: "FDECEC", lines: [[{ text: fp.helpsRecord, bold: true }]] },
    h1(`Section ${fp.fraSections[0]}`),
    { k: "table", widths: [4200, 5664], head: ["Detail", "Your answer"], rows: fp.fraPremisesFields.map((f) => [f, ""]) },
    h1(`Section ${fp.fraSections[1]}`),
    { k: "table", widths: [4800, 700, 700, 700, 2964], head: ["Check", "Yes", "No", "N/A", "Notes"], rows: tickRows(fp.fraHazards) },
    h1(`Section ${fp.fraSections[2]}`),
    { k: "table", widths: [4200, 5664], head: ["Question", "Your answer"], rows: fp.fraPeopleFields.map((f) => [f, ""]) },
    h1(`Section ${fp.fraSections[3]}`),
    { k: "table", widths: [4800, 700, 700, 700, 2964], head: ["Check", "Yes", "No", "N/A", "Notes"], rows: tickRows(fp.fraProtection) },
    h1(`Section ${fp.fraSections[4]}`),
    { k: "table", widths: [4800, 700, 700, 700, 2964], head: ["Check", "Yes", "No", "N/A", "Notes"], rows: tickRows(fp.fraManagement) },
    h1(`Section ${fp.fraSections[5]}`),
    { k: "p", runs: [{ text: fp.fraArrangements }] },
    { k: "box", fill: "F5F5F7", lines: [[{ text: " " }], [{ text: " " }], [{ text: " " }], [{ text: " " }], [{ text: " " }], [{ text: " " }]] },
    h1(`Section ${fp.fraSections[6]}`),
    { k: "table", widths: [3400, 1700, 1500, 1500, 1764], head: fp.fraActionColumns, rows: blankRows(8, 5) },
    h1(`Section ${fp.fraSections[7]}`),
    { k: "table", widths: [2000, 2000, 3864, 2000], head: fp.fraReviewColumns, rows: blankRows(4, 4) },
    { k: "p", runs: [{ text: "Responsible person: ", bold: true }, { text: "______________________________    " }, { text: "Date: ", bold: true }, { text: "______________" }] },
    small(fp.disclaimer),
  ];
  return makeDocx({ title: "Fire risk assessment template", header: "Free resource · Stay legal", footer, blocks, accent: ACCENT });
}

export function noticeDocx(): Uint8Array {
  const blocks: Block[] = [
    { k: "p", style: "Title", runs: [{ text: fp.noticeTitle, size: 36 }] },
    ...fp.noticeSteps.map((st, i): Block => ({ k: "p", runs: [{ text: `${i + 1}. `, bold: true, size: 18 }, ...shadeRuns(st).map((r) => ({ ...r, size: 18, bold: true }))], spacingAfter: 160 })),
    { k: "box", fill: "FFFFFF", lines: [[{ text: fp.noticeBox, bold: true, size: 16 }]] },
    { k: "box", fill: "F5F5F7", lines: [shadeRuns(`Flats (optional): ${fp.noticeFlatsBox}`).map((r) => ({ ...r, size: 12 }))] },
    { k: "p", runs: shadeRuns(fp.noticeFooter).map((r) => ({ ...r, size: 12 })) },
    small("Replace each highlighted [placeholder], then delete any line that doesn't apply (the flats lines are for flats only). Print in large, high-contrast type."),
    small(fp.disclaimer),
  ];
  return makeDocx({ title: "Fire action notice", header: null, footer: fp.site, blocks, accent: ACCENT });
}

export function escapeDocx(): Uint8Array {
  const blocks: Block[] = [
    { k: "p", style: "Title", runs: [{ text: "Fire escape plan" }] },
    { k: "box", fill: "F5F5F7", lines: [[{ text: fp.escapeInstructions }]] },
    { k: "table", widths: [3288, 3288, 3288], head: fp.escapeFields, rows: [["", "", ""]] },
    { k: "p", runs: [{ text: "Key: ", bold: true }, { text: fp.escapeKey.join(" · ") }] },
    small("For a ready-made 5mm grid, print the PDF version. Or draw or paste a floor plan in each box below."),
    ...fp.escapeFloors.flatMap((f): Block[] => [{ k: "p", style: "Heading2", runs: [{ text: f }] }, { k: "box", fill: "FFFFFF", lines: Array.from({ length: 14 }, () => [{ text: " " }]) }]),
    small(fp.disclaimer),
  ];
  return makeDocx({ title: "Fire escape plan template", header: "Free resource · Stay legal", footer, blocks, accent: ACCENT });
}

export function furnitureDocx(): Uint8Array {
  const blocks: Block[] = [
    { k: "p", style: "Title", runs: [{ text: "Furniture label check" }] },
    { k: "p", runs: [{ text: fp.furnitureIntro }] },
    { k: "table", widths: [1800, 2600, 1700, 2164, 1600], head: fp.furnitureColumns, rows: blankRows(20, 5) },
    { k: "box", fill: "F5F5F7", lines: [[{ text: fp.furnitureNote }]] },
    small(fp.disclaimer),
  ];
  return makeDocx({ title: "Furniture label check", header: "Free resource · Stay legal", footer, blocks, accent: ACCENT });
}

export function cardDocx(): Uint8Array {
  const card: Block[] = [
    { k: "p", style: "Heading1", runs: [{ text: fp.cardTitle }] },
    ...fp.cardLines.map((l): Block => ({ k: "p", runs: [{ text: "☐ ", font: "Segoe UI Symbol" }, ...shadeRuns(l)] })),
    { k: "p", runs: [{ text: fp.cardFooter, bold: true }] },
  ];
  return makeDocx({ title: "Changeover fire checks card", header: "Free resource · Stay legal", footer, blocks: [...card, small(fp.disclaimer)], accent: ACCENT, page: "A5" });
}

/* ---- Log book spreadsheet ------------------------------------------------------------------------------- */

export const SCHEDULE_FIRST = 2;
export const nextDueFormula = (r: number) => `IF(OR(D${r}="",G${r}=""),"",EDATE(D${r},G${r}))`;
export const statusFormula = (r: number) => `IF(E${r}="","",IF(E${r}<TODAY(),"Overdue",IF(E${r}-TODAY()<=14,"Due soon","")))`;
export const problemFormula = (r: number) => `IF(OR(C${r}="N",D${r}="N",E${r}="N",F${r}="N",G${r}="N"),"Fix before arrival","")`;
export const monthFormula = (r: number) => `IF(A${r - 1}="","",EDATE(A${r - 1},1))`;
const LOG_ROWS = 200;

export function logWorkbook(): Uint8Array {
  const schedRows: Cell[][] = [
    ["Check", "How often", "Who", "Last done", "Next due", "Status", "Months to next (don't edit)"],
    ...fp.schedule.map(([c, f, m], i): Cell[] => [c, f, "", "", { f: nextDueFormula(i + SCHEDULE_FIRST), s: S.date }, { f: statusFormula(i + SCHEDULE_FIRST) }, m === null ? "" : m]),
  ];
  const last = schedRows.length;
  const changeRows: Cell[][] = [fp.changeoverColumns, ...Array.from({ length: LOG_ROWS }, (_, k): Cell[] => ["", "", "", "", "", "", "", "", "", { f: problemFormula(k + 2) }])];
  const monthRows: Cell[][] = [["Month (type the first month)", ...fp.monthlyColumns.slice(1)], [], ...Array.from({ length: 23 }, (_, k): Cell[] => [{ f: monthFormula(k + 3), s: S.date }])];
  const howRows: Cell[][] = [[{ v: "How to use the fire safety log book", s: S.bold }], ...fp.logHowTo.map((t, i): Cell[] => [{ v: `${i + 1}. ${t}`, s: S.wrap }]), [""], [{ v: "How often (from the GOV.UK guide)", s: S.bold }], ...fp.schedule.map(([c, f]): Cell[] => [{ v: `${c}: ${f}`, s: S.wrap }]), [""], [{ v: fp.govukLine, s: S.wrap }], [{ v: fp.disclaimer, s: S.wrap }]];
  const yn = ["Y", "N"];
  return makeWorkbook([
    { name: "How to use", rows: howRows, widths: [110] },
    { name: "Schedule", rows: schedRows, widths: [56, 48, 16, 14, 14, 12, 14], header: true, colStyles: { 3: S.date, 4: S.date }, textTint: [{ col: 5, rows: last, equals: "Overdue" }] },
    { name: "Changeover log", rows: changeRows, widths: [13, 22, 12, 12, 14, 14, 14, 14, 30, 18], header: true, colStyles: { 0: S.date }, lists: [2, 3, 4, 5, 6].map((col) => ({ col, values: yn, rows: LOG_ROWS + 1 })), textTint: [{ col: 9, rows: LOG_ROWS + 1, equals: "Fix before arrival" }] },
    { name: "Monthly log", rows: monthRows, widths: [24, 14, 22, 22, 36, 16], header: true, colStyles: { 0: S.date }, lists: [1, 2, 3].map((col) => ({ col, values: yn, rows: 25 })) },
    { name: "Servicing and repairs", rows: [fp.servicingColumns], widths: [13, 34, 26, 13, 16, 11], header: true, colStyles: { 0: S.date, 3: S.date, 5: S.money }, lists: [{ col: 4, values: yn }] },
    { name: "Incidents and false alarms", rows: [fp.incidentColumns], widths: [13, 46, 46, 18], header: true, colStyles: { 0: S.date }, lists: [{ col: 3, values: yn }] },
  ]);
}

/* ---- README and zip -------------------------------------------------------------------------------------- */

export function readme(updated: string): string {
  return [
    `${fp.title} · v${fp.version} · ${updated}`,
    "From VA for BnB. Free to use for your own properties. Please don't resell.",
    "",
    `The pack page: ${pageUrl}`,
    "",
    "WHAT'S IN THIS FOLDER",
    `${fp.startHereInZip}  Your routine, who the guidance fits, and your nation's notes (start here)`,
    ...fp.items.map((i, n) => `${fp.inZip(i, n + 1)}  ${i.title}, v${fp.version}`),
    ...fp.items.map((i) => `editable/${fp.fileName(i, i.editable)}  ${i.title} (${i.editable === "xlsx" ? "Excel" : "Word"}), v${fp.version}`),
    "README.txt  This file",
    "",
    fp.disclaimer,
  ].join("\r\n") + "\r\n";
}

export function packZip(files: { startHere: Uint8Array; pdfs: Uint8Array[]; editables: Uint8Array[] }, updated: string, date = new Date()): Uint8Array {
  return makeZip(
    [
      { name: fp.startHereInZip, data: files.startHere },
      ...fp.items.map((i, n) => ({ name: fp.inZip(i, n + 1), data: files.pdfs[n] })),
      ...fp.items.map((i, n) => ({ name: `editable/${fp.fileName(i, i.editable)}`, data: files.editables[n] })),
      { name: "README.txt", data: new TextEncoder().encode(readme(updated)) },
    ],
    date,
  );
}

/** All seven layouts, in pack order (start here first). */
export const layouts = (measure: Measure, updated: string) => ({ startHere: startHereLayout(measure, updated), items: [fraLayout(measure), noticeLayout(measure), escapeLayout(measure), logLayout(measure), furnitureLayout(measure), cardLayout(measure)] });
export const editables = () => [fraDocx(), noticeDocx(), escapeDocx(), logWorkbook(), furnitureDocx(), cardDocx()];
