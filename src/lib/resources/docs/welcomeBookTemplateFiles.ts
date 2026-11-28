/**
 * Welcome book template: the 6-page PDF guide (with the printable quick facts
 * and Wi-Fi cards), the editable A5 booklet and A4 version (Word), the plain
 * text file and the open-booklet preview. Every guest line comes from
 * welcomeBookTemplate.ts; the emergency numbers come from the stored figure.
 */
import QRCode from "qrcode";
import { PAGE, type Doc, type Item, type Measure, type RGB } from "@/lib/tools/print-layout";
import type { Emergency, Nation } from "@/lib/tools/welcome-guide/content";
import { nationOrder, nationRows, numbersChecked, safetyText } from "../emergency";
import { makeDocx, type Block, type Run } from "../print/office";
import { drawRich, lineHeight, richHeight, richLines, type RichLine } from "../print/richText";
import { BOTTOM, C, M, Sheet, T, W } from "../print/template";
import { splitPlaceholders } from "../templates";
import * as wb from "./welcomeBookTemplate";

const violet: RGB = [91, 63, 160];
const TINT: RGB = [228, 222, 244];
const TIP: RGB = [238, 242, 246];
const MSG = 9;
const MLH = 11.8;

const qrModules = (text: string) => {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => !!q.modules.get(r, c)));
};

/** Placeholders become write-in lines on the printed cards. */
export const writeIn = (text: string, blank = "________________") =>
  splitPlaceholders(text)
    .map((p) => (p.placeholder ? blank : p.text))
    .join("");

/** A dashed line (cut lines). */
function dashed(x1: number, y1: number, x2: number, y2: number, color: RGB = C.muted): Item[] {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const out: Item[] = [];
  for (let d = 0; d < len; d += 9) {
    const e = Math.min(d + 5, len);
    out.push({ k: "line", x1: x1 + ((x2 - x1) * d) / len, y1: y1 + ((y2 - y1) * d) / len, x2: x1 + ((x2 - x1) * e) / len, y2: y1 + ((y2 - y1) * e) / len, color, width: 0.7 });
  }
  return out;
}
const dashedRect = (x: number, y: number, w: number, h: number) => [...dashed(x, y, x + w, y), ...dashed(x + w, y, x + w, y + h), ...dashed(x + w, y + h, x, y + h), ...dashed(x, y + h, x, y)];

/** One section: heading, message box and (for the host) a tip box. Kept together on a page. */
function sectionBlock(s: Sheet, measure: Measure, sec: wb.Section, y: number): number {
  const x = M.x;
  const lines = richLines(measure, sec.text, MSG, W - 24);
  const tipLines = sec.tip ? measure.lines(`Tip: ${sec.tip}`, "helvetica", "normal", T.small + 0.5, W - 26) : [];
  const boxH = richHeight(lines, MLH) + 14;
  const tipH = tipLines.length ? tipLines.length * 10.8 + 9 : 0;
  const need = 20 + boxH + (tipH ? tipH + 4 : 0) + 10;
  if (y + need > BOTTOM) {
    y = s.newPage();
    s.add({ k: "text", x, y: y + 9, text: "The 12 sections (continued)", font: "helvetica", style: "bold", size: T.small, color: C.muted });
    y += 16;
  }
  s.add({ k: "rect", x, y: y + 1, w: 18, h: 18, fill: violet, r: 9 });
  s.add({ k: "text", x: x + 9, y: y + 13.4, text: String(sec.n), font: "helvetica", style: "bold", size: T.small + 0.5, color: C.white, align: "center" });
  s.add({ k: "text", x: x + 26, y: y + 14, text: sec.title + (sec.n === wb.SAFETY ? " (always included)" : ""), font: "helvetica", style: "bold", size: T.h, color: C.ink });
  y += 24;
  s.add({ k: "rect", x, y, w: W, h: boxH, fill: C.cream, r: 6 });
  s.add(...drawRich(lines, x + 12, y + 6, MSG, MLH, { ink: C.ink, tint: TINT }));
  y += boxH + 4;
  if (tipH) {
    s.add({ k: "rect", x, y, w: W, h: tipH, fill: TIP, r: 5 });
    // "Tip:" in bold, then the tip (the first line measured with "Tip: " in front, so it wraps the same).
    const tw = measure.width("Tip: ", "helvetica", "bold", T.small + 0.5);
    s.add({ k: "text", x: x + 10, y: y + 11.5, text: "Tip:", font: "helvetica", style: "bold", size: T.small + 0.5, color: C.ink });
    tipLines.forEach((l, i) => s.add({ k: "text", x: x + 10 + (i === 0 ? tw : 0), y: y + 11.5 + i * 10.8, text: i === 0 ? l.replace(/^Tip:\s*/, "") : l, font: "helvetica", style: "normal", size: T.small + 0.5, color: C.body }));
    y += tipH + 4;
  }
  return y + 8;
}

export function layout(measure: Measure, e: Emergency = wb.storedEmergency): Doc {
  const s = new Sheet(measure, { title: wb.title, job: "Save time", accent: violet, version: wb.version, site: wb.site, bareNote: "Welcome book cards from VA for BnB" });
  const x = M.x;

  /* Page 1: how to use, the 12 questions, the codes warning */
  let y = s.newPage();
  s.add({ k: "text", x, y: y + T.title, text: wb.title, font: "helvetica", style: "bold", size: T.title, color: C.ink });
  y += T.title + 8;
  y = s.text(x, y, W, wb.subtitle, { size: T.sub, color: C.body }) + 14;
  y = s.heading(x, y, W, { title: "How to use" });
  wb.pdfHowTo.forEach((h, i) => {
    s.add({ k: "rect", x, y: y + 1, w: 16, h: 16, fill: violet, r: 8 });
    s.add({ k: "text", x: x + 8, y: y + 12.4, text: String(i + 1), font: "helvetica", style: "bold", size: T.small + 0.5, color: C.white, align: "center" });
    y = s.text(x + 24, y + 2, W - 24, h, { size: T.body }) + 6;
  });
  y += 8;
  y = s.heading(x, y, W, { title: wb.questionsExtra.title, note: "Tick each one your welcome book answers." });
  const colW = (W - 16) / 2;
  const rowsPerCol = Math.ceil(wb.questions.length / 2);
  let yEnd = y;
  wb.questions.forEach((q, i) => {
    const cx = x + (i >= rowsPerCol ? colW + 16 : 0);
    const cy = y + (i % rowsPerCol) * 34;
    s.box(cx, cy + 2);
    s.add({ k: "text", x: cx + 16, y: cy + 10, text: q.q, font: "helvetica", style: "bold", size: T.body, color: C.ink });
    s.add({ k: "text", x: cx + 16, y: cy + 22, text: `Section${q.sections.length > 1 ? "s" : ""} ${q.sections.join(" and ")}`, font: "helvetica", style: "normal", size: T.small, color: C.muted });
    yEnd = Math.max(yEnd, cy + 34);
  });
  y = yEnd + 10;
  const warnH = 46;
  s.add({ k: "rect", x, y, w: W, h: warnH, stroke: C.coral, lineWidth: 1.6, r: 8, fill: [253, 236, 236] });
  s.add({ k: "icon", x: x + 12, y: y + 11, size: 24, name: "shield", color: C.coral });
  s.add({ k: "text", x: x + 46, y: y + 20, text: wb.codesWarning, font: "helvetica", style: "bold", size: T.h, color: C.ink });
  s.add({ k: "text", x: x + 46, y: y + 35, text: "Send them privately, close to arrival, in your arrival message. Wi-Fi passwords are fine.", font: "helvetica", style: "normal", size: T.body, color: C.body });
  y += warnH;
  s.check(y, "Page 1");

  /* Pages 2–4: the 12 sections */
  y = s.newPage();
  y = s.heading(x, y, W, { title: "The 12 sections", note: "Guest text in the boxes; tips are for you and stay out of the guest's copy." });
  for (const sec of wb.sections(e)) y = sectionBlock(s, measure, sec, y);
  if (s.pages.length !== 4) throw new Error(`The 12 sections end on page ${s.pages.length}; they must fit on pages 2 to 4.`);

  /* Page 5: Make it work, the numbers by nation, Make it yours */
  y = s.newPage();
  y = s.heading(x, y, W, { title: "Make it work" });
  for (const t of wb.makeItWork) {
    s.add({ k: "rect", x: x + 2, y: y + 4.5, w: 4.5, h: 4.5, fill: violet, r: 2.25 });
    y = s.text(x + 14, y, W - 14, t, { size: T.body }) + 4;
  }
  y += 10;
  y = s.heading(x, y, W, { title: "Emergency numbers by nation", note: "For section 9. The editable versions have a page for each nation: keep yours." });
  y = s.table(x, y, [110, 110, W - 330, 110], ["Nation", "Emergency", "Urgent medical help", "Gas emergency"], nationRows(e), { size: T.body, minRow: 20, pad: 7, left: true });
  y = s.text(x, y - 6, W, `${numbersChecked(e)}. Police (non-emergency) ${e.all.find((a) => a.id === "police")?.number}, power cut ${e.all.find((a) => a.id === "power")?.number}: all UK.`, { size: T.small, color: C.muted }) + 14;
  y = s.heading(x, y, W, { title: "If you smell gas (as in section 9)" });
  e.gasSteps.forEach((g, i) => {
    s.add({ k: "text", x, y: y + T.body, text: `${i + 1}.`, font: "helvetica", style: "bold", size: T.body, color: C.ink });
    y = s.text(x + 14, y, W - 14, g, { size: T.body }) + 3;
  });
  y += 12;
  const ph = 56;
  s.add({ k: "rect", x, y, w: W, h: ph, fill: [240, 236, 248], r: 8 });
  s.add({ k: "rect", x: x + 6, y: y + 6, w: 44, h: 44, fill: C.white, r: 3 });
  s.add({ k: "qr", x: x + 8, y: y + 8, size: 40, modules: qrModules(wb.builderUrl), color: C.ink });
  s.add({ k: "text", x: x + 62, y: y + 22, text: wb.makeItYours.title, font: "helvetica", style: "bold", size: T.h, color: C.ink });
  s.text(x + 62, y + 26, W - 70, wb.makeItYours.text, { size: T.body });
  y += ph + 12;
  y = s.text(x, y, W, wb.disclaimer(e), { size: T.small, color: C.muted });
  s.check(y, "Page 5");

  /* Page 6: the printable cards (no site header), with cut lines */
  s.newPage({ bare: true });
  const half = PAGE.A4.h / 2;
  // Quick facts card: A5 landscape, the top half of the page.
  const qx = 40;
  let qy = 48;
  s.add({ k: "text", x: qx, y: qy + 24, text: "Quick facts", font: "helvetica", style: "bold", size: 26, color: C.ink });
  s.add({ k: "rect", x: qx, y: qy + 34, w: 46, h: 3, fill: C.coral, r: 1.5 });
  qy += 56;
  for (const l of wb.sections(e)[1].text.split("\n")) {
    const lines = measure.lines(writeIn(l), "helvetica", "normal", 13.5, PAGE.A4.w - 2 * qx);
    lines.forEach((t, i) => s.add({ k: "text", x: qx, y: qy + 14 + i * 18, text: t, font: "helvetica", style: "normal", size: 13.5, color: C.ink }));
    qy += lines.length * 18 + 20;
  }
  if (qy > half - 12) throw new Error("The quick facts card doesn't fit in half a page.");
  s.add(...dashed(14, half, PAGE.A4.w - 14, half));
  s.add({ k: "text", x: PAGE.A4.w - 16, y: half - 4, text: "Cut here (A5)", font: "helvetica", style: "normal", size: T.tiny, color: C.muted, align: "right" });
  // Wi-Fi card: A6 landscape, centred in the bottom half.
  const cw = PAGE.A6.h;
  const ch = PAGE.A6.w;
  const cx = (PAGE.A4.w - cw) / 2;
  const cy = half + (half - ch) / 2 - 8;
  s.add(...dashedRect(cx, cy, cw, ch));
  s.add({ k: "text", x: cx + cw, y: cy - 4, text: "Cut along the dashed line (A6)", font: "helvetica", style: "normal", size: T.tiny, color: C.muted, align: "right" });
  s.add({ k: "icon", x: cx + 22, y: cy + 20, size: 24, name: "wifi", color: violet });
  s.add({ k: "text", x: cx + 54, y: cy + 39, text: wb.wifiCard.title, font: "helvetica", style: "bold", size: 24, color: C.ink });
  const lx = cx + 22;
  s.add({ k: "text", x: lx, y: cy + 88, text: wb.wifiCard.network, font: "helvetica", style: "bold", size: 12, color: C.ink });
  s.add({ k: "line", x1: lx, y1: cy + 112, x2: lx + 230, y2: cy + 112, color: C.line, width: 0.8 });
  s.add({ k: "text", x: lx, y: cy + 140, text: wb.wifiCard.password, font: "helvetica", style: "bold", size: 12, color: C.ink });
  s.add({ k: "line", x1: lx, y1: cy + 164, x2: lx + 230, y2: cy + 164, color: C.line, width: 0.8 });
  const qs = 112;
  const qbx = cx + cw - qs - 22;
  const qby = cy + 70;
  s.add({ k: "rect", x: qbx, y: qby, w: qs, h: qs, stroke: C.line, lineWidth: 0.9, r: 6 });
  measure.lines(wb.wifiCard.qrBox, "helvetica", "normal", T.small + 0.5, qs - 16).forEach((t, i) => s.add({ k: "text", x: qbx + qs / 2, y: qby + qs / 2 - 4 + i * 11, text: t, font: "helvetica", style: "normal", size: T.small + 0.5, color: C.muted, align: "center" }));
  s.add({ k: "text", x: cx + cw / 2, y: cy + ch - 20, text: wb.wifiCard.note, font: "helvetica", style: "normal", size: T.small + 0.5, color: C.body, align: "center" });

  const total: number = s.pages.length;
  if (total !== 6) throw new Error(`The PDF is ${total} pages; it must be 6.`);
  return s.finish();
}

/* ---- The open-booklet preview (two A5 pages side by side) ------------------------------ */

/** The hero preview: the A5 booklet open at the Welcome page and the Safety and emergencies page (England). */
export function bookletPreview(measure: Measure, e: Emergency = wb.storedEmergency): Doc {
  const pw = PAGE.A5.w;
  const ph = PAGE.A5.h;
  const items: Item[] = [
    { k: "rect", x: 0, y: 0, w: pw * 2, h: ph, fill: [236, 232, 225] },
    { k: "rect", x: 10, y: 10, w: pw - 10, h: ph - 20, fill: C.white },
    { k: "rect", x: pw, y: 10, w: pw - 10, h: ph - 20, fill: C.white },
    { k: "line", x1: pw, y1: 10, x2: pw, y2: ph - 10, color: C.line, width: 1 },
  ];
  const page = (x0: number, heading: string, text: string, note: string) => {
    const x = x0 + 34;
    const w = pw - 10 - 68;
    items.push({ k: "text", x, y: 62, text: heading, font: "helvetica", style: "bold", size: 17, color: violet });
    items.push({ k: "rect", x, y: 70, w: 34, h: 2.5, fill: C.coral, r: 1.25 });
    const lines: RichLine[] = richLines(measure, text, 9, w);
    let h = 0;
    for (const l of lines) h += lineHeight(l, 12);
    if (86 + h > ph - 50) throw new Error(`The booklet preview page "${heading}" doesn't fit on A5.`);
    items.push(...drawRich(lines, x, 86, 9, 12, { ink: C.ink, tint: TINT }));
    if (note) items.push({ k: "text", x, y: ph - 44, text: note, font: "helvetica", style: "normal", size: 7, color: C.muted });
    items.push({ k: "text", x: x0 + (pw - 10) / 2 + (x0 ? 0 : 10), y: ph - 26, text: wb.footerLine, font: "helvetica", style: "normal", size: 6.5, color: C.muted, align: "center" });
  };
  const secs = wb.sections(e, "england");
  page(10, secs[0].title, secs[0].text, "");
  page(pw, `${secs[wb.SAFETY - 1].title}`, secs[wb.SAFETY - 1].text, `${numbersChecked(e)}.`);
  return { size: { w: pw * 2, h: ph, name: "A5 spread" }, pages: [{ items }] };
}

/* ---- Word: the A5 booklet and the A4 version --------------------------------------------- */

const VIOLET = "5B3FA0";
const MUTED = "5F6B75";
/** One paragraph per line, placeholders bold on a tint (readable in black and white). */
const lineRuns = (line: string, size?: number): Run[] => splitPlaceholders(line).map((p) => (p.placeholder ? { text: p.text, bold: true, color: "14212B", shade: "E4DEF4", size } : { text: p.text, size }));
const textBlocks = (text: string, size?: number): Block[] => text.split("\n").map((l) => ({ k: "p", runs: lineRuns(l, size), spacingAfter: 80 }));
const heading = (t: string): Block => ({ k: "p", style: "Heading1", runs: [{ text: t }] });
const small = (t: string, bold = false): Block => ({ k: "p", style: "Small", runs: [{ text: t, bold }] });

/** The version line on each nation's safety page (the host deletes the three they don't need). */
export const nationNote = (label: string) => `${label.toUpperCase()} VERSION: keep the page for your nation and delete the other three.`;

function bookletBlocks(e: Emergency, page: "A5" | "A4"): Block[] {
  const secs = wb.sections(e);
  const tips = secs.filter((x) => x.tip);
  const blocks: Block[] = [
    // A page of notes for the host (delete before printing).
    { k: "p", style: "Title", runs: [{ text: "Before you print: delete this page" }] },
    small("These notes are for you, not your guests."),
    { k: "p", style: "Heading2", runs: [{ text: "How to use" }] },
    ...wb.pdfHowTo.map((h, i): Block => ({ k: "p", runs: [{ text: `${i + 1}. `, bold: true }, { text: h }] })),
    { k: "p", runs: [{ text: wb.codesWarning, bold: true, color: "B8383A" }, { text: " Send them privately in your arrival message." }] },
    { k: "p", style: "Heading2", runs: [{ text: "Tips by section" }] },
    ...tips.map((x): Block => ({ k: "p", runs: [{ text: `${x.n}. ${x.title}: `, bold: true }, { text: x.tip }] })),
    { k: "p", style: "Heading2", runs: [{ text: "Make it work" }] },
    ...wb.makeItWork.map((t): Block => ({ k: "p", runs: [{ text: "• " }, { text: t }] })),
    small(wb.disclaimer(e)),
    { k: "pagebreak" },
    // Cover.
    { k: "p", spacingAfter: 200, runs: lineRuns("{Property Name}", page === "A5" ? 26 : 32).map((r) => ({ ...r, bold: true })) },
    { k: "p", style: "Subtitle", runs: [{ text: "Welcome book" }] },
    { k: "pagebreak" },
  ];
  const safety = (): Block[] =>
    nationOrder.flatMap((n, i): Block[] => [
      ...(i > 0 || page === "A4" ? [{ k: "pagebreak" } as Block] : []),
      heading(secs[wb.SAFETY - 1].title),
      small(nationNote(n.label), true),
      ...textBlocks(safetyText(e, n.id as Nation)),
      small(`${numbersChecked(e)}.`),
    ]);
  // A5: one section per page. A4: two or three sections per page.
  const groups = page === "A5" ? secs.map((x) => [x.n]) : [[1, 2, 3], [4, 5, 6], [7, 8], [wb.SAFETY], [10, 11, 12]];
  groups.forEach((g, gi) => {
    if (gi > 0) blocks.push({ k: "pagebreak" });
    for (const n of g) {
      if (n === wb.SAFETY) blocks.push(...safety());
      else blocks.push(heading(secs[n - 1].title), ...textBlocks(secs[n - 1].text));
    }
  });
  // The quick facts card and the Wi-Fi card, on their own pages.
  blocks.push(
    { k: "pagebreak" },
    { k: "p", spacingAfter: 240, runs: [{ text: "Quick facts", bold: true, size: 26 }] },
    ...secs[1].text.split("\n").map((l): Block => ({ k: "p", runs: lineRuns(l, 14), spacingAfter: 200 })),
    { k: "pagebreak" },
    { k: "p", spacingAfter: 240, runs: [{ text: wb.wifiCard.title, bold: true, size: 26 }] },
    { k: "p", spacingAfter: 200, runs: [{ text: `${wb.wifiCard.network}: `, bold: true, size: 16 }, ...lineRuns("{Wi-Fi Name}", 16)] },
    { k: "p", spacingAfter: 320, runs: [{ text: `${wb.wifiCard.password}: `, bold: true, size: 16 }, ...lineRuns("{Wi-Fi Password}", 16)] },
    { k: "box", fill: "F7F3EC", lines: [[{ text: wb.wifiCard.qrBox, color: MUTED }], [{ text: " " }], [{ text: " " }], [{ text: " " }]] },
    small(wb.wifiCard.note),
  );
  return blocks;
}

export const bookletDocx = (page: "A5" | "A4", e: Emergency = wb.storedEmergency) =>
  makeDocx({ title: `${wb.title} (${page})`, header: null, footer: wb.footerLine, blocks: bookletBlocks(e, page), accent: VIOLET, page });

export const welcomeBookTxt = (e: Emergency = wb.storedEmergency) => new TextEncoder().encode(wb.plainText(e, nationRows(e)));
