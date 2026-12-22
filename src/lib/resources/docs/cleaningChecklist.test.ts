import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { pdfMeasure, renderPdf, type Item } from "@/lib/tools/print-layout";
import { readZipEntry } from "../zip";
import { pdfPages, xlsxSheets } from "../fileInfo";
import { pageWords } from "../print/template";
import * as cc from "./cleaningChecklist";
import { checklistDocx, checklistXlsx } from "./cleaningChecklistFiles";
import { record } from "./cleaningChecklist.record";

const doc = () => cc.layout(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })));
const count = (hay: string, needle: string) => hay.split(needle).length - 1;

describe("cleaning checklist PDF", () => {
  const d = doc();
  const words = d.pages.map(pageWords);
  const all = words.join(" ");

  it("is exactly 3 A4 portrait pages", () => {
    expect(d.pages).toHaveLength(3);
    expect(d.size.w).toBeLessThan(d.size.h);
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, d);
    expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(3);
  });

  it("every task appears once, on the right page", () => {
    for (const s of cc.page1) for (const t of s.tasks) expect(count(words[0], t.text), t.text).toBe(1);
    for (const s of [...cc.page2Left, cc.safety, cc.finalWalk]) for (const t of s.tasks) expect(count(words[1], t.text), t.text).toBe(1);
    for (const r of cc.restock) expect(count(words[1], r), r).toBe(1);
    for (const x of [...cc.deepMonthly, ...cc.deepQuarterly, ...cc.reportFields]) expect(count(words[2], x), x).toBe(1);
    for (const t of cc.allTasks()) expect(count(all, t.text), t.text).toBeGreaterThanOrEqual(1);
  });

  it("each section heading is on the same page as its items", () => {
    expect(words[0]).toContain("Before you start");
    expect(words[0]).toContain("Bedrooms Repeat for each bedroom");
    for (const h of ["Bathrooms", "Living and dining areas", "Hallway, stairs and outside", "Safety checks", "Restock", "Final walkthrough"]) expect(words[1]).toContain(h);
    for (const h of ["Deep clean list", "Damage, issues and low stock report", "Sign-off", "Make it yours"]) expect(words[2]).toContain(h);
  });

  it("icons: the right one on each task; all 8 safety items have the shield", () => {
    const icons = (p: number) => d.pages[p].items.filter((i): i is Extract<Item, { k: "icon" }> => i.k === "icon").map((i) => i.name);
    const want = (secs: typeof cc.page1) => secs.flatMap((s) => s.tasks.filter((t) => t.icon).map((t) => t.icon));
    // Page 1: the 3 legend icons, then the task icons in order.
    expect(icons(0)).toEqual(["camera", "shield", "star", ...want(cc.page1)]);
    expect(icons(1)).toEqual([...want(cc.page2Left), ...want([cc.safety]), ...want([cc.finalWalk])]);
    expect(cc.safety.tasks).toHaveLength(8);
    expect(cc.safety.tasks.every((t) => t.icon === "shield")).toBe(true);
  });

  it("the legionella line keeps the risk assessment wording and has no time or day figures", () => {
    const line = cc.safety.tasks.find((t) => t.text.includes("legionella"))!.text;
    expect(line).toContain("follow your legionella risk assessment");
    expect(line).not.toMatch(/\d/);
  });

  it("the disclaimer and the generator link (with a QR code) are on the last page", () => {
    expect(words[2]).toContain(cc.disclaimer);
    expect(words[2]).toContain("vaforbnb.com/free-tools/cleaning-checklist-generator");
    expect(d.pages[2].items.some((i) => i.k === "qr")).toBe(true);
    for (const p of words) expect(p).toMatch(/Page \d of 3/);
  });
});

describe("cleaning checklist editable files", () => {
  it("the Word file has every heading and task, with tick boxes", () => {
    const xml = new TextDecoder().decode(readZipEntry(checklistDocx(), "word/document.xml")!);
    for (const t of cc.allTasks()) expect(xml, t.text).toContain(t.text.replace(/&/g, "&amp;").replace(/'/g, "&apos;"));
    for (const h of ["Before you start", "Kitchen", "Bedrooms", "Bathrooms", "Safety checks", "Restock", "Final walkthrough", "Deep clean list", "Sign-off", "Make it yours"]) expect(xml).toContain(h);
    expect(count(xml, "☐")).toBeGreaterThan(70);
    expect(xml).toContain("follow your legionella risk assessment");
  });

  it("the spreadsheet is one sheet with Area, Task, Photo point, Safety, Done", () => {
    const x = checklistXlsx();
    expect(xlsxSheets(x)).toBe(1);
    const sheet = new TextDecoder().decode(readZipEntry(x, "xl/worksheets/sheet1.xml")!);
    for (const h of ["Area", "Task", "Photo point (Y/N)", "Safety (Y/N)", "Done"]) expect(sheet).toContain(`>${h}</t>`);
    expect(count(sheet, "<row ")).toBe(cc.allTasks().length + 1);
    expect(sheet).toMatch(/>Take before photos of every room as you find it<\/t><\/is><\/c><c r="C2" t="inlineStr"><is><t[^>]*>Y<\/t>/);
  });
});

describe("cleaning checklist page copy (SEO and writing checks)", () => {
  const c = record.content;
  const words = (s: string) => s.trim().split(/\s+/).length;
  it("SEO title ≤ 60 with the brand suffix; meta description ≤ 155", () => {
    expect(`${c.seoTitle} | VA for BnB`).toBe("Airbnb Cleaning Checklist (Free PDF) | VA for BnB");
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
  });
  it("the primary keyword is in the title, H1, short answer and meta description", () => {
    for (const s of [record.title, c.h1, c.shortAnswer, c.seoDescription]) expect(s.toLowerCase()).toContain("airbnb cleaning checklist");
  });
  it("the FAQ uses the six searched questions and the Google Sheets one, answers 40–80 words", () => {
    expect(c.faq.map((f) => f.q)).toEqual([
      "What should an Airbnb cleaning checklist include?",
      "How long does an Airbnb turnover clean take?",
      "What’s the difference between a turnover clean and a deep clean?",
      "How often should you deep clean a holiday let?",
      "Should my cleaner take photos after every clean?",
      "Can I edit this cleaning checklist for my property?",
      "Does the Excel version work in Google Sheets?",
    ]);
    for (const f of c.faq) {
      expect(words(f.a), f.q).toBeGreaterThanOrEqual(40);
      expect(words(f.a), f.q).toBeLessThanOrEqual(80);
    }
  });
  it("no banned wording anywhere (24/7, background checks, unsourced figures)", () => {
    const all = JSON.stringify(record) + JSON.stringify(cc.allTasks()) + cc.disclaimer;
    expect(all).not.toMatch(/24\/7|background check/i);
    expect(all).not.toMatch(/\d+\s?%/);
  });
  it("the page disclaimer matches the PDF", () => {
    expect(c.disclaimer.replace(/’/g, "'")).toBe(cc.disclaimer);
  });
});
