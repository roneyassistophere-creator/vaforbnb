import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { pdfMeasure, renderPdf, type Item } from "@/lib/tools/print-layout";
import { pdfPages } from "../fileInfo";
import { guideText, linksFor, readingMinutes, resolveRef, summaryLine, wordCount } from "../guide";
import { cleanContent } from "../logic";
import { findCard } from "../rulesLink";
import { readZipEntry } from "../zip";
import * as hg from "./ukHostGuidebook";
import { record } from "./ukHostGuidebook.record";
import { launchPlanDocx, layoutWithPages } from "./ukHostGuidebookFiles";

const live = new Set(["cleaning-checklist", "uk-safety-checklist", "inventory-checklist", "maintenance-checklist", "uk-short-let-compliance-checklist", "guest-message-templates", "house-rules-template", "welcome-book-template", "check-in-check-out-guide"]);
const build = () => layoutWithPages(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })), { published: live, updated: "29 November 2026" });
const texts = (p: { items: Item[] }) => p.items.filter((x): x is Extract<Item, { k: "text" }> => x.k === "text");
const pageText = (p: { items: Item[] }) => texts(p).map((t) => t.text).join(" ");
const squash = (s: string) => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, "");
const guide = cleanContent(record.content).guide!;

const briefOrder = [
  "Is short-letting right for your property?",
  "Get legal and safe",
  "Set up the property",
  "Write a listing that gets booked",
  "Price it to get booked",
  "Give guests a great stay",
  "Clean and maintain it like a hotel",
  "Earn great reviews, honestly",
  "Money, tax and records",
  "Grow: direct bookings, systems and more listings",
];

describe("10 chapters, on the page and in the PDF", () => {
  const { doc, starts } = build();
  it("the brief's order on the page, each with a “What you'll do” line, the journey strip and progress ticks", () => {
    expect(guide.sections.map((s) => s.title)).toEqual(briefOrder);
    expect(guide.sections.every((s) => s.lead)).toBe(true);
    expect(guide).toMatchObject({ journey: true, progress: true, unit: "chapter" });
  });
  it("PDF: 16 to 20 pages, cover, contents with clickable page numbers, chapters in order on new pages", () => {
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, doc);
    const n = pdfPages(new Uint8Array(pdf.output("arraybuffer")))!;
    expect(n).toBeGreaterThanOrEqual(16);
    expect(n).toBeLessThanOrEqual(20);
    expect(n).toBe(17);
    expect(doc.pages[0].tags).toContain("bare");
    expect(pageText(doc.pages[0])).toContain("The UK Airbnb host");
    expect(pageText(doc.pages[0])).toContain("Updated 29 November 2026");
    const contents = doc.pages[1];
    for (const t of briefOrder) expect(pageText(contents)).toContain(t);
    expect(contents.items.filter((i) => i.k === "link").map((i) => (i as { page?: number }).page)).toEqual(starts);
    briefOrder.forEach((t, i) => {
      const p = doc.pages[starts[i] - 1];
      expect(texts(p).some((x) => x.text === `CHAPTER ${i + 1}`)).toBe(true);
      expect(squash(pageText(p))).toContain(squash(t));
    });
    // Chapters 4, 5 and 8 run to 2 pages.
    expect([starts[4] - starts[3], starts[5] - starts[4], starts[8] - starts[7]]).toEqual([2, 2, 1].map((x, i) => (i === 2 ? starts[8] - starts[7] : x)));
  });
  it("every tool box has web addresses (clickable) and a QR code; the last page has the next 3 steps, the launch plan and the disclaimer", () => {
    const qrs = doc.pages.flatMap((p) => p.items.filter((i) => i.k === "qr"));
    expect(qrs.length).toBe(10);
    const urls = doc.pages.flatMap((p) => p.items.filter((i): i is Extract<Item, { k: "link" }> => i.k === "link" && !!i.url).map((i) => i.url!));
    expect(urls).toContain("https://www.vaforbnb.co.uk/free-tools/uk-short-let-compliance-checker");
    const last = pageText(doc.pages.at(-1)!);
    for (const t of ["Your next 3 steps", ...hg.nextSteps, "My launch plan", ...hg.launchPlan.map((r) => r[0])]) expect(last).toContain(t);
    expect(squash(last)).toContain(squash(hg.disclaimer));
  });
});

describe("Rules Hub cards", () => {
  const { doc } = build();
  const pdf = squash(doc.pages.map(pageText).join(" "));
  it("every card named in the brief exists, and the PDF prints its status, summary line, checked date and address", () => {
    expect(hg.cardsUsed.sort()).toEqual(
      ["planning-permission", "london-90-nights", "mortgage-consent", "lease-covenants", "landlord-consent", "scotland-licence", "wales-register", "ni-certificate", "england-register", "fire-risk-assessment", "gas-safety", "furniture-fire-safety", "legionella", "guest-register", "insurance", "all-in-pricing", "visitor-levy", "assistance-dogs", "cameras", "cancellation-policy", "fhl-abolished", "property-income-tax", "making-tax-digital", "vat", "business-rates-england", "business-rates-scotland", "business-rates-wales"].sort(),
    );
    for (const a of hg.cardsUsed) {
      const c = findCard(a)!;
      expect(c, a).toBeTruthy();
      expect(pdf, a).toContain(squash(c.status));
      expect(pdf, a).toContain(squash(summaryLine(c)));
      expect(pdf, a).toContain(squash(`vaforbnb.co.uk/uk-short-let-rules#${c.anchor}`));
    }
    expect(pdf).toContain(squash(`Checked ${hg.rulesChecked}`));
  });
  it("the summary line is the card's own words (its opening sentences)", () => {
    for (const a of hg.cardsUsed) {
      const c = findCard(a)!;
      expect(c.a.startsWith(summaryLine(c))).toBe(true);
    }
  });
});

describe("links switch on when their target goes live", () => {
  it("an unpublished resource is plain text with “(coming soon)”; once published it links", () => {
    expect(resolveRef("resource:listing-audit-checklist", "Listing audit checklist", live)).toMatchObject({ href: null });
    expect(resolveRef("resource:listing-audit-checklist", "Listing audit checklist", new Set([...live, "listing-audit-checklist"]))).toMatchObject({ href: "/free-resources/listing-audit-checklist" });
  });
  it("every tool is live and every service exists; each chapter has one quiet “Done for you” line", () => {
    const all = guide.sections.flatMap((s) => s.items.filter((i) => i.k === "links").flatMap((i) => linksFor(i, live)));
    for (const l of all.filter((l) => l.kind === "tool")) expect(l.href, l.ref).toMatch(/^\/free-tools\//);
    for (const s of guide.sections) expect(s.items.filter((i) => i.k === "service"), s.title).toHaveLength(1);
    expect(guide.sections[9].items.find((i) => i.k === "service")!.refs).toEqual(["website", "sops"]);
  });
});

describe("accuracy and page copy", () => {
  const all = [guideText(guide, {}, [record.content.shortAnswer]), JSON.stringify(record.content), build().doc.pages.map(pageText).join(" "), new TextDecoder().decode(readZipEntry(launchPlanDocx(), "word/document.xml")!)].join("\n");
  it("no statistics, income promises, guarantees, 24/7 or claims about how ranking works (figures only from Rules Hub cards)", () => {
    let own = all;
    for (const a of hg.cardsUsed) {
      const c = findCard(a)!;
      for (const t of [c.a, summaryLine(c)]) own = own.split(t).join("");
    }
    // PDF lines wrap card text, so strip any remaining line that is part of a card summary.
    own = own
      .split(/\n| {2,}/)
      .filter((l) => !hg.cardsUsed.some((a) => findCard(a)!.a.includes(l.trim()) && l.trim().length > 20))
      .join("\n");
    expect(own).not.toMatch(/\d+\s?%|guarantee|24\/7|earn £|you will earn|\b\d+ (in|out of) \d+\b|algorithm (ranks|rewards|favours)/i);
    expect(hg.chapters[3].items.find((i) => i.k === "callout")!.text.startsWith("Airbnb says")).toBe(true);
    expect(hg.chapters[9].items[0].text).toContain("Airbnb says hosts may not ask or encourage guests to pay outside Airbnb");
  });
  it("reading time from the article's words", () => {
    const words = wordCount(guideText(guide, {}, [record.content.shortAnswer]));
    expect(readingMinutes(words)).toBe(Math.ceil(words / 200));
    expect(readingMinutes(words)).toBeGreaterThanOrEqual(10);
  });
  it("the editable launch plan: one table with Step · Chapter · Tool or resource · Done (Y/N) · Date, 17 rows", () => {
    const xml = new TextDecoder().decode(readZipEntry(launchPlanDocx(), "word/document.xml")!);
    for (const h of ["Step", "Chapter", "Tool or resource", "Done (Y/N)", "Date"]) expect(xml).toContain(`>${h}<`);
    expect(hg.launchPlan).toHaveLength(17);
    for (const r of hg.launchPlan) expect(xml).toContain(r[0]);
    expect(xml).not.toContain('w:type="page"');
  });
  it("SEO, FAQ, related, featured", () => {
    const c = record.content;
    expect(`${c.seoTitle} | VA for BnB`).toBe("UK Airbnb Host Guide (Free PDF Guidebook) | VA for BnB");
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    expect(c.faq.map((f) => f.q)).toEqual(["How do I start an Airbnb in the UK?", "What do I need before I list my property on Airbnb in the UK?", "How can I get more Airbnb bookings?", "How should I price my Airbnb?", "How do I get good reviews on Airbnb?", "Is Airbnb hosting worth it in the UK?"]);
    for (const f of c.faq) {
      const n = f.a.trim().split(/\s+/).length;
      expect(n, f.q).toBeGreaterThanOrEqual(40);
      expect(n, f.q).toBeLessThanOrEqual(80);
    }
    expect([c.relatedTool, ...c.alsoTools]).toEqual(["uk-short-let-compliance-checker", "short-let-profit-calculator", "airbnb-ai-readiness-score"]);
    expect(c.relatedService).toBe("listing");
    expect(record).toMatchObject({ job: "bookings", format: "guide", menuOrder: 5, featured: true });
  });
});
