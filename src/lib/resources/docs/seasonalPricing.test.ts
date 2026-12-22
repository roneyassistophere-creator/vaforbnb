import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { bankHolidays, categories } from "@/data/events";
import { pdfMeasure, renderPdf } from "@/lib/tools/print-layout";
import { pdfPages } from "../fileInfo";
import { readZipEntry } from "../zip";
import { fileFormula } from "../print/workbook";
import * as sp from "./seasonalPricing";
import { record } from "./seasonalPricing.record";
import { calFormula, calendarHead, CAL_LAST, plannerWorkbook, quickStartLayout, serial, summaryHead } from "./seasonalPricingFiles";
import { pricingLevers } from "./ukHostGuidebook";

const book = plannerWorkbook();
const unxml = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
const names = [...new TextDecoder().decode(readZipEntry(book, "xl/workbook.xml")!).matchAll(/<sheet [^>]*name="([^"]+)"/g)].map((m) => m[1]);
const sheet = (name: string) => unxml(new TextDecoder().decode(readZipEntry(book, `xl/worksheets/sheet${names.indexOf(name) + 1}.xml`)!));

describe("seasonal pricing and events planner", () => {
  it("the 7 tabs, in the order the page and quick start list them", () => {
    expect(names).toEqual(sp.tabs.map((t) => t.name));
  });
  it("Settings: each setting on its own row (the formulas point at it), nation first for its drop-down, no prices filled in", () => {
    const x = sheet("Settings");
    sp.settings.forEach((st, i) => expect(x).toContain(`<c r="A${i + 2}" t="inlineStr"><is><t xml:space="preserve">${st.label}</t>`));
    expect(sp.settingCell("nation")).toBe("Settings!$B$2");
    expect(x).toContain(`sqref="B2:B2"><formula1>"${sp.nations.map((n) => n.label).join(",")}"`);
    for (const k of ["base", "weekend", "holiday", "floor", "minStay"]) expect(sp.settings.find((s) => s.key === k)!.value, k).toBe("");
    expect(sp.startYear).toBe(Math.max(...bankHolidays.map((h) => Number(h.date.slice(0, 4)))));
  });
  it("Bank holidays: every stored GOV.UK date, with a Y for each nation it applies to", () => {
    const x = sheet("Bank holidays");
    bankHolidays.forEach((h, i) => {
      const r = i + 2;
      expect(x).toContain(`<c r="A${r}" s="5"><v>${serial(h.date)}</v></c>`);
      expect(x).toContain(`<c r="B${r}" t="inlineStr"><is><t xml:space="preserve">${h.name}</t>`);
      sp.nations.forEach((n, j) => {
        const cell = `<c r="${"CDE"[j]}${r}" t="inlineStr"><is><t xml:space="preserve">Y</t>`;
        if (h.nations.includes(n.key)) expect(x, `${h.date} ${n.key}`).toContain(cell);
        else expect(x, `${h.date} ${n.key}`).not.toContain(cell);
      });
    });
    expect(serial("2027-01-01")).toBe(46388);
  });
  it("Calendar: 366 rows of formulas (a leap year fits); Summary: one row per month", () => {
    const x = sheet("Calendar");
    calendarHead.forEach((h) => expect(x).toContain(h));
    for (const r of [2, 200, CAL_LAST]) {
      expect(x).toContain(`<c r="A${r}" s="5"><f>${calFormula("date", r)}</f>`);
      expect(x).toContain(`<f>${calFormula("suggested", r)}</f>`);
      expect(x).toContain(`<f>${calFormula("use", r)}</f>`);
    }
    expect(CAL_LAST - 1).toBe(366);
    expect(calFormula("date", 367)).toContain("+365");
    const s = sheet("Summary");
    summaryHead.forEach((h) => expect(s).toContain(h));
    sp.months.forEach((m, i) => expect(s).toContain(`<c r="A${i + 2}" t="inlineStr"><is><t xml:space="preserve">${m}</t>`));
  });
  it("only portable functions: no TEXT() month names (they follow the language), no LOOKUP/array-entry tricks or newer-only functions in the Calendar", () => {
    const x = sheet("Calendar");
    expect(x).not.toMatch(/TEXT\(|LOOKUP\(|LET\(|FILTER\(|XLOOKUP\(/);
  });
  it("Summary: MINIFS and MAXIFS are stored with Excel's _xlfn. prefix (unprefixed, Excel drops the formula)", () => {
    const s = sheet("Summary");
    expect(s.match(/_xlfn\.MINIFS\(/g)).toHaveLength(12);
    expect(s.match(/_xlfn\.MAXIFS\(/g)).toHaveLength(36);
    expect(s).not.toMatch(/(?<!_xlfn\.)(MINIFS|MAXIFS)\(/);
    expect(fileFormula("IFNA(A1,0)+SUMIFS(B:B,C:C,1)+_xlfn.IFS(1,2)")).toBe("_xlfn.IFNA(A1,0)+SUMIFS(B:B,C:C,1)+_xlfn.IFS(1,2)");
  });
  it("shares the event calendar's tips and the guidebook's pricing levers (one source)", () => {
    const start = sheet("Start here");
    for (const c of categories) expect(start).toContain(`${c.name}: ${c.tip}`);
    for (const [lever] of pricingLevers.rows) expect(start).toContain(`${lever}. Use it when:`);
    expect(sp.levers).toBe(pricingLevers);
    expect(sheet("Events")).toContain(`<formula1>"${categories.map((c) => c.name).join(",")}"`);
  });
  it("the quick start is one A4 page", () => {
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, quickStartLayout(pdfMeasure(pdf), "22 December 2026"));
    expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(1);
  });
  it("copy: SEO, FAQ 40–80 words, no prices, statistics or banned phrases", () => {
    const c = record.content;
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    for (const f of c.faq) {
      const n = f.a.split(/\s+/).length;
      expect(n, f.q).toBeGreaterThanOrEqual(40);
      expect(n, f.q).toBeLessThanOrEqual(80);
    }
    const all = JSON.stringify(c) + JSON.stringify(sp.settings) + sheet("Start here");
    expect(all).not.toMatch(/£\s?\d|\d+\s?%|24\/7|guarantee|background check|vaforbnb\.co\.uk/i);
    expect(record).toMatchObject({ job: "bookings", format: "sheet", menuColumn: null, content: { relatedService: "pricing", relatedTool: "uk-event-calendar" } });
  });
});
