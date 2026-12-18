import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { rules as shotList } from "@/data/photoShotList";
import { pdfMeasure, renderPdf, type Item } from "@/lib/tools/print-layout";
import { pdfPages } from "../fileInfo";
import { readZipEntry } from "../zip";
import * as pp from "./photoShootPrep";
import { record } from "./photoShootPrep.record";
import { prepDocx, prepXlsx } from "./photoShootPrepFiles";

const doc = pp.layout(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })));
const text = doc.pages.flatMap((p) => p.items.filter((i): i is Extract<Item, { k: "text" }> => i.k === "text").map((i) => i.text)).join(" ").replace(/\s+/g, " ");

describe("photo shoot prep checklist", () => {
  it("exactly 2 A4 pages, every task printed, the planner's QR code", () => {
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, doc);
    expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(2);
    for (const t of pp.allTasks()) expect(text.replace(/\s/g, ""), t.text).toContain(t.text.replace(/\s/g, ""));
    expect(doc.pages[1].items.some((i) => i.k === "qr")).toBe(true);
    expect(text.replace(/\s/g, "")).toContain(pp.disclaimer.replace(/\s/g, ""));
  });
  it("shares the Photo shot list planner's own lists (one stored text)", () => {
    expect(pp.onTheDay.tasks.map((t) => t.text)).toEqual(shotList.prep.wholeHome);
    expect(pp.camera.tasks.map((t) => t.text)).toEqual(shotList.settings);
    expect(pp.roomSections.find((s) => s.title === "Bathrooms")!.tasks.map((t) => t.text)).toEqual(shotList.prep.byKind.bathroom);
  });
  it("the Word and Excel versions have every task", () => {
    const docx = new TextDecoder().decode(readZipEntry(prepDocx(), "word/document.xml")!).replace(/&apos;/g, "'");
    const xlsx = new TextDecoder().decode(readZipEntry(prepXlsx(), "xl/worksheets/sheet1.xml")!).replace(/&apos;/g, "'");
    for (const t of pp.allTasks()) {
      expect(docx, t.text).toContain(t.text);
      expect(xlsx, t.text).toContain(t.text);
    }
  });
  it("copy: SEO, FAQ 40–80 words, no statistics, no platform rules or brand names", () => {
    const c = record.content;
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    for (const f of c.faq) {
      const n = f.a.split(/\s+/).length;
      expect(n, f.q).toBeGreaterThanOrEqual(40);
      expect(n, f.q).toBeLessThanOrEqual(80);
    }
    const all = JSON.stringify(c) + text;
    expect(all).not.toMatch(/\d+\s?%|24\/7|guarantee|Airbnb (requires|says)|iPhone|Samsung|Canon|Nikon|Sony/i);
    expect(record).toMatchObject({ job: "bookings", format: "pdf", menuColumn: null });
  });
});
