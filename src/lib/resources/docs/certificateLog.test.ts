import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { pdfMeasure, renderPdf, type Item } from "@/lib/tools/print-layout";
import { pdfPages } from "../fileInfo";
import { cleanContent } from "../logic";
import { findCard, hubAnchors } from "../rulesLink";
import { readZipEntry, zipNames } from "../zip";
import * as cl from "./certificateLog";
import { record } from "./certificateLog.record";
import { quickStartLayout } from "./certificateLogFiles";

const dir = "resources/certificate-and-renewal-log";
const doc = quickStartLayout(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })), "22 December 2026");
const pdfText = doc.pages.flatMap((p) => p.items.filter((i): i is Extract<Item, { k: "text" }> => i.k === "text").map((i) => i.text)).join(" ").replace(/\s+/g, " ");

describe("certificate and renewal log", () => {
  it("v1.1 is the supplied workbook with one change: the Start here address is vaforbnb.com (v1.0 kept as supplied)", () => {
    const original = readFileSync(`${dir}/vaforbnb-certificate-and-renewal-log-v1-0.xlsx`);
    expect(original.length).toBe(50265);
    expect(createHash("sha256").update(original).digest("hex")).toBe("7fd1a3205950b01388c1ac3dc7307269fa42c06daf446480926911c02b1ff071");
    expect(cl.workbookFile).toBe("vaforbnb-certificate-and-renewal-log-v1-1.xlsx");
    const now = new Uint8Array(readFileSync(`${dir}/${cl.workbookFile}`));
    const was = new Uint8Array(original);
    expect(zipNames(now)).toEqual(zipNames(was));
    const read = (z: Uint8Array, n: string) => new TextDecoder().decode(readZipEntry(z, n)!);
    for (const n of zipNames(was)) {
      const want = n === "xl/worksheets/sheet1.xml" ? read(was, n).replace("at vaforbnb.co.uk", "at vaforbnb.com/services/laundry-and-maintenance") : read(was, n);
      expect(read(now, n), n).toBe(want);
    }
    expect(zipNames(now).some((n) => read(now, n).includes("vaforbnb.co.uk"))).toBe(false);
  });

  it("the quick start: 1 A4 page, 6 tabs, 5 steps, the 4 statuses and the reminders tool's QR code", () => {
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, doc);
    expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(1);
    for (const t of cl.tabs) expect(pdfText).toContain(t.name);
    expect(pdfText).toContain("You can edit");
    for (const s of ["Overdue", "Due soon", "OK", "Add dates"]) expect(pdfText).toContain(s);
    expect(pdfText).toContain("vaforbnb.com/free-tools/holiday-let-certificate-reminders");
    expect(doc.pages[0].items.some((i) => i.k === "qr")).toBe(true);
  });

  it("record: Stay legal sheet, Sheets and packs 3, 6 tabs with screenshots, previews in the brief's order", () => {
    expect(record).toMatchObject({ job: "legal", format: "sheet", menuColumn: "sheets", menuOrder: 3, trackRules: true });
    expect(record.content.sheet.tabs.map((t) => t.name)).toEqual(["Start here", "Dashboard", "Settings", "Certificates", "History", "Lists"]);
    expect(record.previews.slice(0, 3).map((p) => p.alt)).toEqual(["Certificate and renewal log Dashboard preview", "Certificate and renewal log Certificates tab preview", "Certificate and renewal log quick start preview"]);
    for (const t of cl.tabs) expect(record.previews.some((p) => p.file === t.image), t.image).toBe(true);
    const anchors = hubAnchors();
    for (const a of record.content.rulesAnchors) expect(anchors.has(a.anchor), a.anchor).toBe(true);
  });

  it("the compare block, intervals flag and numbers note survive saving to the database", () => {
    const c = cleanContent(JSON.parse(JSON.stringify(record.content)));
    expect(c.sheet!.compare!.rows).toHaveLength(2);
    expect(c.sheet!.intervals).toBe(true);
    expect(c.sheet!.numbersNote).toBe("Example figures from the template as at 4 December 2026.");
    expect(c.sheet!.tabs[5].kind).toBe("edit");
  });

  it("copy: SEO lengths, FAQ 40–80 words, never “you're compliant/covered”, no statistics, brand names or 24/7", () => {
    const c = record.content;
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    expect(c.faq.map((f) => f.q)).toEqual([
      "What certificates does a holiday let need to keep?",
      "How do I keep track of holiday let certificate renewals?",
      "What should I do if a safety check is overdue?",
      "How long should I keep certificates and records?",
      "Can I track several properties in one log?",
      "Can I get reminders on my phone or calendar?",
    ]);
    for (const f of c.faq) {
      const n = f.a.split(/\s+/).length;
      expect(n, f.q).toBeGreaterThanOrEqual(40);
      expect(n, f.q).toBeLessThanOrEqual(80);
    }
    // The apps it works in are named only in "Works in".
    expect(cl.worksIn).toEqual(["Microsoft Excel", "Google Sheets"]);
    const all = JSON.stringify({ ...c, sheet: { ...c.sheet, worksIn: [] } }) + pdfText;
    expect(all).not.toMatch(/(you'?re|you are|stay|keeps? you) (fully )?(compliant|covered)|\d+\s?%|24\/7|guarantee|background check|Gas Safe Register®/i);
    expect(all).not.toMatch(/Google|Apple|Microsoft Outlook|Numbers app/);
    // FAQ 4 states only periods that are on a Rules Hub card (2 years: #gas-safety; 12 months: #guest-register).
    expect(c.faq[3].a).toContain("gas safety record for at least 2 years");
    expect(findCard("gas-safety")!.a).toContain("at least 2 years");
    expect(findCard("guest-register")!.a).toContain("at least 12 months");
  });
});
