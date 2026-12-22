import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { toolBySlug } from "@/content/tools/catalog";
import { resourceSeed } from "@/data/resources.seed";
import { pdfMeasure, renderPdf, type Item } from "@/lib/tools/print-layout";
import { pdfPages } from "../fileInfo";
import { findCard, hubAnchors } from "../rulesLink";
import { readZipEntry } from "../zip";
import * as tx from "./taxYearRecords";
import { record } from "./taxYearRecords.record";
import { taxYearDocx, taxYearXlsx } from "./taxYearRecordsFiles";
import { cardsUsed, chapters, moneySteps } from "./ukHostGuidebook";

const doc = tx.layout(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })));
const flat = (s: string) => s.replace(/\s/g, "").replace(/[‘’]/g, "'");
const text = flat(doc.pages.flatMap((p) => p.items.filter((i): i is Extract<Item, { k: "text" }> => i.k === "text").map((i) => i.text)).join(" "));
const unxml = (s: string) => s.replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

describe("tax year records checklist", () => {
  it("exactly 2 A4 pages: every task, every Rules Hub line with its link", () => {
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, doc);
    expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(2);
    for (const t of tx.allTasks()) expect(text, t.text).toContain(flat(t.text));
    for (const t of [tx.how, tx.disclaimer, tx.rulesTitle, tx.rulesLead, ...tx.fields]) expect(text).toContain(flat(t));
    const links = doc.pages[1].items.filter((i) => i.k === "link").map((i) => (i as { url: string }).url);
    for (const l of tx.rulesLines()) {
      expect(text).toContain(flat(l.q));
      expect(text).toContain(flat(l.status));
      expect(links).toContain(tx.rulesUrl(l.anchor));
    }
  });
  it("one source: the guidebook's money steps and cards, the Rules Hub cards' own to-dos", () => {
    const all = tx.allTasks().map((t) => t.text).join(" ");
    for (const s of moneySteps) expect(all).toContain(s);
    const money = chapters.find((c) => c.id === "money-and-tax")!;
    expect(money.items.some((i) => i.k === "steps" && JSON.stringify(i).includes(moneySteps[0]))).toBe(true);
    for (const a of tx.cards) expect(cardsUsed).toContain(a);
    for (const todo of [...findCard("vat")!.todo, ...findCard("making-tax-digital")!.todo, findCard("fhl-abolished")!.todo[0]]) expect(all).toContain(todo);
    expect(findCard("property-income-tax")!.a).toContain("From 6 April 2027");
  });
  it("tracks every card it prints", () => {
    const anchors = hubAnchors();
    expect(record.trackRules).toBe(true);
    expect(record.content.rulesAnchors.map((a) => a.anchor)).toEqual(tx.cards);
    for (const a of tx.cards) expect(anchors.has(a), a).toBe(true);
  });
  it("every tool and resource it names exists, under its own name", () => {
    const names = [...new Set(tx.allTasks().flatMap((t) => t.text.match(/Use: (.*)\.$/)?.[1].split(", ") ?? []))];
    const known = new Set([...resourceSeed.map((r) => r.title), ...["holiday-let-business-rates-checker", "short-let-profit-calculator"].map((s) => toolBySlug(s)!.name)]);
    expect(names.length).toBe(4);
    for (const n of names) expect(known.has(n), n).toBe(true);
    for (const s of [record.content.relatedTool, ...record.content.alsoTools]) expect(toolBySlug(s), s).toBeTruthy();
  });
  it("the Word and Excel versions have every task; Word has the Rules Hub lines", () => {
    const docx = unxml(new TextDecoder().decode(readZipEntry(taxYearDocx(), "word/document.xml")!));
    const xlsx = unxml(new TextDecoder().decode(readZipEntry(taxYearXlsx(), "xl/worksheets/sheet1.xml")!));
    for (const t of tx.allTasks()) {
      expect(docx, t.text).toContain(t.text);
      expect(xlsx, t.text).toContain(t.text);
    }
    for (const l of tx.rulesLines()) expect(docx).toContain(l.q);
  });
  it("copy: SEO, FAQ 40–80 words, sourced dates, no figures, statistics or banned phrases", () => {
    const c = record.content;
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    expect(c.faq).toHaveLength(5);
    for (const f of c.faq) {
      const n = f.a.split(/\s+/).length;
      expect(n, f.q).toBeGreaterThanOrEqual(40);
      expect(n, f.q).toBeLessThanOrEqual(80);
    }
    for (const s of tx.sources) expect(s.url).toMatch(/^https:\/\/www\.gov\.uk\//);
    const own = JSON.stringify({ ...c, sources: [] }) + text;
    expect(own).not.toMatch(/£\s?\d|\d+\s?%|24\/7|guarantee|background check|compliant|you're covered|vaforbnb\.co\.uk/i);
    expect(record).toMatchObject({ job: "numbers", format: "pdf", menuColumn: null });
  });
});
