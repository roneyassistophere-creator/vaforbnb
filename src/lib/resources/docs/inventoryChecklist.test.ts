import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { pdfMeasure, renderPdf, type Item } from "@/lib/tools/print-layout";
import { pdfPages } from "../fileInfo";
import { pageWords } from "../print/template";
import { readZipEntry } from "../zip";
import * as inv from "./inventoryChecklist";
import { record } from "./inventoryChecklist.record";
import { costTotalFormula, differenceFormula, inventoryDocx, inventoryWorkbook, orderFormula, REPORT_ROWS } from "./inventoryChecklistFiles";

const doc = () => inv.layout(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })));
const norm = (s: string) => s.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
const count = (hay: string, needle: string) => hay.split(needle).length - 1;
const xmlEsc = (f: string) => f.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ---- A tiny evaluator for the workbook's formulas (IF, OR, SUM, comparisons, + and -) ---- */
type V = number | string;
function evaluate(formula: string, cells: Record<string, V>): V {
  const toks = formula.match(/"[^"]*"|[A-Z]+\d+:[A-Z]+\d+|[A-Z]+\d+|[A-Z]+(?=\()|\d+(?:\.\d+)?|<=|>=|<>|[-+*/(),=<>]/g)!;
  let i = 0;
  const peek = () => toks[i];
  const take = () => toks[i++];
  const cell = (ref: string): V => cells[ref] ?? "";
  const num = (v: V) => (v === "" ? 0 : Number(v));
  const range = (r: string): V[] => {
    const [a, b] = r.split(":");
    const col = a.replace(/\d+/g, "");
    const from = Number(a.replace(/\D+/g, ""));
    const to = Number(b.replace(/\D+/g, ""));
    return Array.from({ length: to - from + 1 }, (_, k) => cell(`${col}${from + k}`));
  };
  function primary(): V | V[] {
    const t = take();
    if (t.startsWith('"')) return t.slice(1, -1);
    if (/^\d/.test(t)) return Number(t);
    if (t.includes(":")) return range(t);
    if (/^[A-Z]+\d+$/.test(t)) return cell(t);
    if (t === "(") {
      const v = compare();
      take();
      return v;
    }
    if (t === "-") return -num(primary() as V);
    // Function call.
    take(); // (
    const args: (V | V[])[] = [];
    while (peek() !== ")") {
      args.push(compare());
      if (peek() === ",") take();
    }
    take(); // )
    if (t === "IF") return (args[0] ? args[1] : args[2]) as V;
    if (t === "OR") return args.some(Boolean) ? 1 : 0;
    if (t === "SUM") return (args.flat() as V[]).reduce<number>((a, b) => a + (typeof b === "number" ? b : 0), 0);
    throw new Error(`Unknown function ${t}`);
  }
  function additive(): V | V[] {
    let v = primary();
    while (peek() === "+" || peek() === "-") {
      const op = take();
      const r = primary();
      v = op === "+" ? num(v as V) + num(r as V) : num(v as V) - num(r as V);
    }
    return v;
  }
  function compare(): V | V[] {
    const l = additive();
    const op = peek();
    if (op === "=" || op === "<" || op === ">" || op === "<>") {
      take();
      const r = additive() as V;
      const a = l as V;
      if (op === "=") return a === r ? 1 : 0;
      if (op === "<>") return a !== r ? 1 : 0;
      return op === "<" ? (num(a) < num(r) ? 1 : 0) : num(a) > num(r) ? 1 : 0;
    }
    return l;
  }
  return compare() as V;
}

describe("inventory checklist PDF", () => {
  const d = doc();
  const words = d.pages.map((p) => norm(pageWords(p)));
  const all = words.join(" ");

  it("is exactly 4 A4 portrait pages", () => {
    expect(d.pages).toHaveLength(4);
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, d);
    expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(4);
  });

  it("every item appears once; every section ends with 2 Other rows; no suggested quantities", () => {
    // Each item is one row of text (exact match, so "Mirror" isn't confused with "Mirror and shelf or cabinet").
    const rows = d.pages.slice(0, 3).flatMap((p) => p.items).filter((x): x is Extract<Item, { k: "text" }> => x.k === "text" && x.size === 9.5).map((x) => norm(x.text));
    for (const it of inv.allItems()) expect(rows.filter((r) => r === norm(it.text)).length, it.text).toBe(1);
    // 10 sections × 2 + 2 on the stock list.
    expect(count(all, "Other: ______")).toBe(inv.sections.length * 2 + 2);
    // Numbers only appear where the brief has them (item names, the page footer and the example date).
    const items = d.pages.slice(0, 3).flatMap((p) => p.items).filter((x): x is Extract<Item, { k: "text" }> => x.k === "text" && x.size === 9.5);
    for (const t of items) expect(t.text, t.text).not.toMatch(/\d/);
  });

  it("each section heading stays with its rows; sections carry on under (continued) in order", () => {
    const heads = d.pages.slice(0, 3).flatMap((p, pi) => p.items.filter((x): x is Extract<Item, { k: "text" }> => x.k === "text" && x.size === 12.5).map((x) => ({ text: x.text, page: pi, y: x.y })));
    const firsts = heads.filter((h) => !h.text.endsWith("(continued)")).map((h) => h.text);
    expect(firsts).toEqual(inv.sections.map((s) => s.title));
    for (const h of heads) expect(h.y, h.text).toBeLessThan(841.89 - 46 - 2 * 14.8);
    // The 4th page is the stock, report and sign-off page.
    expect(words[3]).toContain("Spare stock store");
    for (const t of ["Missing and damaged items report", "Sign-off", "Make it yours"]) expect(words[3]).toContain(t);
  });

  it("icons: the right one on each item; all 7 safety items have a shield", () => {
    const icons = d.pages.slice(0, 3).flatMap((p) => p.items.filter((x): x is Extract<Item, { k: "icon" }> => x.k === "icon").map((x) => x.name));
    // Page 1 starts with the 3 key icons.
    expect(icons.slice(0, 3)).toEqual(["star", "camera", "shield"]);
    expect(icons.slice(3)).toEqual(inv.allItems().filter((x) => x.icon).map((x) => x.icon));
    const safety = inv.sections.find((s) => s.title === "Safety equipment")!;
    expect(safety.items.every((x) => x.icon === "shield")).toBe(true);
    expect(safety.items).toHaveLength(7);
  });

  it("the condition and icon keys and the photo rule are on page 1; tick boxes are at least 5 mm", () => {
    for (const t of ["Condition", "= new", "= good", "= fair (worn but usable)", "= poor (replace)", "= missing", "Icons", "= check at every turnover", "= photograph it", "= safety item", "Photo rule:", "Type (tick one):", "Set-up", "Full inventory", "Turnover check"]) expect(words[0]).toContain(t);
    const boxes = d.pages[0].items.filter((x): x is Extract<Item, { k: "rect" }> => x.k === "rect" && !!x.stroke && x.w === x.h && x.w > 12);
    expect(boxes.length).toBeGreaterThan(20);
    for (const b of boxes) expect(b.w).toBeGreaterThanOrEqual(14.17);
  });

  it("the safety line, the report tip and the disclaimer are there", () => {
    expect(words[2]).toContain(norm(inv.sections.find((s) => s.after)!.after!));
    expect(words[3]).toContain(norm(inv.reportTip));
    expect(words[3]).toContain(norm(inv.disclaimer));
    expect(words[3]).toContain("vaforbnb.com/free-tools/linen-and-supplies-calculator");
    expect(d.pages[3].items.some((x) => x.k === "qr")).toBe(true);
  });
});

describe("inventory checklist spreadsheet", () => {
  const wb = inventoryWorkbook();
  const sheet = (n: number) => new TextDecoder().decode(readZipEntry(wb, `xl/worksheets/sheet${n}.xml`)!);
  const workbook = new TextDecoder().decode(readZipEntry(wb, "xl/workbook.xml")!);

  it("has the 4 sheets, with every PDF item on Inventory in the same order", () => {
    expect([...workbook.matchAll(/<sheet name="([^"]+)"/g)].map((m) => m[1])).toEqual(["Inventory", "Spare stock", "Missing and damaged", "How to use"]);
    const s1 = sheet(1);
    for (const h of ["Room", "Section", "Item", "Turnover check (Y/N)", "Photo (Y/N)", "Safety (Y/N)", "Qty set", "Qty found", "Difference", "Condition", "Photo taken (Y/N)", "Serial number", "Purchase date", "Replacement cost £", "Notes"]) expect(s1).toContain(`>${h}</t>`);
    const itemsInSheet = [...s1.matchAll(/<c r="C(\d+)" t="inlineStr"><is><t xml:space="preserve">([^<]*)<\/t>/g)].map((m) => m[2].replace(/&apos;/g, "'"));
    expect(itemsInSheet).toEqual(inv.allItems().map((x) => x.text.replace(/’/g, "'").replace(/'/g, "'")));
    expect(workbook).toContain('fullCalcOnLoad="1"');
  });

  it("Condition is a drop-down N, G, F, P, M; Difference is tinted below 0", () => {
    const s1 = sheet(1);
    expect(s1).toMatch(/<dataValidation type="list"[^>]*sqref="J2:J\d+"><formula1>"N,G,F,P,M"<\/formula1>/);
    expect(s1).toMatch(/<conditionalFormatting sqref="I2:I\d+"><cfRule type="cellIs" dxfId="0" priority="1" operator="lessThan"><formula>0<\/formula>/);
    const styles = new TextDecoder().decode(readZipEntry(wb, "xl/styles.xml")!);
    expect(styles).toContain('<dxfs count="1"><dxf>');
  });

  it("Difference: set 6, found 4 → −2 (tinted); set 6, found 6 → 0 (not tinted); blank until both are filled", () => {
    expect(sheet(1)).toContain(`<f>${xmlEsc(differenceFormula(2))}</f>`);
    const d1 = evaluate(differenceFormula(2), { G2: 6, H2: 4 });
    expect(d1).toBe(-2);
    expect(Number(d1) < 0).toBe(true); // the tint rule: lessThan 0
    const d2 = evaluate(differenceFormula(2), { G2: 6, H2: 6 });
    expect(d2).toBe(0);
    expect(Number(d2) < 0).toBe(false);
    expect(evaluate(differenceFormula(2), { G2: 6 })).toBe("");
  });

  it("Order?: keep 4, in stock 3 → Y; keep 4, in stock 4 → blank", () => {
    expect(sheet(2)).toContain(`<f>${xmlEsc(orderFormula(2))}</f>`);
    expect(evaluate(orderFormula(2), { B2: 4, C2: 3 })).toBe("Y");
    expect(evaluate(orderFormula(2), { B2: 4, C2: 4 })).toBe("");
    expect(evaluate(orderFormula(2), { B2: 4 })).toBe("");
  });

  it("Missing and damaged: two rows of £12.50 and £30 → total £42.50, in £ format", () => {
    const s3 = sheet(3);
    expect(s3).toContain(`<c r="I${REPORT_ROWS + 2}" s="2"><f>${costTotalFormula}</f></c>`);
    expect(evaluate(costTotalFormula, { I2: 12.5, I3: 30 })).toBe(42.5);
    expect(s3).toContain('<col min="9" max="9" width="12" customWidth="1" style="2"/>');
    for (const h of inv.reportColumns) expect(s3).toContain(`>${h.replace(/&/g, "&amp;")}</t>`);
  });

  it("How to use has the 5 steps and the condition key", () => {
    const s4 = sheet(4);
    expect(count(s4, "<row ")).toBeGreaterThanOrEqual(1 + 5 + 1 + 1 + 5);
    for (const [k, v] of inv.conditionKey) expect(s4).toContain(`${k} = ${v}`);
  });
});

describe("inventory checklist Word file and page copy", () => {
  it("Word has every section, item (with text icons), the condition key and the report", () => {
    const xml = new TextDecoder().decode(readZipEntry(inventoryDocx(), "word/document.xml")!);
    const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/'/g, "&apos;");
    for (const s of inv.sections) expect(xml).toContain(esc(s.title));
    for (const it of inv.allItems()) expect(xml, it.text).toContain(esc(it.text));
    for (const t of ["[TURNOVER CHECK]", "[PHOTO]", "[SAFETY]", "fair (worn but usable)", "Missing and damaged items report"]) expect(xml).toContain(t);
  });

  it("SEO, FAQ, the safety note link and the related tools", () => {
    const c = record.content;
    expect(`${c.seoTitle} | VA for BnB`).toBe("Airbnb Inventory Checklist (Free PDF) | VA for BnB");
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    for (const s of [record.title, c.h1, c.shortAnswer, c.seoDescription]) expect(s.toLowerCase()).toContain("airbnb inventory checklist");
    expect(c.faq.map((f) => f.q)).toEqual([
      "What should be on an Airbnb inventory list?",
      "Why do I need an inventory for a holiday let?",
      "How often should I check my holiday let inventory?",
      "How does an inventory help with an Airbnb damage claim?",
      "How many towels and sheets do I need for an Airbnb?",
      "Should I take photos for my holiday let inventory?",
      "Does the Excel version work in Google Sheets?",
    ]);
    for (const f of c.faq) {
      const n = f.a.trim().split(/\s+/).length;
      expect(n, f.q).toBeGreaterThanOrEqual(40);
      expect(n, f.q).toBeLessThanOrEqual(80);
    }
    // The damage-claim wording never states a platform time limit as a fact.
    expect(JSON.stringify(c) + inv.reportTip).not.toMatch(/\b\d+\s*(days?|hours?)\b/i);
    expect(c.notes[0]).toMatchObject({ linkText: "UK safety checklist", href: "/free-resources/uk-safety-checklist" });
    expect([c.relatedTool, ...c.alsoTools]).toEqual(["linen-and-supplies-calculator", "cleaning-checklist-generator"]);
    expect(c.verify).toEqual([]);
  });
});
