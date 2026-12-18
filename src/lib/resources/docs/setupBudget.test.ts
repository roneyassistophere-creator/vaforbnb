import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { pdfMeasure, renderPdf } from "@/lib/tools/print-layout";
import { pdfPages } from "../fileInfo";
import { findCard } from "../rulesLink";
import { readZipEntry } from "../zip";
import { evaluate, type V } from "./formulaEval";
import * as sb from "./setupBudget";
import { record } from "./setupBudget.record";
import { budgetWorkbook, FIRST, plannedFormula, quickStartLayout, summary } from "./setupBudgetFiles";

const settings = (o: Partial<Record<string, number | "">> = {}) => Object.fromEntries(sb.settings.map((s, i) => [`Settings!B${i + 2}`, (o[s.key] ?? s.value) as V]));
const qtyOf = (q: sb.BudgetItem["qty"], cells: Record<string, V>) => (typeof q === "number" ? q : evaluate(sb.qty[q], cells));

describe("quantities from Settings (the example: 2 bedrooms, 1 double, 2 singles, 1 bathroom, 4 guests, 3 sets)", () => {
  const cells = settings();
  it("beds, linen, towels, pillows, bath mats", () => {
    expect(evaluate(sb.qty.beds, cells)).toBe(3);
    expect(evaluate(sb.qty.linen, cells)).toBe(9);
    expect(evaluate(sb.qty.towels, cells)).toBe(12);
    expect(evaluate(sb.qty.pillows, cells)).toBe(8);
    expect(evaluate(sb.qty.bathMats, cells)).toBe(3);
    expect(evaluate(sb.qty.bedrooms, cells)).toBe(2);
  });
  it("change a setting, the quantities follow (a 4-bed, 8-guest house)", () => {
    const big = settings({ bedrooms: 4, doubles: 3, singles: 2, bathrooms: 2, guests: 8, linenSets: 4 });
    expect(evaluate(sb.qty.linen, big)).toBe(20);
    expect(evaluate(sb.qty.towels, big)).toBe(24);
    expect(evaluate(sb.qty.bathMats, big)).toBe(6);
  });
  it("defaults match the Linen and supplies calculator (3 sets per bed) and contingency is the host's choice (10%)", () => {
    expect(sb.settings.find((s) => s.key === "linenSets")!.value).toBe(3);
    expect(sb.settings.find((s) => s.key === "contingency")!.value).toBe(0.1);
  });
});

describe("planned cost and the summary", () => {
  // Build the Budget and Settings cells as Excel would see them, with a few prices typed in.
  const cells: Record<string, V> = settings({ budget: 1000 });
  sb.items.forEach((x, i) => {
    const r = i + FIRST;
    cells[`Budget!A${r}`] = x.area;
    cells[`Budget!C${r}`] = x.priority;
    cells[`Budget!D${r}`] = x.card ? "Y" : "";
    cells[`Budget!F${r}`] = qtyOf(x.qty, cells) as number;
    cells[`Budget!I${r}`] = "To buy";
  });
  const price = (item: string, p: number) => {
    const r = sb.items.findIndex((x) => x.item.startsWith(item)) + FIRST;
    cells[`Budget!G${r}`] = p;
    cells[`Budget!H${r}`] = evaluate(plannedFormula(r), Object.fromEntries(Object.entries(cells).filter(([k]) => k.startsWith("Budget!")).map(([k, v]) => [k.slice(7), v])));
    return r;
  };
  price("Bed frames", 100);
  price("Bed linen sets", 25);
  price("Bath towels", 10);
  price("Fire blanket", 20);
  const r = sb.items.findIndex((x) => x.item.startsWith("Bed frames")) + FIRST;
  cells[`Budget!I${r}`] = "Bought";
  cells[`Budget!J${r}`] = 280;
  it("planned = qty × unit cost; blank unit cost stays blank", () => {
    expect(cells[`Budget!H${FIRST}`]).toBe(300);
    expect(evaluate(plannedFormula(FIRST + 2), { F4: 3, G4: "" })).toBe("");
  });
  it("totals by area, must-haves, nice-to-haves, legal and safety, actual, shopping counts", () => {
    const row = (area: string) => ({ ...cells, A2: area });
    expect(evaluate(summary.areaPlanned(2), row("Bedrooms"))).toBe(300 + 225);
    expect(evaluate(summary.areaPlanned(2), row("Bathrooms"))).toBe(120);
    expect(evaluate(summary.areaItems(2), row("Bedrooms"))).toBe(sb.items.filter((x) => x.area === "Bedrooms").length);
    expect(evaluate(summary.planned, cells)).toBe(300 + 225 + 120 + 20);
    expect(evaluate(summary.must, cells)).toBe(665);
    expect(evaluate(summary.nice, cells)).toBe(0);
    expect(evaluate(summary.legal, cells)).toBe(20);
    expect(evaluate(summary.actual, cells)).toBe(280);
    expect(evaluate(summary.status("Bought"), cells)).toBe(1);
    expect(evaluate(summary.status("To buy"), cells)).toBe(sb.items.length - 1);
  });
  it("the workbook: 4 tabs, the formulas written in, lists on Area, Priority and Status", () => {
    const wb = budgetWorkbook();
    const book = new TextDecoder().decode(readZipEntry(wb, "xl/workbook.xml")!);
    expect([...book.matchAll(/<sheet name="([^"]+)"/g)].map((m) => m[1])).toEqual(sb.tabs.map((t) => t.name));
    const budget = new TextDecoder().decode(readZipEntry(wb, "xl/worksheets/sheet3.xml")!);
    expect(budget).toContain("<f>IF(G2=&quot;&quot;,&quot;&quot;,F2*G2)</f>");
    expect(budget).toContain(`<f>${sb.qty.linen}</f>`);
    expect(budget).toContain('"To buy,Ordered,Bought,Have already"');
    const sum = new TextDecoder().decode(readZipEntry(wb, "xl/worksheets/sheet4.xml")!);
    expect(sum).toContain("Left in budget");
  });
});

describe("content", () => {
  it("over 50 items, each with an area; legal items point to real Rules Hub cards; no prices anywhere", () => {
    expect(sb.items.length).toBeGreaterThan(50);
    for (const x of sb.items) expect(sb.areas).toContain(x.area);
    for (const x of sb.items.filter((x) => x.card)) expect(findCard(x.card), x.card).toBeTruthy();
    const all = JSON.stringify(record.content) + JSON.stringify(sb.items) + JSON.stringify(sb.numbers);
    expect(all).not.toMatch(/£\s?\d/);
    expect(all).not.toMatch(/24\/7|guarantee|background check/i);
  });
  it("the quick start is 1 page", () => {
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, quickStartLayout(pdfMeasure(pdf), "18 December 2026"));
    expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(1);
  });
  it("SEO, FAQ 40–80 words, settings", () => {
    const c = record.content;
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    for (const f of c.faq) {
      const n = f.a.split(/\s+/).length;
      expect(n, f.q).toBeGreaterThanOrEqual(40);
      expect(n, f.q).toBeLessThanOrEqual(80);
    }
    expect(record).toMatchObject({ job: "numbers", format: "sheet", menuColumn: "sheets", menuOrder: 2 });
  });
});
