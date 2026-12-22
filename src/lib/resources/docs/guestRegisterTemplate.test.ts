import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { figuresSeed } from "@/data/figures.seed";
import { pdfMeasure, renderPdf, type Item } from "@/lib/tools/print-layout";
import { registerColumns } from "@/lib/tools/guest-register";
import { pdfPages } from "../fileInfo";
import { findCard } from "../rulesLink";
import { readZipEntry } from "../zip";
import * as gr from "./guestRegisterTemplate";
import { record } from "./guestRegisterTemplate.record";
import { keepUntilFormula, layout, registerDocx, registerXlsx } from "./guestRegisterTemplateFiles";

const doc = layout(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })));
const text = doc.pages.flatMap((p) => p.items.filter((i): i is Extract<Item, { k: "text" }> => i.k === "text").map((i) => i.text)).join(" ").replace(/\s+/g, " ");
const flat = (s: string) => s.replace(/\s/g, "");
const fig = (k: string) => figuresSeed.find((f) => f.key === k)!.value;

describe("guest register template", () => {
  it("uses the Guest register builder's stored rules, which match the Rules Hub card", () => {
    expect(gr.minAge).toBe(fig("guestRegister.minAge"));
    expect(gr.keepMonths).toBe(fig("guestRegister.retentionMonths"));
    const card = findCard("guest-register")!;
    expect(card.a).toContain(`aged ${gr.minAge} or over`);
    expect(card.a).toContain(`at least ${gr.keepMonths} months`);
    expect(card.a).toContain("full name, nationality and arrival date");
  });
  it("exactly 3 A4 pages: guide, register with the example row and blank rows, two check-in cards", () => {
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, doc);
    expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(3);
    for (const h of gr.howTo) expect(flat(text)).toContain(flat(h));
    for (const m of gr.mistakes.items) expect(flat(text)).toContain(flat(m));
    for (const c of gr.printedColumns) expect(flat(text)).toContain(flat(c));
    expect(text).toContain("Amélie Martin");
    expect(text.match(/Guest details for/g)).toHaveLength(2);
    expect(doc.pages[0].items.some((i) => i.k === "qr")).toBe(true);
    expect(flat(text)).toContain(flat(gr.disclaimer));
  });
  it("the Word version has the register, every text to copy and every tip; the Excel register has the tool's columns and a keep-until formula", () => {
    const docx = new TextDecoder().decode(readZipEntry(registerDocx(), "word/document.xml")!).replace(/&apos;/g, "'").replace(/&amp;/g, "&");
    for (const c of gr.cards) for (const part of c.text.split(/\{[^}]+\}|\n/).map((p) => p.trim()).filter((p) => p.length > 3)) expect(docx, part).toContain(part);
    for (const k of gr.keeping.items) expect(docx).toContain(k);
    const sheet = new TextDecoder().decode(readZipEntry(registerXlsx(), "xl/worksheets/sheet2.xml")!);
    for (const c of registerColumns) expect(sheet).toContain(c);
    expect(sheet).toContain(keepUntilFormula(2).replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;"));
    expect(keepUntilFormula(5)).toBe(`IF(E5<>"",EDATE(E5,${gr.keepMonths}),IF(D5<>"",EDATE(D5,${gr.keepMonths}),""))`);
  });
  it("the pre-arrival message is the tool's own and never asks for passport photos", () => {
    expect(gr.preArrival).toContain("{Guest Name}");
    expect(gr.preArrival).toContain("{Property Name}");
    expect(gr.preArrival).not.toMatch(/photo/i);
    expect(gr.checkInCard).toContain("Please don't send photos of passports.");
  });
  it("copy: SEO, FAQ 40–80 words, no statistics or banned phrases, Rules Hub link", () => {
    const c = record.content;
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    for (const f of c.faq) {
      const n = f.a.split(/\s+/).length;
      expect(n, f.q).toBeGreaterThanOrEqual(40);
      expect(n, f.q).toBeLessThanOrEqual(80);
    }
    const all = JSON.stringify(c) + text;
    expect(all).not.toMatch(/\d+\s?%|24\/7|guarantee|you're compliant|you're covered|background check|vaforbnb\.co\.uk/i);
    expect(c.rulesAnchors.map((a) => a.anchor)).toEqual(["guest-register"]);
    expect(record).toMatchObject({ job: "legal", format: "template", menuColumn: null, trackRules: true });
  });
});
