import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { pdfMeasure, renderPdf, type Item } from "@/lib/tools/print-layout";
import { pdfPages } from "../fileInfo";
import { findCard } from "../rulesLink";
import { readZipEntry } from "../zip";
import { steps as guideSteps } from "./checkInCheckOutGuide";
import { record as guideRecord } from "./checkInCheckOutGuide.record";
import * as dr from "./damageIncidentReport";
import { record } from "./damageIncidentReport.record";
import { layout, logXlsx, reportDocx, stillFormula } from "./damageIncidentReportFiles";

const doc = layout(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })));
const text = doc.pages.flatMap((p) => p.items.filter((i): i is Extract<Item, { k: "text" }> => i.k === "text").map((i) => i.text)).join(" ").replace(/\s+/g, " ");
const flat = (s: string) => s.replace(/\s/g, "");

describe("damage and incident report form", () => {
  it("exactly 3 A4 pages: the form, what to do, the log", () => {
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, doc);
    expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(3);
    for (const f of [...dr.stayFields, ...dr.incidentFields, ...dr.actionFields, ...dr.typeLabels, ...dr.evidence]) expect(flat(text), f).toContain(flat(f));
    for (const st of [...dr.steps, ...dr.mistakes.items, ...dr.howTo]) expect(flat(text)).toContain(flat(st));
    for (const c of dr.printedLogColumns) expect(flat(text)).toContain(flat(c));
    expect(doc.pages[1].items.some((i) => i.k === "qr")).toBe(true);
  });
  it("the platform time limit is the Check-in and check-out guide's own line, with its source", () => {
    expect(guideSteps.handover).toContain(dr.platformLine);
    expect(dr.steps).toContain(dr.platformLine);
    const src = record.content.sources[0];
    expect(guideRecord.content.sources).toContainEqual(src);
    expect(findCard("insurance")).toBeTruthy();
  });
  it("the Word form has every field, step and message; the Excel log works out what's still to recover", () => {
    const docx = new TextDecoder().decode(readZipEntry(reportDocx(), "word/document.xml")!).replace(/&apos;/g, "'").replace(/&amp;/g, "&");
    for (const f of [...dr.stayFields, ...dr.actionFields, ...dr.steps, ...dr.evidence]) expect(docx, f).toContain(f);
    for (const c of dr.cards) for (const part of c.text.split(/\{[^}]+\}|\n/).map((p) => p.trim()).filter((p) => p.length > 3)) expect(docx, part).toContain(part);
    const sheet = new TextDecoder().decode(readZipEntry(logXlsx(), "xl/worksheets/sheet2.xml")!).replace(/&apos;/g, "'").replace(/&quot;/g, '"');
    for (const c of dr.logColumns) expect(sheet).toContain(c);
    expect(sheet).toContain(stillFormula(2));
    expect(sheet).toContain(dr.statuses.join(","));
  });
  it("messages stay calm: no threats, fines or deadlines of our own", () => {
    for (const c of dr.cards) expect(c.text).not.toMatch(/fine|penalt|legal action|deadline|must pay/i);
  });
  it("copy: SEO, FAQ 40–80 words, no statistics or banned phrases", () => {
    const c = record.content;
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    for (const f of c.faq) {
      const n = f.a.split(/\s+/).length;
      expect(n, f.q).toBeGreaterThanOrEqual(40);
      expect(n, f.q).toBeLessThanOrEqual(80);
    }
    const all = JSON.stringify(c) + text;
    expect(all).not.toMatch(/\d+\s?%|24\/7|guarantee|you're covered|you're compliant|background check|vaforbnb\.co\.uk/i);
    expect(record).toMatchObject({ job: "time", format: "template", menuColumn: null });
  });
});
