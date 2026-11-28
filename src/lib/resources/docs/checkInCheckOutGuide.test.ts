import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { pdfMeasure, renderPdf, type Item } from "@/lib/tools/print-layout";
import { pdfPages } from "../fileInfo";
import { guideText, readingMinutes, templatesFor, wordCount } from "../guide";
import { cleanContent } from "../logic";
import { findCard } from "../rulesLink";
import { readZipEntry } from "../zip";
import * as cg from "./checkInCheckOutGuide";
import { record } from "./checkInCheckOutGuide.record";
import { layout, planDocx } from "./checkInCheckOutGuideFiles";
import { record as messages } from "./guestMessageTemplates.record";

const doc = () => layout(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })));
const texts = (p: { items: Item[] }) => p.items.filter((x): x is Extract<Item, { k: "text" }> => x.k === "text");
const pageText = (p: { items: Item[] }) => texts(p).map((t) => t.text).join(" ");
const squash = (s: string) => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, "");
const docxText = () =>
  [...new TextDecoder().decode(readZipEntry(planDocx(), "word/document.xml")!).matchAll(/<w:t xml:space="preserve">([^<]*)<\/w:t>/g)]
    .map((t) => t[1])
    .join("\n")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
const guide = cleanContent(record.content).guide!;
const shared = { [cg.MESSAGES]: cleanContent(messages.content).templates };

describe("the guide on the page", () => {
  it("9 sections in the brief's order, with key takeaways", () => {
    expect(guide.sections.map((s) => s.title)).toEqual([
      "Set your check-in and check-out times",
      "Choose how guests get in",
      "Write check-in instructions that work",
      "Keep a guest register",
      "Plan for arrival problems",
      "Early check-in and late check-out",
      "Make check-out easy",
      "After check-out: the handover to your cleaner",
      "Your check-in and check-out checklist",
    ]);
    expect(guide.takeaways).toHaveLength(5);
    expect(new Set(guide.sections.map((s) => s.id)).size).toBe(9);
  });
  it("uses every guide block: steps, compare, problems, do/don't, plan it, checklist, callout, tips, templates, rule", () => {
    const kinds = new Set(guide.sections.flatMap((s) => s.items.map((i) => i.k)));
    for (const k of ["text", "steps", "tip", "compare", "problems", "dodont", "plan", "checklist", "callout", "templates", "rule", "link"]) expect(kinds.has(k as never), k).toBe(true);
  });
  it("shared template cards are the Guest message templates resource's stored text, not a copy", () => {
    const items = guide.sections.flatMap((s) => s.items).filter((i) => i.k === "templates");
    expect(items.flatMap((i) => i.refs)).toEqual(["message-6", "reply-1", "reply-2", "message-8", "message-9"]);
    const got = items.flatMap((i) => templatesFor(i, shared)).map((m) => [m.kind, m.number, m.title]);
    expect(got).toEqual([["message", 6, "Check-in instructions"], ["reply", 1, "Early check-in request"], ["reply", 2, "Late check-out request"], ["message", 8, "Check-out reminder"], ["message", 9, "Check-out morning"]]);
    const m6 = templatesFor(items[0], shared)[0];
    expect(JSON.stringify(record.content)).not.toContain(m6.text.slice(0, 60));
    // A change to the stored text shows in the guide.
    const edited = structuredClone(shared);
    edited[cg.MESSAGES]!.messages.find((m) => m.kind === "message" && m.number === 6)!.text = "Changed in admin";
    expect(templatesFor(items[0], edited)[0].text).toBe("Changed in admin");
  });
  it("the guest register section is the Rules Hub card", () => {
    const rule = guide.sections[3].items[0];
    expect(rule).toMatchObject({ k: "rule", resource: "guest-register" });
    expect(findCard("guest-register")!.status).toBe("Law now · often missed");
  });
  it("reading time: the article's words at 200 a minute", () => {
    const words = wordCount(guideText(guide, shared, [record.content.shortAnswer]));
    expect(words).toBeGreaterThan(1500);
    expect(readingMinutes(words)).toBe(Math.ceil(words / 200));
    expect(readingMinutes(199)).toBe(1);
    expect(readingMinutes(201)).toBe(2);
  });
});

describe("the PDF workbook and the editable plan", () => {
  const d = doc();
  it("exactly 4 pages, with the brief's content on each", () => {
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, d);
    expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(4);
    const [p1, p2, p3, p4] = d.pages.map(pageText);
    for (const t of ["Check-in and check-out guide", cg.subtitle, "Key takeaways", "1. Set your check-in and check-out times", "2. Choose how guests get in", "Key collection from a local business or"]) expect(p1).toContain(t);
    for (const t of ["3. Write check-in instructions that work", "4. Keep a guest register", "5. Plan for arrival problems", "Lost key or fob"]) expect(p2).toContain(t);
    expect(squash(p2)).toContain(squash(cg.messagesLine));
    for (const t of ["6. Early check-in and late check-out", "7. Make check-out easy", "Don't"]) expect(p3).toContain(t);
    for (const t of ["8. After check-out: the handover to your cleaner", "9. Your check-in and check-out checklist", "Make it yours"]) expect(p4).toContain(t);
    expect(squash(p4)).toContain(squash(cg.disclaimer));
    expect(d.pages[3].items.some((i) => i.k === "qr")).toBe(true);
  });
  it("the guest register summary matches the Rules Hub card, with its last-checked date", () => {
    const card = findCard("guest-register")!;
    const p2 = squash(pageText(d.pages[1]));
    expect(p2).toContain(squash(card.a));
    for (const t of card.todo) expect(p2).toContain(squash(t));
    expect(p2).toContain(squash(`Last checked ${cg.rulesChecked}`));
  });
  it("every Plan it box is in the PDF and the editable plan; the plan has the section 9 checklist", () => {
    const pdf = d.pages.map(pageText).join(" ");
    const docx = docxText();
    const pageFields = guide.sections.flatMap((s) => s.items.filter((i) => i.k === "plan").flatMap((i) => i.items));
    expect(pageFields).toEqual(Object.values(cg.plans).flat());
    for (const f of pageFields) {
      expect(pdf, f).toContain(f);
      expect(docx, f).toContain(f);
    }
    for (const t of cg.summary) expect(docx).toContain(t);
    expect(new TextDecoder().decode(readZipEntry(planDocx(), "word/document.xml")!)).not.toContain('w:type="page"');
  });
  it("the message templates aren't printed in full", () => {
    const pdf = d.pages.map(pageText).join(" ");
    const m6 = cleanContent(messages.content).templates!.messages.find((m) => m.kind === "message" && m.number === 6)!;
    expect(pdf).not.toContain(m6.text.split("\n")[2]);
  });
});

describe("accuracy rules", () => {
  const all = [guideText(guide, shared, [record.content.shortAnswer]), JSON.stringify(record.content), doc().pages.map(pageText).join(" "), docxText()].join("\n");
  it("no codes printed, no 24/7, no unsourced statistics", () => {
    expect(all).not.toMatch(/\b(code|pin|keypad|key safe)\b[^\n]{0,24}\d{4,}/i);
    expect(all).not.toMatch(/24\/7|24 hours a day|\d+\s?%|\b\d+ (in|out of) \d+\b/i);
  });
  it("no brand names for locks, key safes or booking software", () => {
    expect(all).not.toMatch(/\b(Yale|Master ?Lock|Nuki|igloohome|KeyNest|Keycafe|Schlage|August|Ring|Hostaway|Guesty|Hospitable|Smoobu|Lodgify|Hostfully|Airbnb Smart Lock)\b/);
  });
  it("Airbnb policy is attributed (“Airbnb asks…”), and check-out asks for four tasks at most", () => {
    expect(cg.text.checkout).toContain("Airbnb asks hosts");
    expect(cg.checkoutDo).toHaveLength(4);
    expect(cg.plans.checkout.filter((f) => f.startsWith("Check-out task"))).toHaveLength(4);
  });
});

describe("page copy", () => {
  const c = record.content;
  it("SEO, FAQ, related", () => {
    expect(`${c.seoTitle} | VA for BnB`).toBe("Airbnb Check-In Instructions & Check-Out Guide | VA for BnB");
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    expect(c.h1.toLowerCase()).toContain("airbnb check-in instructions");
    expect(c.shortAnswer.toLowerCase()).toContain("airbnb check-in instructions");
    expect(c.faq.map((f) => f.q)).toEqual(["What should Airbnb check-in instructions include?", "What time should check-in and check-out be?", "Is self check-in better than meeting guests?", "Should I offer early check-in or late check-out?", "What should guests do before checking out?", "What do I do if a guest can’t get in?"]);
    for (const f of c.faq) {
      const n = f.a.trim().split(/\s+/).length;
      expect(n, f.q).toBeGreaterThanOrEqual(40);
      expect(n, f.q).toBeLessThanOrEqual(80);
    }
    expect([c.relatedTool, ...c.alsoTools]).toEqual(["guest-message-generator", "guest-register-template", "cleaning-checklist-generator"]);
    expect(c.relatedService).toBe("guest");
    expect(c.rulesAnchors.map((a) => a.anchor)).toEqual(["guest-register", "all-in-pricing"]);
    expect(record.menuOrder).toBe(4);
    expect(record.format).toBe("guide");
  });
});
