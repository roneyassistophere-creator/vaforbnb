/** Cleaning checklist generator: the printable checklist (A4), laid out with the shared print layout. */
import { Flow, PAGE, type Doc, type Measure, type RGB } from "@/lib/tools/print-layout";
import type { Library } from "./content";
import { label, type Checklist, type HostEdits, type Setup } from "./build";

const INK: RGB = [20, 33, 43];
const MUTED: RGB = [90, 100, 110];
const LINE: RGB = [205, 210, 215];
const VIOLET: RGB = [91, 63, 160];
const SAFE: RGB = [168, 40, 42];
const T = { body: 11, h2: 14, title: 20, small: 9, margin: 40 };

export type PrintOptions = { onePagePerArea: boolean };

export function layoutChecklist(list: Checklist, setup: Setup, edits: HostEdits, lib: Library, measure: Measure, o: PrintOptions): Doc {
  const L = (k: string) => label(lib, setup.language, k);
  const f = new Flow(PAGE.A4, { top: T.margin, right: T.margin, bottom: T.margin + 10, left: T.margin }, measure);
  const right = f.margin.left + f.width;
  const photoCol = 74;

  // Header.
  f.text(setup.propertyName.trim() || "Cleaning checklist", { font: "helvetica", style: "bold", size: T.title, color: INK, keep: 1 });
  f.text(lib.cleanTypes.find((c) => c.id === setup.cleanType)?.label ?? "", { font: "helvetica", style: "bold", size: T.h2, color: VIOLET, keep: 1 });
  f.space(6);
  const fields = [L("date"), L("cleaner"), L("start"), L("finish")];
  const w = f.width / fields.length;
  fields.forEach((x, i) => {
    f.add({ k: "text", x: f.margin.left + i * w, y: f.y + T.body, text: `${x}:`, font: "helvetica", style: "bold", size: T.body, color: INK });
    f.add({ k: "line", x1: f.margin.left + i * w + measure.width(`${x}: `, "helvetica", "bold", T.body), y1: f.y + T.body + 2, x2: f.margin.left + (i + 1) * w - 10, y2: f.y + T.body + 2, color: LINE, width: 0.7 });
  });
  f.space(T.body * 2);
  if (list.counts.photos) f.text(`${L("photoNaming")}: ${lib.rules.photoNaming}`, { font: "helvetica", size: T.small + 1, color: MUTED });
  f.text(`${list.counts.tasks} tasks · ${list.counts.photos} photo points · ${list.counts.safety} safety checks · ${list.estimate} (estimate)`, { font: "helvetica", size: T.small + 1, color: MUTED });
  f.space(6);

  // Property quirks.
  if (edits.quirks.trim()) {
    const lines = measure.lines(edits.quirks.trim(), "helvetica", "normal", T.body, f.width - 20);
    const h = lines.length * T.body * 1.4 + T.body * 2.6;
    f.ensure(h);
    f.add({ k: "rect", x: f.margin.left, y: f.y, w: f.width, h, fill: [243, 240, 250], r: 4 });
    f.add({ k: "text", x: f.margin.left + 10, y: f.y + T.body + 6, text: L("quirks"), font: "helvetica", style: "bold", size: T.body, color: VIOLET });
    lines.forEach((l, i) => f.add({ k: "text", x: f.margin.left + 10, y: f.y + T.body * 2.4 + 6 + i * T.body * 1.4, text: l, font: "helvetica", style: "normal", size: T.body, color: INK }));
    f.y += h + 10;
  }

  list.sections.forEach((sec, n) => {
    if (o.onePagePerArea && n > 0) f.newPage();
    else f.space(8);
    f.ensure(T.h2 * 2 + T.body * 3);
    f.add({ k: "rect", x: f.margin.left, y: f.y, w: f.width, h: T.h2 * 1.7, fill: [240, 236, 248] });
    f.add({ k: "text", x: f.margin.left + 8, y: f.y + T.h2 * 1.15, text: sec.title, font: "helvetica", style: "bold", size: T.h2, color: INK });
    if (sec.area !== "report" && sec.items.some((i) => i.photo !== "none")) f.add({ k: "text", x: right - 8, y: f.y + T.h2 * 1.15, text: L("photoPoint"), font: "helvetica", style: "bold", size: T.small, color: MUTED, align: "right" });
    f.y += T.h2 * 1.7 + 6;

    if (sec.area === "report") {
      for (const it of sec.items) {
        f.ensure(T.body * 4.4);
        f.text(it.text + (it.en ? " (EN)" : ""), { font: "helvetica", style: "bold", size: T.body, color: INK, keep: 1 });
        for (let k = 0; k < 2; k++) {
          f.space(T.body * 1.3);
          f.add({ k: "line", x1: f.margin.left, y1: f.y, x2: right, y2: f.y, color: LINE, width: 0.6 });
        }
        f.space(T.body * 0.9);
      }
      return;
    }

    for (const it of sec.items) {
      const textW = f.width - 22 - photoCol - (it.safety ? 16 : 0);
      const lines = measure.lines(it.text + (it.en ? " (EN)" : ""), "helvetica", "normal", T.body, textW);
      const lh = T.body * 1.38;
      const h = lines.length * lh + 6;
      f.ensure(h);
      const top = f.y;
      f.add({ k: "rect", x: f.margin.left, y: top + 1.5, w: 11, h: 11, stroke: INK, lineWidth: 0.9, r: 1.5 });
      let x = f.margin.left + 20;
      if (it.safety) {
        f.add({ k: "icon", x, y: top, size: 13, name: "shield", color: SAFE });
        x += 16;
      }
      lines.forEach((l, i) => f.add({ k: "text", x, y: top + T.body + i * lh, text: l, font: "helvetica", style: "normal", size: T.body, color: INK }));
      if (it.photo !== "none") {
        f.add({ k: "icon", x: right - photoCol + 2, y: top, size: 13, name: "camera", color: VIOLET });
        f.add({ k: "text", x: right - photoCol + 18, y: top + T.body - 1, text: it.photo === "both" ? `${L("before")}+${L("after")}` : L(it.photo), font: "helvetica", style: "normal", size: T.small, color: VIOLET });
      }
      f.y = top + h;
      f.add({ k: "line", x1: f.margin.left, y1: f.y - 2, x2: right, y2: f.y - 2, color: [232, 235, 238], width: 0.4 });
      if (it.notes) {
        f.text(it.notes, { font: "helvetica", size: T.small, color: MUTED, indent: 20 });
        f.space(2);
      }
    }

    if (sec.area === "restock" && setup.restock.length) {
      f.space(6);
      const cols = [f.width * 0.5, f.width * 0.18, f.width * 0.16, f.width * 0.16];
      const head = [L("restockItem"), L("keepAtLeast"), L("toppedUp"), L("low")];
      f.ensure(T.body * 3);
      let cx = f.margin.left;
      head.forEach((h, i) => {
        f.add({ k: "text", x: cx, y: f.y + T.body, text: h, font: "helvetica", style: "bold", size: T.small + 1, color: MUTED });
        cx += cols[i];
      });
      f.space(T.body * 1.6);
      for (const r of setup.restock) {
        f.ensure(T.body * 1.8);
        cx = f.margin.left;
        f.add({ k: "text", x: cx, y: f.y + T.body, text: r.name, font: "helvetica", style: "normal", size: T.body, color: INK });
        cx += cols[0];
        f.add({ k: "text", x: cx, y: f.y + T.body, text: String(r.par), font: "helvetica", style: "bold", size: T.body, color: INK });
        cx += cols[1];
        f.add({ k: "rect", x: cx, y: f.y + 1.5, w: 11, h: 11, stroke: INK, lineWidth: 0.9, r: 1.5 });
        cx += cols[2];
        f.add({ k: "rect", x: cx, y: f.y + 1.5, w: 11, h: 11, stroke: INK, lineWidth: 0.9, r: 1.5 });
        f.space(T.body * 1.7);
        f.add({ k: "line", x1: f.margin.left, y1: f.y - 3, x2: right, y2: f.y - 3, color: [232, 235, 238], width: 0.4 });
      }
    }
  });

  // Sign-off.
  if (setup.options.signOff) {
    f.space(14);
    f.ensure(70);
    f.add({ k: "rect", x: f.margin.left, y: f.y, w: f.width, h: 62, stroke: INK, lineWidth: 0.9, r: 4 });
    f.add({ k: "text", x: f.margin.left + 12, y: f.y + 20, text: `${L("signOff")}:`, font: "helvetica", style: "bold", size: T.body + 1, color: INK });
    f.add({ k: "text", x: f.margin.left + 12, y: f.y + 48, text: `${L("signed")}:`, font: "helvetica", style: "bold", size: T.body, color: INK });
    f.add({ k: "line", x1: f.margin.left + 62, y1: f.y + 50, x2: f.margin.left + f.width * 0.6, y2: f.y + 50, color: LINE, width: 0.7 });
    f.add({ k: "text", x: f.margin.left + f.width * 0.64, y: f.y + 48, text: `${L("time")}:`, font: "helvetica", style: "bold", size: T.body, color: INK });
    f.add({ k: "line", x1: f.margin.left + f.width * 0.64 + 40, y1: f.y + 50, x2: right - 12, y2: f.y + 50, color: LINE, width: 0.7 });
    f.y += 70;
  }

  const n = f.pages.length;
  f.pages.forEach((p, i) => p.items.push({ k: "text", x: right, y: PAGE.A4.h - T.margin * 0.6, text: `${i + 1} of ${n}`, font: "helvetica", style: "normal", size: T.small, color: MUTED, align: "right" }));
  return { size: PAGE.A4, pages: f.pages };
}
