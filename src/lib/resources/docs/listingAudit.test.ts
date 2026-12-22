import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { model as ai, limits } from "@/data/aiReadiness";
import { rules as titleRules } from "@/data/titleChecker";
import { pdfMeasure, renderPdf, type Item } from "@/lib/tools/print-layout";
import { pdfPages } from "../fileInfo";
import { readZipEntry } from "../zip";
import * as la from "./listingAudit";
import { record } from "./listingAudit.record";
import { auditDocx, auditXlsx } from "./listingAuditFiles";
import { listingAdvice } from "./ukHostGuidebook";

const doc = la.layout(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })));
/** The PDF prints straight quotes. */
const flat = (s: string) => s.replace(/\s/g, "").replace(/[‘’]/g, "'");
const text = flat(doc.pages.flatMap((p) => p.items.filter((i): i is Extract<Item, { k: "text" }> => i.k === "text").map((i) => i.text)).join(" "));
const unxml = (s: string) => s.replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

describe("listing audit checklist", () => {
  it("exactly 3 A4 pages: every check, every guest type, the fixes, the scorer's QR code and the search note", () => {
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, doc);
    expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(3);
    for (const c of la.allChecks()) expect(text, c.text).toContain(flat(c.text));
    for (const r of la.whoRows) expect(text).toContain(flat(r[1]));
    for (const t of [...la.fields, ...la.resultFields, ...la.fixHead, la.search.text, la.disclaimer, listingAdvice.twoReaders]) expect(text).toContain(flat(t));
    expect(doc.pages[2].items.some((i) => i.k === "qr")).toBe(true);
    expect(doc.pages[2].items.some((i) => i.k === "link" && i.url === la.search.href)).toBe(true);
  });
  it("shares the guidebook's advice, the scorer's model and the title checker's rules (one source)", () => {
    const all = la.allChecks().map((c) => c.text);
    for (const t of [...listingAdvice.title.slice(0, 3), ...listingAdvice.description, ...listingAdvice.photos, listingAdvice.amenities[0]]) expect(all).toContain(t);
    for (const a of [ai.fixes.A.type.action, ai.fixes.B.action, ai.fixes.C.phrases.action, ai.fixes.H.honest.action, ai.fixes.G.beds.action]) expect(all).toContain(a);
    for (const v of ai.vague) expect(all.join(" ")).toContain(`‘${v.term}’`);
    for (const c of titleRules.checks.filter((c) => c.kind === "fix" && c.id !== "length")) expect(all.join(" ").toLowerCase()).toContain(c.name.toLowerCase());
    expect(la.whoRows.map((r) => r[0])).toEqual(ai.guestTypes.map((g) => g.label));
    expect(la.search).toBe(listingAdvice.search);
  });
  it("doesn't print the unconfirmed platform character limits", () => {
    expect(text).not.toContain(`${limits.title}characters`);
    expect(text).not.toContain(`${limits.sections[0].limit}characters`);
  });
  it("the Word and Excel versions have every check and guest type", () => {
    const docx = unxml(new TextDecoder().decode(readZipEntry(auditDocx(), "word/document.xml")!));
    const book = auditXlsx();
    const sheet1 = unxml(new TextDecoder().decode(readZipEntry(book, "xl/worksheets/sheet1.xml")!));
    const sheet2 = unxml(new TextDecoder().decode(readZipEntry(book, "xl/worksheets/sheet2.xml")!));
    for (const c of la.allChecks()) {
      expect(docx, c.text).toContain(c.text);
      expect(sheet1, c.text).toContain(c.text);
    }
    for (const r of la.whoRows) {
      expect(docx).toContain(r[1]);
      expect(sheet2).toContain(r[1]);
    }
    expect(sheet1).toContain('"Yes,To fix"');
  });
  it("copy: SEO, FAQ 40–80 words, no statistics, ranking promises or banned phrases", () => {
    const c = record.content;
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    for (const f of c.faq) {
      const n = f.a.split(/\s+/).length;
      expect(n, f.q).toBeGreaterThanOrEqual(40);
      expect(n, f.q).toBeLessThanOrEqual(80);
    }
    const all = JSON.stringify(c) + text;
    expect(all).not.toMatch(/£\s?\d|\d+\s?%|24\/7|guarantee|background check|vaforbnb\.co\.uk/i);
    expect(c.faq.find((f) => /ranked/.test(f.q))!.a).toMatch(/^We can't promise that/);
    expect(record).toMatchObject({ job: "bookings", format: "pdf", menuColumn: null, title: "Listing audit checklist (AI-ready)" });
    expect(c.sources).toEqual([{ title: "How Airbnb search results work (Airbnb Help Centre)", url: "https://www.airbnb.co.uk/help/article/39" }]);
  });
});
