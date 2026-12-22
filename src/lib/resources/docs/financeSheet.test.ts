import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { pdfMeasure, renderPdf, type Item } from "@/lib/tools/print-layout";
import { pdfPages } from "../fileInfo";
import { cleanContent, primaryFile } from "../logic";
import { readZipEntry, zipNames } from "../zip";
import * as fs from "./financeSheet";
import { record } from "./financeSheet.record";
import { layout } from "./financeSheetFiles";

const dir = "resources/short-let-finance-sheet";
const workbook = new Uint8Array(readFileSync(`${dir}/${fs.workbookFile}`));
const doc = layout(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })), "4 December 2026");
const text = doc.pages.flatMap((p) => p.items.filter((i): i is Extract<Item, { k: "text" }> => i.k === "text").map((i) => i.text)).join(" ");

describe("the workbook", () => {
  it("v1.2 is the supplied file with two changes: the Start here address (v1.1) and the 6 cleaning and laundry formulas (v1.2)", () => {
    const original = new Uint8Array(readFileSync(`${dir}/vaforbnb-short-let-finance-sheet-v1-0.xlsx`));
    expect(createHash("sha256").update(original).digest("hex")).toBe("41944da03c472dbcdbedb3ea396f89406307442e5a2cf8ccb41d0b28a307ad48");
    expect(fs.workbookFile).toBe("vaforbnb-short-let-finance-sheet-v1-2.xlsx");
    expect(zipNames(workbook)).toEqual(zipNames(original));
    const read = (z: Uint8Array, n: string) => new TextDecoder().decode(readZipEntry(z, n)!);
    // {"Cleaning","Laundry & linen"} inside SUMIFS: Google Sheets counts only "Cleaning". Two SUMIFS count both everywhere.
    const split = (x: string) =>
      x.replace(/SUMPRODUCT\(SUMIFS\((Costs!\$E\$6:\$E\$1005,Costs!\$B\$6:\$B\$1005,[^,]+,Costs!\$C\$6:\$C\$1005,)\{"Cleaning","Laundry &amp; linen"\}(,Costs!\$A\$6:\$A\$1005,"&gt;="&amp;Settings!\$D\$4,Costs!\$A\$6:\$A\$1005,"&lt;"&amp;EDATE\(Settings!\$D\$4,1\))\)\)/g, '(SUMIFS($1"Cleaning"$2)+SUMIFS($1"Laundry &amp; linen"$2))');
    for (const n of zipNames(original)) {
      const was = read(original, n);
      const want = n === "xl/worksheets/sheet1.xml" ? was.replace("every month: vaforbnb.co.uk", "every month: vaforbnb.com/services/finance-check") : n === "xl/worksheets/sheet2.xml" ? split(was) : was;
      expect(read(workbook, n), n).toBe(want);
    }
    expect(read(workbook, "xl/worksheets/sheet2.xml").match(/\(SUMIFS\([^<]*"Cleaning"[^<]*\)\+SUMIFS\([^<]*"Laundry &amp; linen"/g)).toHaveLength(6);
    expect(zipNames(workbook).some((n) => /<f>[^<]*\{/.test(read(workbook, n)))).toBe(false);
    expect(zipNames(workbook).some((n) => read(workbook, n).includes("vaforbnb.co.uk"))).toBe(false);
  });
  it("the tab tour lists the workbook's 8 tabs in order, each with a screenshot", () => {
    const names = [...new TextDecoder().decode(readZipEntry(workbook, "xl/workbook.xml")!).matchAll(/<sheet [^>]*name="([^"]+)"/g)].map((m) => m[1]);
    expect(fs.tabs.map((t) => t.name)).toEqual(names);
    expect(fs.tabs.map((t) => t.kind)).toEqual(["read", "auto", "auto", "fill", "fill", "fill", "fill", "fill"]);
    for (const t of fs.tabs) expect(existsSync(`${dir}/${t.image}`), t.image).toBe(true);
    for (const p of record.previews) expect(existsSync(`${dir}/${p.file}`), p.file).toBe(true);
  });
});

describe("the PDF quick start", () => {
  it("1 page: title, the 8 tabs with their chips, 5 steps, the colour key and the Make it yours panel with a QR code", () => {
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, doc);
    expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(1);
    expect(text).toContain("Monthly finance sheet: quick start");
    for (const t of fs.tabs) expect(text).toContain(t.name);
    for (const k of ["Read me", "Works out for you", "You fill in", "Yellow cells: type here", "White cells: work out for you", "Blue text: examples to delete", "Red Check message: fix this row", "Make it yours", "Check a month in your browser first:", "vaforbnb.com/free-resources/short-let-finance-sheet"]) expect(text).toContain(k);
    expect(doc.pages[0].items.filter((i) => i.k === "qr")).toHaveLength(1);
    expect(doc.pages[0].items.some((i) => i.k === "link" && i.url === "https://www.vaforbnb.com/free-resources/short-let-finance-sheet")).toBe(true);
  });
});

describe("page copy", () => {
  const c = record.content;
  const all = [JSON.stringify(c), text].join("\n");
  it("SEO, FAQ (40–80 words), related, settings", () => {
    expect(`${c.seoTitle} | VA for BnB`).toBe("Free Airbnb Spreadsheet Template (UK) | VA for BnB");
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    expect(c.faq.map((f) => f.q)).toEqual(["How do I track Airbnb income and expenses?", "What should an Airbnb spreadsheet include?", "How do I work out occupancy, ADR and RevPAR?", "Does this spreadsheet work out my tax?", "Can I use it for more than one property?", "Does it work in Google Sheets?"]);
    for (const f of c.faq) {
      const n = f.a.trim().split(/\s+/).length;
      expect(n, f.q).toBeGreaterThanOrEqual(40);
      expect(n, f.q).toBeLessThanOrEqual(80);
    }
    expect([c.relatedTool, ...c.alsoTools]).toEqual(["occupancy-adr-revpar-calculator", "short-let-profit-calculator", "airbnb-cleaning-fee-calculator", "direct-booking-savings-calculator"]);
    expect(c.rulesAnchors.map((a) => a.anchor)).toEqual(["vat", "making-tax-digital", "property-income-tax", "fhl-abolished"]);
    expect(record).toMatchObject({ job: "numbers", format: "sheet", menuColumn: "sheets", menuOrder: 1 });
    expect(cleanContent(c).sheet).toEqual(fs.sheet);
  });
  it("only tested apps are named: Excel, and Google Sheets from v1.2", () => {
    expect(fs.worksIn).toEqual(["Microsoft Excel", "Google Sheets"]);
    expect(c.shortAnswer).toContain("It works in Excel and Google Sheets.");
    expect(c.faq[5].a).toMatch(/^Yes\. We’ve tested it in Microsoft Excel and Google Sheets/);
    expect(c.verify).toEqual([]);
  });
  it("no tax calculation claimed, no VAT figure, no banned words or promises", () => {
    expect(all).not.toMatch(/24\/7|guarantee|you will earn|earn £|background check/i);
    expect(all).not.toMatch(/£\s?90,?000|90k/i);
    expect(all).not.toMatch(/calculates? (your )?tax|works out (your )?tax(?! \?)/i);
    expect(c.faq[3].a).toContain("a savings % you choose");
  });
  it("the workbook leads the downloads", () => {
    const f = (label: string, contentType: string, uploadedAt: string) => ({ id: label, kind: "file" as const, formatLabel: label, version: "1.0", key: "", filename: "", contentType, size: 1, pages: null, width: null, height: null, alt: null, sortOrder: 0, archived: false, uploadedAt, uploadedBy: "" });
    expect(primaryFile({ format: "sheet", files: [f("PDF quick start", "application/pdf", "2026-12-04T10:01:00Z"), f("Excel workbook", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "2026-12-04T10:00:00Z")] })!.formatLabel).toBe("Excel workbook");
  });
});
