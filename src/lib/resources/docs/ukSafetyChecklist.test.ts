import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { pdfMeasure, renderPdf, type Item } from "@/lib/tools/print-layout";
import { pdfPages, xlsxSheets } from "../fileInfo";
import { publishProblems } from "../logic";
import { pageWords } from "../print/template";
import { emptyContent, type Resource } from "../types";
import { readZipEntry } from "../zip";
import * as us from "./ukSafetyChecklist";
import { record } from "./ukSafetyChecklist.record";
import { labelText, safetyDocx, safetyXlsx } from "./ukSafetyChecklistFiles";

const doc = () => us.layout(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })));
const count = (hay: string, needle: string) => hay.split(needle).length - 1;
const norm = (s: string) => s.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');

describe("UK safety checklist PDF", () => {
  const d = doc();
  const words = d.pages.map((p) => norm(pageWords(p)));

  it("is exactly 3 A4 portrait pages", () => {
    expect(d.pages).toHaveLength(3);
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, d);
    expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(3);
  });

  it("every item appears once, on the right page", () => {
    const pages: [us.Sec[], number][] = [[[us.fire], 0], [[us.gas, us.electrical, us.water, us.inside], 1], [[us.outside, us.guestInfo], 2]];
    for (const [secs, p] of pages) for (const s of secs) for (const it of s.items) expect(count(words[p], norm(it.text)), it.text).toBe(1);
    for (const [c] of us.logRows) expect(count(words[2], c), c).toBe(1);
  });

  it("only the six allowed items are labelled LAW", () => {
    const lawItems = us.allItems().filter((x) => x.badges.some((b) => b.k === "law")).map((x) => x.text);
    expect(lawItems).toEqual([
      "Written fire risk assessment in place, acted on, and reviewed (usually yearly and after any change)",
      "Smoke alarms fitted in line with your fire risk assessment (for example on every floor and in escape routes)",
      "Escape routes and exits clear of furniture, bikes and bins",
      "Sofas, mattresses and upholstered furniture carry permanent fire safety labels",
      "Gas safety check by a Gas Safe registered engineer every 12 months; record kept",
      "Legionella risk assessment in place and reviewed",
    ]);
    // Exact labels and notes on the items with conditions.
    const label = (start: string) => labelText(us.allItems().find((x) => x.text.startsWith(start))!.badges);
    expect(label("Smoke alarms")).toBe("LAW (as required by your fire risk assessment)");
    expect(label("Heat alarm")).toBe("GOOD PRACTICE · SCOTLAND LICENCE (in Scotland)");
    expect(label("Escape routes")).toBe("LAW (part of your fire risk assessment)");
    expect(label("Gas safety check")).toBe("LAW (if you have gas)");
    expect(label("Carbon monoxide alarm")).toBe("GOOD PRACTICE · SCOTLAND LICENCE (in Scotland)");
    expect(label("Electrical Installation")).toBe("SCOTLAND LICENCE · GOOD PRACTICE (elsewhere)");
    expect(label("Portable appliance")).toBe("SCOTLAND LICENCE · GOOD PRACTICE (elsewhere)");
    expect(label("Fire blanket")).toBe("GOOD PRACTICE (or as your fire risk assessment requires)");
    // Every badge drawn in the PDF matches the content (one LAW box per LAW badge, plus the legend's).
    const lawBoxes = d.pages.flatMap((p) => p.items).filter((x) => x.k === "text" && x.text === "LAW" && x.size < 7).length;
    expect(lawBoxes).toBe(6 + 1);
  });

  it("icons: shields and calendars on the right items; the legend is on page 1", () => {
    const icons = (p: number) => d.pages[p].items.filter((x): x is Extract<Item, { k: "icon" }> => x.k === "icon").map((x) => x.name);
    expect(icons(0)).toEqual(["shield", "calendar", ...us.fire.items.filter((x) => x.icon).map((x) => x.icon)]);
    expect(icons(1)).toEqual([us.gas, us.electrical, us.water, us.inside].flatMap((s) => s.items.filter((x) => x.icon).map((x) => x.icon)));
    for (const t of ["Labels:", "= a legal requirement", "= a condition of Scotland's short-term let licence", "= recommended, not a legal requirement", "= check at every turnover", "= has a due date (record it on page 3)"]) expect(norm(words[0])).toContain(t);
    expect(words[0]).toContain(us.warning);
  });

  it("badges stay readable in black and white: LAW filled, SCOTLAND LICENCE and GOOD PRACTICE outlined", () => {
    const rects = d.pages[0].items.filter((x): x is Extract<Item, { k: "rect" }> => x.k === "rect");
    const texts = d.pages[0].items.filter((x): x is Extract<Item, { k: "text" }> => x.k === "text");
    const near = (t: string) => {
      const tx = texts.find((x) => x.text === t)!;
      return rects.find((r) => Math.abs(r.x - (tx.x - 4)) < 0.5 && tx.y > r.y && tx.y < r.y + r.h)!;
    };
    expect(near("LAW").fill).toBeDefined();
    expect(near("SCOTLAND LICENCE").fill).toBeUndefined();
    expect(near("SCOTLAND LICENCE").stroke).toEqual([20, 33, 43]);
    expect(near("GOOD PRACTICE").fill).toBeUndefined();
  });

  it("page 3 has the dates log, actions, sign-off, the QR panel and the disclaimer with the sources line", () => {
    for (const t of ["Certificate and dates log", "Actions needed", "Sign-off", "Make it yours", "Checked 28 November 2026", "Full sources: vaforbnb.com/free-resources/uk-safety-checklist"]) expect(words[2]).toContain(t);
    expect(words[2]).toContain(norm(us.disclaimer));
    expect(d.pages[2].items.some((x) => x.k === "qr")).toBe(true);
    // No VERIFY markers ever print.
    for (const w of words) expect(w).not.toMatch(/VERIFY/);
  });
});

describe("UK safety checklist editable files", () => {
  it("Word has every section, item, label and the dates log", () => {
    const xml = new TextDecoder().decode(readZipEntry(safetyDocx(), "word/document.xml")!);
    const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/'/g, "&apos;").replace(/"/g, "&quot;");
    for (const it of us.allItems()) {
      expect(xml, it.text).toContain(esc(it.text));
      expect(xml).toContain(esc(labelText(it.badges)));
    }
    for (const [c] of us.logRows) expect(xml).toContain(esc(c));
  });
  it("the spreadsheet has the 8 columns and one row per item", () => {
    const x = safetyXlsx();
    expect(xlsxSheets(x)).toBe(1);
    const sheet = new TextDecoder().decode(readZipEntry(x, "xl/worksheets/sheet1.xml")!);
    for (const h of ["Section", "Item", "Label", "Turnover check (Y/N)", "Has due date (Y/N)", "Last done", "Next due", "Done"]) expect(sheet).toContain(`>${h}</t>`);
    expect(count(sheet, "<row ")).toBe(us.allItems().length + 1);
  });
});

describe("UK safety checklist page copy", () => {
  const c = record.content;
  const wc = (s: string) => s.trim().split(/\s+/).length;
  it("SEO title ≤ 60 with the suffix; meta ≤ 155", () => {
    expect(`${c.seoTitle} | VA for BnB`).toBe("UK Holiday Let Safety Checklist (Free PDF) | VA for BnB");
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
  });
  it("the FAQ uses the six searched questions and the Google Sheets one; answers 40–80 words", () => {
    expect(c.faq.map((f) => f.q)).toEqual([
      "What safety certificates do I need for an Airbnb in the UK?",
      "Do I need a fire risk assessment for a holiday let?",
      "Does a holiday let need a gas safety certificate?",
      "Is an EICR required for a holiday let?",
      "Do I need a carbon monoxide alarm in my Airbnb?",
      "How often should I test smoke alarms in a holiday let?",
      "Does the Excel version work in Google Sheets?",
    ]);
    for (const f of c.faq) {
      expect(wc(f.a), f.q).toBeGreaterThanOrEqual(40);
      expect(wc(f.a), f.q).toBeLessThanOrEqual(80);
    }
  });
  it("every source is https; VERIFY is cleared (confirmed 28 Nov 2026), and publishing would still be blocked by any open VERIFY item", () => {
    expect(c.sources).toHaveLength(11);
    for (const s of c.sources) expect(s.url).toMatch(/^https:\/\//);
    expect(c.verify).toEqual([]);
    expect(us.verifyItems()).toEqual([]);
    const r = { slug: record.slug, title: record.title, job: record.job, format: record.format, content: { ...emptyContent(), ...c }, files: [{ id: "f", kind: "file", formatLabel: "PDF", version: "1.0", key: "k", filename: "x.pdf", contentType: "application/pdf", size: 1, pages: 3, width: null, height: null, alt: null, sortOrder: 0, archived: false, uploadedAt: "2026-11-28T00:00:00Z", uploadedBy: "x" }] } as unknown as Resource;
    expect(publishProblems(r)).toEqual({});
    expect(publishProblems({ ...r, content: { ...r.content, verify: ["x", "y"] } }).verify).toMatch(/Confirm the 2 VERIFY items first/);
  });
  it("the corrected safety wording matches the official guidance", () => {
    const text = us.allItems().map((x) => x.text).join(" | ");
    expect(text).toContain("Hot water stored at 60°C or above at the cylinder");
    expect(text).toContain("drained, cleaned and refilled between guests");
    expect(text).not.toMatch(/around 60/);
    const hotTub = us.allItems().find((x) => x.text.startsWith("Hot tub"))!;
    expect(hotTub.badges).toEqual([{ k: "good", note: "include it in your legionella risk assessment" }]);
  });
  it("Rules Hub anchors all exist on the UK Rules Hub", async () => {
    const { rules } = await import("@/app/(pages)/uk-short-let-rules/content");
    const anchors = new Set((rules as { anchor: string }[]).map((r) => r.anchor));
    for (const a of [...c.rulesAnchors.map((x) => x.anchor), ...c.nationNotes.map((n) => n.anchor)]) expect(anchors.has(a), a).toBe(true);
  });
  it("no banned wording", () => {
    expect(JSON.stringify(record) + JSON.stringify(us.allItems())).not.toMatch(/24\/7|background check/i);
  });
});
