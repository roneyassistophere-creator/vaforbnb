/**
 * Check-in and check-out guide: the 4-page PDF workbook and the editable
 * "My check-in plan" (Word). Every word comes from checkInCheckOutGuide.ts;
 * the guest register summary is the Rules Hub card. The message templates
 * aren't printed: the workbook points to the Guest message templates page.
 */
import QRCode from "qrcode";
import { type Doc, type Measure, type RGB } from "@/lib/tools/print-layout";
import { makeDocx, type Block } from "../print/office";
import { C, M, Sheet, T, W } from "../print/template";
import { findCard } from "../rulesLink";
import * as cg from "./checkInCheckOutGuide";

const violet: RGB = [91, 63, 160];
const TAKE: RGB = [240, 236, 248];

const qrModules = (text: string) => {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => !!q.modules.get(r, c)));
};

const n = (id: string) => cg.sections.findIndex((s) => s.id === id) + 1;
const sectionTitle = (id: string) => `${n(id)}. ${cg.sections.find((s) => s.id === id)!.title}`;

export function layout(measure: Measure): Doc {
  const s = new Sheet(measure, { title: cg.title, job: "Save time", accent: violet, version: cg.version, site: cg.site, footerNote: "General guidance, not legal advice." });
  const x = M.x;

  const steps = (items: string[], y: number) => {
    items.forEach((t, i) => {
      s.add({ k: "rect", x, y: y + 0.5, w: 14, h: 14, fill: violet, r: 7 });
      s.add({ k: "text", x: x + 7, y: y + 10.6, text: String(i + 1), font: "helvetica", style: "bold", size: T.small, color: C.white, align: "center" });
      y = s.text(x + 21, y + 1, W - 21, t, { size: T.body }) + 4;
    });
    return y;
  };
  /** Plan it: a dashed-free box of labelled writing lines, two per row. */
  const plan = (fields: string[], y: number) => {
    const cols = 2;
    const cw = (W - 24 - 16) / cols;
    const rows = Math.ceil(fields.length / cols);
    const h = 18 + rows * 33 + 4;
    s.add({ k: "rect", x, y, w: W, h, stroke: C.line, lineWidth: 0.9, r: 6 });
    s.add({ k: "text", x: x + 12, y: y + 14, text: "Plan it", font: "helvetica", style: "bold", size: T.body + 0.5, color: violet });
    fields.forEach((f, i) => s.field(x + 12 + (i % cols) * (cw + 16), y + 16 + Math.floor(i / cols) * 33, cw, f));
    return y + h + 12;
  };
  const tip = (t: string, y: number) => {
    const lines = measure.lines(t, "helvetica", "normal", T.small + 0.5, W - 50);
    const h = lines.length * 10.8 + 8;
    s.add({ k: "rect", x, y, w: W, h, fill: C.cream, r: 5 });
    s.add({ k: "text", x: x + 9, y: y + 11.5, text: "Tip:", font: "helvetica", style: "bold", size: T.small + 0.5, color: C.ink });
    lines.forEach((l, i) => s.add({ k: "text", x: x + 32, y: y + 11.5 + i * 10.8, text: l, font: "helvetica", style: "normal", size: T.small + 0.5, color: C.body }));
    return y + h + 10;
  };
  const dodont = (dos: string[], donts: string[], y: number) => {
    const cw = (W - 12) / 2;
    let end = y;
    ([["Do", dos, C.ink], ["Don't", donts, C.coral]] as const).forEach(([label, list, col], k) => {
      const cx = x + k * (cw + 12);
      let yy = y;
      s.add({ k: "text", x: cx, y: yy + 10, text: label, font: "helvetica", style: "bold", size: T.body + 0.5, color: col });
      yy += 15;
      for (const t of list) {
        if (k === 0) s.add({ k: "line", x1: cx + 1, y1: yy + 6, x2: cx + 3.5, y2: yy + 8.5, color: C.ink, width: 1.2 }, { k: "line", x1: cx + 3.5, y1: yy + 8.5, x2: cx + 8, y2: yy + 3, color: C.ink, width: 1.2 });
        else s.add({ k: "line", x1: cx + 1.5, y1: yy + 3, x2: cx + 7, y2: yy + 8.5, color: C.coral, width: 1.2 }, { k: "line", x1: cx + 7, y1: yy + 3, x2: cx + 1.5, y2: yy + 8.5, color: C.coral, width: 1.2 });
        yy = s.text(cx + 14, yy, cw - 14, t, { size: T.body }) + 3;
      }
      end = Math.max(end, yy);
    });
    return end + 8;
  };

  /* Page 1: key takeaways, section 1, section 2 */
  let y = s.newPage();
  s.add({ k: "text", x, y: y + T.title, text: cg.title, font: "helvetica", style: "bold", size: T.title, color: C.ink });
  y += T.title + 8;
  y = s.text(x, y, W, cg.subtitle, { size: T.sub, color: C.body }) + 10;
  const tl = cg.takeaways.map((t) => measure.lines(t, "helvetica", "normal", T.body, W - 34));
  const th = 24 + tl.reduce((a, l) => a + l.length * 12.4 + 3, 0) + 4;
  s.add({ k: "rect", x, y, w: W, h: th, fill: TAKE, r: 8 });
  s.add({ k: "text", x: x + 12, y: y + 16, text: "Key takeaways", font: "helvetica", style: "bold", size: T.h - 1, color: C.ink });
  let ty = y + 24;
  tl.forEach((lines) => {
    s.add({ k: "rect", x: x + 13, y: ty + 4.5, w: 4, h: 4, fill: violet, r: 2 });
    lines.forEach((l, i) => s.add({ k: "text", x: x + 24, y: ty + 9 + i * 12.4, text: l, font: "helvetica", style: "normal", size: T.body, color: C.ink }));
    ty += lines.length * 12.4 + 3;
  });
  y += th + 12;
  y = s.heading(x, y, W, { title: sectionTitle("times") });
  y = steps(cg.steps.times, y);
  y = tip(cg.tips.times, y + 2);
  y = plan(cg.plans.times, y);
  y = s.heading(x, y, W, { title: sectionTitle("access") });
  y = s.table(x, y, [92, 128, (W - 220) / 2, (W - 220) / 2], cg.compare.columns, cg.compare.rows, { size: T.small + 0.5, minRow: 14, pad: 5, left: true });
  y = plan(cg.plans.access, y - 2);
  s.check(y - 12, "Page 1");

  /* Page 2: section 3 (the 9 essentials), section 4 (guest register), section 5 (problems) */
  y = s.newPage();
  y = s.heading(x, y, W, { title: sectionTitle("instructions") });
  y = s.text(x, y - 3, W, "The 9 things every check-in message needs. Tick each one your message has.", { size: T.small + 0.5, color: C.body }) + 4;
  for (const e of cg.essentials) y = s.task(x, y, W, { text: e });
  y = s.text(x, y + 4, W, cg.messagesLine, { size: T.small + 0.5, bold: true, color: violet }) + 12;
  const card = findCard(cg.REGISTER)!;
  y = s.heading(x, y, W, { title: sectionTitle("register"), note: `${card.status} · Last checked ${cg.rulesChecked}` });
  y = s.text(x, y - 3, W, card.a, { size: T.small + 0.5 }) + 4;
  for (const t of card.todo) {
    s.add({ k: "text", x, y: y + T.small + 1, text: "•", font: "helvetica", style: "bold", size: T.small + 0.5, color: C.ink });
    y = s.text(x + 10, y, W - 10, t, { size: T.small + 0.5 }) + 2;
  }
  y = s.text(x, y + 2, W, `Source: ${card.src} (UK Rules Hub: ${cg.site}/uk-short-let-rules#${cg.REGISTER})`, { size: T.tiny + 0.5, color: C.muted }) + 12;
  y = s.heading(x, y, W, { title: sectionTitle("problems") });
  y = s.table(x, y, [110, (W - 110) / 2, (W - 110) / 2], cg.problemColumns, cg.problems, { size: T.small + 0.5, minRow: 14, pad: 5, left: true });
  s.check(y - 10, "Page 2");

  /* Page 3: section 5's callout and plan, section 6, section 7 */
  y = s.newPage();
  s.add({ k: "text", x, y: y + 9, text: `${sectionTitle("problems")} (continued)`, font: "helvetica", style: "bold", size: T.small, color: C.muted });
  y += 16;
  const cl = measure.lines(cg.text.contactCallout, "helvetica", "bold", T.body, W - 24);
  s.add({ k: "rect", x, y, w: W, h: cl.length * 12.4 + 12, fill: TAKE, r: 6 });
  cl.forEach((l, i) => s.add({ k: "text", x: x + 12, y: y + 15 + i * 12.4, text: l, font: "helvetica", style: "bold", size: T.body, color: C.ink }));
  y += cl.length * 12.4 + 24;
  y = plan(cg.plans.problems, y);
  y = s.heading(x, y, W, { title: sectionTitle("early") });
  y = steps(cg.steps.early, y);
  y = plan(cg.plans.early, y + 4);
  y = s.heading(x, y, W, { title: sectionTitle("checkout") });
  y = dodont(cg.checkoutDo, cg.checkoutDont, y);
  y = plan(cg.plans.checkout, y);
  s.check(y - 12, "Page 3");

  /* Page 4: section 8, section 9, Make it yours */
  y = s.newPage();
  y = s.heading(x, y, W, { title: sectionTitle("handover") });
  y = steps(cg.steps.handover, y);
  y = tip(cg.tips.handover, y + 2);
  y = s.heading(x, y + 4, W, { title: sectionTitle("checklist") });
  for (const t of cg.summary) y = s.task(x, y, W, { text: t });
  y += 14;
  const ph = 52;
  s.add({ k: "rect", x, y, w: W, h: ph, fill: TAKE, r: 8 });
  s.add({ k: "rect", x: x + 6, y: y + 6, w: 40, h: 40, fill: C.white, r: 3 });
  s.add({ k: "qr", x: x + 8, y: y + 8, size: 36, modules: qrModules(cg.generatorUrl), color: C.ink });
  s.add({ k: "text", x: x + 58, y: y + 21, text: cg.makeItYours.title, font: "helvetica", style: "bold", size: T.h, color: C.ink });
  s.text(x + 58, y + 25, W - 66, cg.makeItYours.text, { size: T.body });
  y += ph + 12;
  y = s.text(x, y, W, cg.disclaimer, { size: T.small, color: C.muted });
  s.check(y, "Page 4");

  const total: number = s.pages.length;
  if (total !== 4) throw new Error(`The workbook is ${total} pages; it must be 4.`);
  return s.finish();
}

/* ---- The editable "My check-in plan" ------------------------------------------------------ */

const VIOLET = "5B3FA0";

export function planDocx(): Uint8Array {
  const blocks: Block[] = [
    { k: "p", style: "Title", runs: [{ text: "My check-in plan" }] },
    { k: "p", style: "Small", runs: [{ text: `From our ${cg.title.toLowerCase()}: ${cg.site}/free-resources/${cg.slug}` }] },
  ];
  for (const sec of cg.sections) {
    const fields = cg.plans[sec.id];
    if (!fields) continue;
    blocks.push({ k: "p", style: "Heading2", runs: [{ text: sectionTitle(sec.id) }] }, { k: "table", widths: [4100, 5764], head: ["Field", "My answer"], rows: fields.map((f) => [f, ""]) });
  }
  blocks.push({ k: "p", style: "Heading2", runs: [{ text: sectionTitle("checklist") }] }, { k: "table", widths: [600, 9264], head: ["Done", "Item"], rows: cg.summary.map((t) => ["☐", t]) });
  return makeDocx({ title: "My check-in plan", header: "Free resource · Save time", footer: `${cg.site} · ${cg.title} · v${cg.version} · ${cg.disclaimer}`, blocks, accent: VIOLET });
}
