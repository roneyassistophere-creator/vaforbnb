/** Guest message templates: the PDF guide layout, the Word document and the plain text pack. */
import QRCode from "qrcode";
import type { Doc, Measure, RGB } from "@/lib/tools/print-layout";
import { makeDocx, type Block, type Run } from "../print/office";
import { drawRich, richHeight, richLines } from "../print/richText";
import { BOTTOM, C, M, Sheet, T, W } from "../print/template";
import { splitPlaceholders } from "../templates";
import type { TemplateMessage } from "../types";
import * as gm from "./guestMessageTemplates";

const violet: RGB = [91, 63, 160];
const TINT: RGB = [228, 222, 244];
const MSG = 10.5;
const MLH = 13.8;

const qrModules = (text: string) => {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => !!q.modules.get(r, c)));
};

/* ---- PDF guide --------------------------------------------------------------------- */

/** One message card: title, when, purpose, subject, important box, message box, host tip. Returns its height (and draws it when `draw`). */
export function card(s: Sheet, measure: Measure, m: TemplateMessage, y: number, draw: boolean): number {
  const x = M.x;
  let yy = y;
  const add = (...it: Parameters<Sheet["add"]>) => draw && s.add(...it);
  const label = m.kind === "message" ? `Message ${m.number} of 10` : `Reply ${m.number}`;
  add({ k: "text", x, y: yy + 9, text: label.toUpperCase(), font: "helvetica", style: "bold", size: T.small, color: violet });
  yy += 12;
  const tl = measure.lines(m.title, "helvetica", "bold", 15, W);
  tl.forEach((l, i) => add({ k: "text", x, y: yy + 14 + i * 18, text: l, font: "helvetica", style: "bold", size: 15, color: C.ink }));
  yy += tl.length * 18 + 4;
  const meta = (labelText: string, value: string, rich = false) => {
    const lw = measure.width(`${labelText} `, "helvetica", "bold", T.body);
    if (rich) {
      const rl = richLines(measure, value, T.body, W - lw);
      if (draw) {
        s.add({ k: "text", x, y: yy + T.body + 0.6, text: labelText, font: "helvetica", style: "bold", size: T.body, color: C.ink });
        s.add(...drawRich(rl, x + lw, yy, T.body, 12.6, { ink: C.ink, tint: TINT }));
      }
      yy += richHeight(rl, 12.6) + 2;
      return;
    }
    const lines = measure.lines(value, "helvetica", "normal", T.body, W - lw);
    if (draw) {
      s.add({ k: "text", x, y: yy + T.body, text: labelText, font: "helvetica", style: "bold", size: T.body, color: C.ink });
      lines.forEach((l, i) => s.add({ k: "text", x: x + lw, y: yy + T.body + i * 12.6, text: l, font: "helvetica", style: "normal", size: T.body, color: C.ink }));
    }
    yy += lines.length * 12.6 + 2;
  };
  meta(m.kind === "message" ? "When to send:" : "Use when:", m.when);
  if (m.purpose) meta("Purpose:", m.purpose);
  if (m.subject) meta("Email subject:", m.subject, true);
  if (m.important) {
    const il = measure.lines(`Important: ${m.important}`, "helvetica", "bold", T.small + 0.5, W - 20);
    const ih = il.length * 11 + 9;
    if (draw) {
      s.add({ k: "rect", x, y: yy + 3, w: W, h: ih, stroke: C.coral, lineWidth: 1.2, r: 5 });
      il.forEach((l, i) => s.add({ k: "text", x: x + 10, y: yy + 3 + 13 + i * 11, text: l, font: "helvetica", style: i === 0 ? "bold" : "bold", size: T.small + 0.5, color: C.ink }));
    }
    yy += ih + 6;
  }
  // The message box.
  const rl = richLines(measure, m.text, MSG, W - 24);
  const bh = richHeight(rl, MLH) + 16;
  if (draw) {
    s.add({ k: "rect", x, y: yy + 4, w: W, h: bh, fill: C.cream, r: 6 });
    s.add(...drawRich(rl, x + 12, yy + 11, MSG, MLH, { ink: C.ink, tint: TINT }));
  }
  yy += bh + 8;
  if (m.tip) {
    const lw = measure.width("Host tip: ", "helvetica", "bold", T.body - 0.5);
    const lines = measure.lines(m.tip, "helvetica", "normal", T.body - 0.5, W - lw);
    if (draw) {
      s.add({ k: "text", x, y: yy + T.body, text: "Host tip:", font: "helvetica", style: "bold", size: T.body - 0.5, color: violet });
      lines.forEach((l, i) => s.add({ k: "text", x: x + lw, y: yy + T.body + i * 12, text: l, font: "helvetica", style: "normal", size: T.body - 0.5, color: C.body }));
    }
    yy += lines.length * 12 + 4;
  }
  return yy - y;
}

export function layout(measure: Measure): Doc {
  const s = new Sheet(measure, { title: gm.title, job: "Save time", accent: violet, version: gm.version, site: gm.site });
  const x = M.x;

  /* Page 1 */
  let y = s.newPage();
  s.add({ k: "text", x, y: y + T.title, text: gm.title, font: "helvetica", style: "bold", size: T.title, color: C.ink });
  y += T.title + 8;
  y = s.text(x, y, W, gm.subtitle, { size: T.sub, color: C.body }) + 14;
  y = s.heading(x, y, W, { title: "How to use" });
  gm.howTo.forEach((h, i) => {
    s.add({ k: "rect", x, y: y + 1, w: 16, h: 16, fill: violet, r: 8 });
    s.add({ k: "text", x: x + 8, y: y + 12.4, text: String(i + 1), font: "helvetica", style: "bold", size: T.small + 0.5, color: C.white, align: "center" });
    y = s.text(x + 24, y + 2, W - 24, h, { size: T.body }) + 6;
  });
  y += 8;
  // Timeline strip: the 10 messages in send order.
  y = s.heading(x, y, W, { title: "When to send each message" });
  const steps = gm.messages.filter((m) => m.kind === "message").sort((a, b) => a.order - b.order);
  const gap = W / steps.length;
  const ly = y + 12;
  s.add({ k: "line", x1: x + gap / 2, y1: ly, x2: x + W - gap / 2, y2: ly, color: C.line, width: 1.5 });
  let maxH = 0;
  steps.forEach((m, i) => {
    const cx = x + gap * i + gap / 2;
    s.add({ k: "rect", x: cx - 9, y: ly - 9, w: 18, h: 18, fill: violet, r: 9 });
    s.add({ k: "text", x: cx, y: ly + 3.4, text: String(m.number), font: "helvetica", style: "bold", size: T.small, color: C.white, align: "center" });
    const lines = measure.lines(m.timeline, "helvetica", "bold", T.tiny, gap - 4);
    lines.forEach((l, k) => s.add({ k: "text", x: cx, y: ly + 22 + k * 8.6, text: l, font: "helvetica", style: "bold", size: T.tiny, color: C.ink, align: "center" }));
    maxH = Math.max(maxH, lines.length);
  });
  y = ly + 22 + maxH * 8.6 + 14;
  const tipH = 46;
  s.add({ k: "rect", x, y, w: W, h: tipH, fill: [240, 236, 248], r: 6 });
  s.text(x + 12, y + 6, W - 24, gm.copyTip, { size: T.body, bold: true });
  s.text(x + 12, y + 24, W - 24, gm.pdfNote, { size: T.small, color: C.body });
  y += tipH + 6;

  /* Messages and replies: never split; a new page when the next one doesn't fit */
  y = s.newPage();
  for (const m of gm.messages) {
    const h = card(s, measure, m, y, false);
    if (y + h > BOTTOM) y = s.newPage();
    if (m.kind === "reply" && m.number === 1 && y > M.top + 1) {
      // Replies start on a fresh page with their heading.
      y = s.newPage();
    }
    if (m.kind === "reply" && m.number === 1) {
      y = s.heading(x, y, W, { title: "5 ready replies" });
    }
    if (y + card(s, measure, m, y, false) > BOTTOM) y = s.newPage();
    y += card(s, measure, m, y, true) + 14;
    if (y + 10 < BOTTOM) s.add({ k: "line", x1: x, y1: y - 8, x2: x + W, y2: y - 8, color: C.hair, width: 0.6 });
  }

  /* Placeholder guide and the checklist */
  y = s.newPage();
  y = s.heading(x, y, W, { title: "Placeholder guide" });
  y = s.table(x, y, [190, W - 190], ["Placeholder", "What to put in it"], gm.placeholders.map((p) => [p.placeholder, p.meaning]), { size: T.small + 0.5, minRow: 14, pad: 4, left: true });
  y = s.heading(x, y, W, { title: "Before you switch them on" });
  for (const b of gm.beforeList) {
    s.box(x, y + 1.5, 10);
    y = s.text(x + 18, y, W - 18, b, { size: T.body }) + 5;
  }
  y += 8;
  // Make it yours and the disclaimer.
  if (y + 90 > BOTTOM) y = s.newPage();
  const ph = 56;
  s.add({ k: "rect", x, y, w: W, h: ph, fill: [240, 236, 248], r: 8 });
  s.add({ k: "rect", x: x + 6, y: y + 6, w: 44, h: 44, fill: C.white, r: 3 });
  s.add({ k: "qr", x: x + 8, y: y + 8, size: 40, modules: qrModules(gm.generatorUrl), color: C.ink });
  s.add({ k: "text", x: x + 60, y: y + 20, text: gm.makeItYours.title, font: "helvetica", style: "bold", size: T.h, color: violet });
  s.text(x + 60, y + 24, W - 70, gm.makeItYours.text, { size: T.body });
  y += ph + 8;
  y = s.text(x, y, W, gm.disclaimer, { size: T.small, color: C.muted });
  s.check(y, "Last page");
  if (s.pages.length > 10) throw new Error(`The guide is ${s.pages.length} pages; the maximum is 10.`);
  return s.finish();
}

/* ---- Word ------------------------------------------------------------------------------ */

const ACCENT = "5B3FA0";
/** A message line with placeholders bold and highlighted. */
const richRuns = (line: string): Run[] => splitPlaceholders(line).map((p) => (p.placeholder ? { text: p.text, bold: true, color: "14212B", shade: "E4DEF4" } : { text: p.text }));

/** Message lines as Word runs; a placeholder that spans lines stays bold and highlighted on every line. */
function boxLines(text: string): Run[][] {
  const lines: Run[][] = [[]];
  for (const p of splitPlaceholders(text)) {
    p.text.split("\n").forEach((seg, i) => {
      if (i > 0) lines.push([]);
      if (seg) lines[lines.length - 1].push(p.placeholder ? { text: seg, bold: true, color: "14212B", shade: "E4DEF4" } : { text: seg });
    });
  }
  return lines;
}

export function templatesDocx(): Uint8Array {
  const cardBlocks = (m: TemplateMessage): Block[] => [
    { k: "p", style: "Heading1", runs: [{ text: m.kind === "message" ? `Message ${m.number} of 10: ${m.title}` : `Reply ${m.number}: ${m.title}` }] },
    { k: "p", runs: [{ text: m.kind === "message" ? "When to send: " : "Use when: ", bold: true }, { text: m.when }] },
    ...(m.purpose ? [{ k: "p" as const, runs: [{ text: "Purpose: ", bold: true }, { text: m.purpose }] }] : []),
    ...(m.subject ? [{ k: "p" as const, runs: [{ text: "Email subject: ", bold: true }, ...richRuns(m.subject)] }] : []),
    ...(m.important ? [{ k: "p" as const, runs: [{ text: "Important: ", bold: true, color: "B8383A" }, { text: m.important, color: "B8383A" }] }] : []),
    { k: "box", fill: "F7F3EC", lines: boxLines(m.text) },
    ...(m.tip ? [{ k: "p" as const, runs: [{ text: "Host tip: ", bold: true, color: ACCENT }, { text: m.tip }] }] : []),
  ];
  const timeline = gm.messages.filter((m) => m.kind === "message").sort((a, b) => a.order - b.order);
  const blocks: Block[] = [
    { k: "p", style: "Title", runs: [{ text: gm.title }] },
    { k: "p", style: "Subtitle", runs: [{ text: gm.subtitle }] },
    { k: "p", style: "Heading2", runs: [{ text: "How to use" }] },
    ...gm.howTo.map((h, i): Block => ({ k: "p", runs: [{ text: `${i + 1}. ${h}` }] })),
    { k: "p", style: "Heading2", runs: [{ text: "When to send each message" }] },
    { k: "table", widths: [900, 4600, 4300], head: ["Order", "Message", "When to send"], rows: timeline.map((m, i) => [String(i + 1), `${m.number}. ${m.title}`, m.when]) },
    ...gm.messages.filter((m) => m.kind === "message").flatMap(cardBlocks),
    { k: "p", style: "Title", runs: [{ text: "5 ready replies" }] },
    ...gm.messages.filter((m) => m.kind === "reply").flatMap(cardBlocks),
    { k: "p", style: "Heading1", runs: [{ text: "Placeholder guide" }] },
    { k: "table", widths: [3600, 6200], head: ["Placeholder", "What to put in it"], rows: gm.placeholders.map((p) => [p.placeholder, p.meaning]) },
    { k: "p", style: "Heading1", runs: [{ text: "Before you switch them on" }] },
    ...gm.beforeList.map((b): Block => ({ k: "p", runs: [{ text: "☐  ", font: "Segoe UI Symbol", size: 12 }, { text: b }] })),
    { k: "p", style: "Heading1", runs: [{ text: gm.makeItYours.title }] },
    { k: "p", runs: [{ text: gm.makeItYours.text }] },
    { k: "p", style: "Small", runs: [{ text: gm.disclaimer }] },
  ];
  return makeDocx({ title: gm.title, header: "Free resource · Save time", footer: `${gm.site} · ${gm.title} · v${gm.version} · Free to use for your own properties. Please don't resell.`, blocks, accent: ACCENT });
}

export const templatesTxt = () => new TextEncoder().encode(gm.plainTextPack());
