/** Linen and supplies calculator: the printable lists (A4) with the shared print layout. */
import { Flow, PAGE, type Doc, type Measure, type RGB } from "@/lib/tools/print-layout";
import { cycleWord, linenKeepAtLeast, toBuy, type LinenLine, type Setup, type SupplyRow } from "./calc";

const INK: RGB = [20, 33, 43];
const MUTED: RGB = [90, 100, 110];
const LINE: RGB = [225, 228, 232];
const VIOLET: RGB = [91, 63, 160];
const LOW: RGB = [168, 40, 42];
const T = { body: 11, small: 9, h2: 15, title: 20, m: 40 };

function table(f: Flow, head: string[], widths: number[], rows: { cells: string[]; bold?: boolean; color?: RGB; tick?: boolean }[]) {
  const x0 = f.margin.left;
  const headRow = () => {
    f.ensure(T.body * 3);
    let x = x0;
    head.forEach((h, i) => {
      f.add({ k: "text", x: i === 0 ? x : x + widths[i] - 4, y: f.y + T.small + 1, text: h, font: "helvetica", style: "bold", size: T.small, color: MUTED, align: i === 0 ? "left" : "right" });
      x += widths[i];
    });
    f.space(T.small * 1.9);
    f.add({ k: "line", x1: x0, y1: f.y - 3, x2: x0 + f.width, y2: f.y - 3, color: INK, width: 0.6 });
  };
  headRow();
  for (const r of rows) {
    const lines = f.measure.lines(r.cells[0], "helvetica", r.bold ? "bold" : "normal", T.body, widths[0] - (r.tick ? 22 : 6));
    const h = lines.length * T.body * 1.35 + 6;
    if (f.y + h > f.bottom) {
      f.newPage();
      headRow();
    }
    let x = x0;
    if (r.tick) f.add({ k: "rect", x, y: f.y + 1.5, w: 11, h: 11, stroke: INK, lineWidth: 0.9, r: 1.5 });
    lines.forEach((l, i) => f.add({ k: "text", x: x + (r.tick ? 18 : 0), y: f.y + T.body + i * T.body * 1.35, text: l, font: "helvetica", style: r.bold ? "bold" : "normal", size: T.body, color: INK }));
    x += widths[0];
    r.cells.slice(1).forEach((cell, i) => {
      f.add({ k: "text", x: x + widths[i + 1] - 4, y: f.y + T.body, text: cell, font: "helvetica", style: "normal", size: T.body, color: r.color && i === r.cells.length - 2 ? r.color : INK, align: "right" });
      x += widths[i + 1];
    });
    f.y += h;
    f.add({ k: "line", x1: x0, y1: f.y - 2, x2: x0 + f.width, y2: f.y - 2, color: LINE, width: 0.4 });
  }
  f.space(10);
}

export function layoutLists(s: Setup, par: { par: number; reason: string }, lines: LinenLine[], rows: SupplyRow[], measure: Measure): Doc {
  const f = new Flow(PAGE.A4, { top: T.m, right: T.m, bottom: T.m + 10, left: T.m }, measure);
  const W = f.width;
  const h2 = (t: string) => {
    f.ensure(T.h2 * 3);
    f.text(t, { font: "helvetica", style: "bold", size: T.h2, color: VIOLET, keep: 1 });
    f.space(4);
  };
  f.text(s.propertyName.trim() || "Linen and supplies", { font: "helvetica", style: "bold", size: T.title, color: INK, keep: 1 });
  f.text(`Par: ${par.par} sets per bed. ${par.reason}`, { font: "helvetica", size: T.small + 1, color: MUTED });
  f.text("Usage figures are our starting assumptions. Adjust them to what you actually use.", { font: "helvetica", size: T.small, color: MUTED });
  f.space(10);

  h2("Shopping list");
  const groups = [...new Set(lines.map((l) => l.group))];
  const shop: { cells: string[]; bold?: boolean; tick?: boolean }[] = [];
  for (const g of groups) {
    shop.push({ cells: [g, "", "", ""], bold: true });
    for (const l of lines.filter((x) => x.group === g)) shop.push({ cells: [l.label, String(l.qty), s.own[l.id] ? String(s.own[l.id]) : "", String(toBuy(l, s.own))], tick: true });
  }
  table(f, ["Item", "Needed", "Own", "To buy"], [W * 0.58, W * 0.14, W * 0.14, W * 0.14], shop);

  h2(`Restock this ${cycleWord(s.cycle)}`);
  table(
    f,
    ["Item", "Keep at least", "On hand", "To order", "Packs"],
    [W * 0.44, W * 0.15, W * 0.13, W * 0.14, W * 0.14],
    rows.map((r) => ({ cells: [r.name, `${r.keepAtLeast}`, r.onHand === null ? "" : `${r.onHand}${r.low ? " Low" : ""}`, `${r.toOrder}`, `${r.packsToOrder}`], tick: true, color: r.low ? LOW : undefined })),
  );

  // Cupboard levels: a page to pin up, with a tick column per turnover.
  f.newPage();
  f.text(`Cupboard levels – ${s.propertyName.trim() || "my property"}`, { font: "helvetica", style: "bold", size: T.h2 + 2, color: INK, keep: 1 });
  f.text("Check at every turnover. Tick when the cupboard has at least this many.", { font: "helvetica", size: T.small + 1, color: MUTED });
  f.space(8);
  const turns = 6;
  const tw = (W * 0.46) / turns;
  const widths = [W * 0.4, W * 0.14, ...Array(turns).fill(tw)];
  const head = ["Item", "Keep at least", ...Array.from({ length: turns }, (_, i) => `${i + 1}`)];
  const cup = [...rows.map((r) => ({ cells: [r.name, `${r.keepAtLeast} ${r.itemLabel}`, ...Array(turns).fill("")] })), ...lines.filter((l) => l.group !== "Protectors and bedding basics").map((l) => ({ cells: [`${l.label} (clean)`, `${linenKeepAtLeast(l)}`, ...Array(turns).fill("")] }))];
  table(f, head, widths, cup);
  const n = f.pages.length;
  f.pages.forEach((p, i) => p.items.push({ k: "text", x: f.margin.left + W, y: PAGE.A4.h - T.m * 0.6, text: `${i + 1} of ${n}`, font: "helvetica", style: "normal", size: T.small, color: MUTED, align: "right" }));
  return { size: PAGE.A4, pages: f.pages };
}
