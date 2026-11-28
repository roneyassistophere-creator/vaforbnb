import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { pdfMeasure, renderPdf, type Item } from "@/lib/tools/print-layout";
import { pdfPages } from "../fileInfo";
import { cleanContent } from "../logic";
import { COPY_ALL_DIVIDER, copyAllText, fillIn, splitPlaceholders } from "../templates";
import { readZipEntry } from "../zip";
import * as gm from "./guestMessageTemplates";
import { record } from "./guestMessageTemplates.record";
import { layout, templatesDocx, templatesTxt } from "./guestMessageTemplatesFiles";

const doc = () => layout(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })));
const squash = (s: string) => s.replace(/\s+/g, "");

describe("the same words everywhere: page cards, PDF, Word and plain text", () => {
  const d = doc();
  const pageText = d.pages.map((p) => p.items.filter((x): x is Extract<Item, { k: "text" }> => x.k === "text").map((x) => x.text).join(" "));
  const docxXml = new TextDecoder().decode(readZipEntry(templatesDocx(), "word/document.xml")!);
  // Word: each box paragraph's runs joined, paragraphs joined with line breaks.
  const docxText = [...docxXml.matchAll(/<w:p>(.*?)<\/w:p>/g)].map((p) => [...p[1].matchAll(/<w:t xml:space="preserve">([^<]*)<\/w:t>/g)].map((t) => t[1]).join("")).join("\n").replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  const txt = new TextDecoder().decode(templatesTxt());
  const pageCards = cleanContent(record.content).templates!.messages;

  it("15 items: 10 messages and 5 replies, each ending with the sign-off", () => {
    expect(gm.messages.filter((m) => m.kind === "message")).toHaveLength(10);
    expect(gm.messages.filter((m) => m.kind === "reply")).toHaveLength(5);
    for (const m of gm.messages) expect(m.text.endsWith(gm.SIGN_OFF), m.title).toBe(true);
  });

  it("the page cards (from the admin record) are identical to the source", () => {
    expect(pageCards.map((m) => m.text)).toEqual(gm.messages.map((m) => m.text));
    expect(pageCards.map((m) => m.subject)).toEqual(gm.messages.map((m) => m.subject));
  });

  it("every message appears once in the PDF, never split across pages", () => {
    for (const m of gm.messages) {
      const pagesWith = pageText.map((t, i) => (squash(t).includes(squash(m.text)) ? i : -1)).filter((i) => i >= 0);
      expect(pagesWith, m.title).toHaveLength(1);
    }
  });

  it("every message appears once in the Word document, line for line", () => {
    for (const m of gm.messages) expect(docxText.split(m.text).length - 1, m.title).toBe(1);
  });

  it("the plain text pack has every message in order, separated by dashes", () => {
    let at = 0;
    for (const m of gm.messages) {
      const i = txt.indexOf(m.text, at);
      expect(i, m.title).toBeGreaterThan(-1);
      at = i + m.text.length;
    }
    expect(txt.split(gm.DASHES).length - 1).toBe(15);
    expect(txt).toContain("Email subject: Your stay at {Property Name} is confirmed");
    expect(txt).not.toMatch(/[’“”]/);
  });
});

describe("PDF guide", () => {
  const d = doc();
  it("is at most 10 A4 pages; page 1 has the title, how to use, the timeline strip and the copy tip; message 6 has its own page", () => {
    expect(d.pages.length).toBeLessThanOrEqual(10);
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, d);
    expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(d.pages.length);
    const p1 = d.pages[0].items.filter((x): x is Extract<Item, { k: "text" }> => x.k === "text").map((x) => x.text).join(" ");
    for (const t of [gm.title, gm.subtitle, "How to use", "When to send each message", gm.copyTip, gm.pdfNote]) expect(p1).toContain(t);
    const m6 = d.pages.findIndex((p) => p.items.some((i) => i.k === "text" && i.text === "MESSAGE 6 OF 10"));
    const labels = d.pages[m6].items.filter((i) => i.k === "text" && /^(MESSAGE \d+ OF 10|REPLY \d)$/.test(i.text));
    expect(labels).toHaveLength(1);
    const last = d.pages[d.pages.length - 1].items.filter((x): x is Extract<Item, { k: "text" }> => x.k === "text").map((x) => x.text).join(" ");
    for (const t of ["Placeholder guide", "Before you switch them on", "Make it yours", "vaforbnb.co.uk/free-tools/guest-message-generator"]) expect(last).toContain(t);
    expect(d.pages[d.pages.length - 1].items.some((i) => i.k === "qr")).toBe(true);
  });
  it("message boxes: text at least 10.5pt, placeholders bold on a tint", () => {
    const texts = d.pages.slice(1).flatMap((p) => p.items).filter((x): x is Extract<Item, { k: "text" }> => x.k === "text" && x.size === 10.5);
    expect(texts.length).toBeGreaterThan(200);
    const ph = texts.filter((t) => t.text.startsWith("{"));
    expect(ph.length).toBeGreaterThan(30);
    expect(ph.every((t) => t.style === "bold")).toBe(true);
  });
});

describe("placeholders and copying", () => {
  it("every placeholder is in the guide or is a one-off example", () => {
    const guide = new Set(gm.placeholders.flatMap((p) => p.placeholder.split(" / ")));
    const used = [...new Set(gm.messages.flatMap((m) => [...gm.placeholdersIn(m.text), ...gm.placeholdersIn(m.subject)]))];
    const missing = used.filter((p) => !guide.has(p) && !gm.oneOffPlaceholders.some((re) => re.test(p)));
    expect(missing).toEqual([]);
  });

  it("copy message 1: starts “Hi {Guest First Name},”, ends “{Company Name}”, line breaks kept", () => {
    const t = fillIn(gm.messages[0].text, {});
    expect(t.startsWith("Hi {Guest First Name},")).toBe(true);
    expect(t.endsWith("{Company Name}")).toBe(true);
    expect(t.split("\n").length).toBeGreaterThan(10);
  });

  it("filled in: Property Name “The Garden Flat” replaces every {Property Name}; clearing brings it back", () => {
    const t = fillIn(gm.messages[0].text, { "Property Name": "The Garden Flat" });
    expect(t).toContain("Thank you for booking The Garden Flat.");
    expect(t).not.toContain("{Property Name}");
    expect(fillIn(gm.messages[0].text, { "Property Name": "" })).toContain("{Property Name}");
    expect(fillIn(gm.messages[0].text, { "Property Name": "   " })).toContain("{Property Name}");
  });

  it("copy all: 15 sections in order, separated by dashes, each with its title and When line", () => {
    const all = copyAllText(gm.messages);
    const parts = all.split(`\n\n${COPY_ALL_DIVIDER}\n\n`);
    expect(parts).toHaveLength(15);
    parts.forEach((p, i) => {
      const m = gm.messages[i];
      expect(p.split("\n")[0]).toContain(m.title);
      expect(p).toContain(`${m.kind === "message" ? "When to send" : "Use when"}: ${m.when}`);
      expect(p.endsWith(m.text)).toBe(true);
    });
  });

  it("splitPlaceholders keeps nested placeholders inside their parent", () => {
    const reply4 = gm.messages.find((m) => m.title === "Extra guest or pet request")!;
    const phs = splitPlaceholders(reply4.text).filter((p) => p.placeholder);
    expect(phs.some((p) => p.text.startsWith("{Choose one:") && p.text.includes("{Extra Guest or Pet Fee, if any}"))).toBe(true);
  });
});

describe("page copy and rules", () => {
  const c = record.content;
  it("SEO, FAQ, VERIFY, related links", () => {
    expect(`${c.seoTitle} | VA for BnB`).toBe("Airbnb Message Templates (Free, Editable) | VA for BnB");
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    for (const s of [record.title.toLowerCase(), c.h1.toLowerCase(), c.shortAnswer.toLowerCase(), c.seoDescription.toLowerCase()]) expect(s).toMatch(/message templates/);
    expect(c.faq.map((f) => f.q)).toEqual([
      "What messages should I send to Airbnb guests?",
      "When should I send check-in instructions?",
      "How do I ask Airbnb guests for a review?",
      "What should an Airbnb check-out message say?",
      "Can I schedule messages on Airbnb?",
      "Can I edit these message templates?",
    ]);
    for (const f of c.faq) {
      const n = f.a.trim().split(/\s+/).length;
      expect(n, f.q).toBeGreaterThanOrEqual(40);
      expect(n, f.q).toBeLessThanOrEqual(80);
    }
    // The 2 VERIFY items were accepted by the owner on 28 November 2026.
    expect(c.verify).toEqual([]);
    expect(c.serviceLine).toContain("8am–8pm UK time, Monday to Saturday");
  });
  it("no banned words, no review incentives, no third-party software product names", () => {
    const all = JSON.stringify(record) + gm.plainTextPack();
    expect(all).not.toMatch(/24\/7|background check|guaranteed review/i);
    expect(all).not.toMatch(/\b(discount|voucher|free night|refund)\b[^.]*\breview\b/i);
    expect(all).not.toMatch(/\b(Hospitable|Guesty|Lodgify|Hostaway|Smoobu|Beds24|OwnerRez|Superhog|Autohost)\b/i);
  });
});
