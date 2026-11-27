import { readFileSync } from "node:fs";
import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { figuresSeed } from "@/data/figures.seed";
import type { Figures } from "../figures";
import { needsUnicode, pageText, pdfMeasure, registerFont, renderPdf } from "../print-layout";
import { buildChecklist, emptyEdits, exampleSetup, readContent, type Library } from ".";
import { layoutChecklist } from "./layout";

const figures: Figures = Object.fromEntries(figuresSeed.map((f) => [f.key, f]));
const lib = readContent(figures);
const setup = exampleSetup(lib);
const measure = pdfMeasure(new jsPDF({ unit: "pt", format: "a4" }));

describe("printable checklist", () => {
  const list = buildChecklist(setup, lib);
  const edits = { ...emptyEdits(), quirks: "Tumble dryer filter is behind the panel" };
  const doc = layoutChecklist(list, setup, edits, lib, measure, { onePagePerArea: false });
  it("A4, header fields, photo naming, quirks, sign-off and page numbers; body at least 11pt", () => {
    expect(doc.size.name).toBe("A4");
    const first = pageText(doc.pages[0]);
    expect(first).toContain("Canal View Flat");
    expect(first).toContain("Cleaner:");
    expect(first).toContain("Photo names: [YYYY-MM-DD]_[property]_[room]_[before|after]");
    expect(first).toContain("Tumble dryer filter is behind the panel");
    const last = pageText(doc.pages[doc.pages.length - 1]);
    expect(last).toContain("Clean completed to standard:");
    expect(last).toContain(`${doc.pages.length} of ${doc.pages.length}`);
    const taskSizes = doc.pages.flatMap((p) => p.items.filter((i) => i.k === "text" && i.text === list.sections[1].items[0].text)).map((i) => (i as { size: number }).size);
    expect(Math.min(...taskSizes)).toBeGreaterThanOrEqual(11);
    expect(doc.pages.some((p) => p.items.some((i) => i.k === "icon" && i.name === "camera"))).toBe(true);
    expect(doc.pages.some((p) => p.items.some((i) => i.k === "icon" && i.name === "shield"))).toBe(true);
  });
  it("one page per area adds pages", () => {
    const per = layoutChecklist(list, setup, edits, lib, measure, { onePagePerArea: true });
    expect(per.pages.length).toBeGreaterThan(doc.pages.length);
    expect(per.pages.length).toBeGreaterThanOrEqual(list.sections.length);
  });
  it("renders a real PDF with real text", () => {
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, doc);
    const out = pdf.output();
    expect(out.startsWith("%PDF")).toBe(true);
    expect(out).toContain("Canal View Flat");
  });
});

describe("a Polish checklist uses the embedded Unicode font", () => {
  it("needs Unicode, and renders with Noto Sans", () => {
    const pl: Library = { ...lib, languages: lib.languages.map((l) => ({ ...l, approved: true })) };
    const s = { ...setup, language: "pl" };
    const list = buildChecklist(s, pl);
    const text = list.sections.flatMap((x) => [x.title, ...x.items.map((i) => i.text)]).join(" ");
    expect(needsUnicode(text)).toBe(true);
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    registerFont(pdf, "NotoSans", readFileSync("public/fonts/NotoSans-Regular.ttf").toString("base64"), readFileSync("public/fonts/NotoSans-Bold.ttf").toString("base64"));
    const alias = { helvetica: "NotoSans" };
    const doc = layoutChecklist(list, s, emptyEdits(), pl, pdfMeasure(pdf, alias), { onePagePerArea: false });
    expect(pageText(doc.pages[0])).toContain("Data:");
    renderPdf(pdf, doc, alias);
    const out = pdf.output();
    expect(out).toContain("/FontName /NotoSans");
    expect(pdf.getNumberOfPages()).toBe(doc.pages.length);
  });
});
