import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { pdfMeasure, renderPdf, type Doc, type Item } from "@/lib/tools/print-layout";
import { pdfPages } from "../fileInfo";
import { summaryLine } from "../guide";
import { cleanContent } from "../logic";
import { nationNote } from "../packs/plan";
import { findCard } from "../rulesLink";
import { readZipEntry, zipNames } from "../zip";
import { safety as cleaningSafety, safetyText } from "./cleaningChecklist";
import { evaluate, isoFromSerial, serial, type V } from "./formulaEval";
import * as fp from "./fireSafetyPack";
import { record } from "./fireSafetyPack.record";
import { editables, layouts, monthFormula, nextDueFormula, packZip, problemFormula, readme, statusFormula } from "./fireSafetyPackFiles";

const measure = () => pdfMeasure(new jsPDF({ unit: "pt", format: "a4" }));
const L = layouts(measure(), "4 December 2026");
const words = (d: Doc) => d.pages.flatMap((p) => p.items.filter((i): i is Extract<Item, { k: "text" }> => i.k === "text").map((i) => i.text)).join(" ").replace(/\s+/g, " ");
const squash = (s: string) => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, "");
const pages = (d: Doc) => {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  renderPdf(pdf, d);
  return pdfPages(new Uint8Array(pdf.output("arraybuffer")));
};
const allText = [JSON.stringify(record.content), words(L.startHere), ...L.items.map(words), ...editables().map((f) => new TextDecoder().decode(readZipEntry(f, "word/document.xml") ?? readZipEntry(f, "xl/worksheets/sheet1.xml") ?? new Uint8Array()))].join("\n");

describe("log book formulas (today = 15 June 2026)", () => {
  const today = serial("2026-06-15");
  const sched = (freqMonths: number | "", last: string): { next: V; status: V } => {
    const cells: Record<string, V> = { D2: last ? serial(last) : "", G2: freqMonths };
    const next = evaluate(nextDueFormula(2), cells, today);
    cells.E2 = next;
    return { next: typeof next === "number" ? isoFromSerial(next) : next, status: evaluate(statusFormula(2), cells, today) };
  };
  it("Monthly, last done 1 May 2026 → 1 June 2026, Overdue", () => expect(sched(1, "2026-05-01")).toEqual({ next: "2026-06-01", status: "Overdue" }));
  it("Monthly, last done 5 June 2026 → 5 July 2026, blank", () => expect(sched(1, "2026-06-05")).toEqual({ next: "2026-07-05", status: "" }));
  it("Every 6 months, last done 20 December 2025 → 20 June 2026, Due soon", () => expect(sched(6, "2025-12-20")).toEqual({ next: "2026-06-20", status: "Due soon" }));
  it("Yearly, last done 1 July 2025 → 1 July 2026, blank (16 days away)", () => expect(sched(12, "2025-07-01")).toEqual({ next: "2026-07-01", status: "" }));
  it("At every changeover → next due blank", () => expect(sched("", "2026-06-10")).toEqual({ next: "", status: "" }));
  it("a changeover row with Escape routes clear = N → Fix before arrival", () => {
    expect(evaluate(problemFormula(2), { C2: "Y", D2: "N", E2: "Y", F2: "Y", G2: "Y" })).toBe("Fix before arrival");
    expect(evaluate(problemFormula(2), { C2: "Y", D2: "Y", E2: "Y", F2: "Y", G2: "Y" })).toBe("");
  });
  it("the schedule's frequencies are exactly the brief's, with months 1 / 6 / 12 or none", () => {
    expect(fp.schedule.map(([, f, m]) => [f, m])).toEqual([
      ["Monthly, and at every changeover", 1],
      ["Monthly", 1],
      ["At every changeover (daily where owners or staff are present)", null],
      ["Every 6 months (weekly where owners or staff are present)", 6],
      ["Regularly (GOV.UK says check gauges regularly; we suggest monthly, at the same time as the alarm test)", 1],
      ["Yearly", 12],
      ["Yearly", 12],
      ["Yearly", 12],
      ["Yearly, and after any change", 12],
      ["At end of life (typically around 10 years), or as the manufacturer says", null],
    ]);
    expect(evaluate(monthFormula(3), { A2: serial("2026-12-01") })).toBe(serial("2027-01-01"));
  });
  it("the workbook has the 6 tabs and the formulas", () => {
    const wb = editables()[3];
    const book = new TextDecoder().decode(readZipEntry(wb, "xl/workbook.xml")!);
    expect([...book.matchAll(/<sheet name="([^"]+)"/g)].map((m) => m[1])).toEqual(["How to use", "Schedule", "Changeover log", "Monthly log", "Servicing and repairs", "Incidents and false alarms"]);
    const sched = new TextDecoder().decode(readZipEntry(wb, "xl/worksheets/sheet2.xml")!);
    const xml = (f: string) => f.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    expect(sched).toContain(xml(nextDueFormula(2)));
    expect(sched).toContain(xml(statusFormula(2)));
  });
});

describe("the files", () => {
  it("sizes: the notice and furniture check 1 page, the escape plan 1 page, the log book 4, Start here 1, the risk assessment about 4 to 6", () => {
    expect(pages(L.items[1])).toBe(1);
    expect(pages(L.items[4])).toBe(1);
    expect(pages(L.items[2])).toBe(1);
    expect(pages(L.items[3])).toBe(4);
    expect(pages(L.startHere)).toBe(1);
    expect(pages(L.items[0])).toBeGreaterThanOrEqual(4);
    expect(pages(L.items[0])).toBeLessThanOrEqual(6);
  });
  it("the fire action notice: every step at 18pt or more, high contrast, the exact steps and boxes", () => {
    const n = L.items[1].pages[0].items.filter((i): i is Extract<Item, { k: "text" }> => i.k === "text");
    const stepText = n.filter((t) => t.style === "bold" && t.size >= 18).map((t) => t.text).join(" ");
    for (const st of fp.noticeSteps) for (const part of st.replace("{For flats} ", "Flats: ").split(/\{[^}]+\}/)) for (const w of part.replace(/^[.\s]+/, "").split(" ").filter(Boolean)) expect(stepText).toContain(w);
    expect(n.filter((t) => fp.noticeSteps.some((s) => s.includes(t.text.split(" ")[0])) && t.style === "bold").every((t) => t.size >= 15)).toBe(true);
    expect(words(L.items[1])).toContain(fp.noticeTitle);
    expect(squash(words(L.items[1]))).toContain(squash(fp.noticeBox));
    for (const label of ["Escape route", "Full address including postcode", "Assembly point", "Host name and contact", "Nearest exit:", "This building's fire policy"]) expect(words(L.items[1])).toContain(label);
    // Black on white (or white on black) only.
    expect(L.items[1].pages[0].items.filter((i): i is Extract<Item, { k: "text" }> => i.k === "text" && i.size >= 18).every((t) => t.color.join() === "20,33,43" || t.color.join() === "255,255,255")).toBe(true);
  });
  it("the risk assessment: the helps-you-record line, the GOV.UK line, all 8 sections and every row", () => {
    const t = squash(words(L.items[0]));
    expect(t).toContain(squash(fp.helpsRecord));
    expect(t).toContain(squash(fp.govukLine));
    for (const sec of fp.fraSections) expect(t).toContain(squash(`Section ${sec}`));
    for (const row of [...fp.fraPremisesFields, ...fp.fraHazards, ...fp.fraProtection, ...fp.fraManagement, ...fp.fraPeopleFields, fp.fraArrangements]) expect(t, row).toContain(squash(row));
  });
  it("the disclaimer is in every file; the GOV.UK line in the log book", () => {
    for (const d of [L.startHere, ...L.items]) expect(squash(words(d))).toContain(squash(fp.disclaimer));
    for (const f of editables()) {
      const x = new TextDecoder().decode(readZipEntry(f, "word/document.xml") ?? readZipEntry(f, "xl/worksheets/sheet1.xml")!);
      expect(x.replace(/&apos;/g, "'")).toContain(fp.disclaimer);
    }
    expect(squash(words(L.items[3]))).toContain(squash(fp.govukLine));
    expect(readme("4 December 2026")).toContain(fp.disclaimer);
  });
  it("the changeover card shares the Cleaning checklist's alarm and escape-route lines (one stored text)", () => {
    expect(fp.cardLines).toContain(safetyText.alarms);
    expect(fp.cardLines).toContain(safetyText.escape);
    expect(cleaningSafety.tasks.map((t) => t.text)).toEqual(expect.arrayContaining([safetyText.alarms, safetyText.escape]));
    expect(words(L.items[5])).toContain(fp.cardTitle);
  });
  it("Start here: the routine, who this fits (England scope), the nation notes from the cards with Checked [date], a QR code", () => {
    const t = squash(words(L.startHere));
    expect(t).toContain(squash(fp.fits));
    for (const st of fp.plan.stages) expect(t).toContain(squash(st.title));
    expect(t).toContain(squash(`Checked ${fp.rulesChecked}`));
    expect(t).toContain(squash(findCard("fire-risk-assessment")!.status));
    expect(t).toContain(squash(summaryLine(findCard("scotland-licence")!)));
    expect(L.startHere.pages[0].items.filter((i) => i.k === "qr")).toHaveLength(1);
  });
  it("the zip: Start here, the 6 PDFs, editable/, README; matching What's inside", () => {
    const enc = (n: string) => new TextEncoder().encode(n);
    const zip = packZip({ startHere: enc("s"), pdfs: fp.items.map((i) => enc(i.key)), editables: fp.items.map((i) => enc(i.key)) }, "4 December 2026");
    expect(zipNames(zip)).toEqual([
      "00-start-here.pdf",
      "01-fire-risk-assessment-template-v1-2.pdf",
      "02-fire-action-notice-v1-2.pdf",
      "03-fire-escape-plan-template-v1-2.pdf",
      "04-fire-safety-log-book-v1-2.pdf",
      "05-furniture-label-check-v1-2.pdf",
      "06-changeover-fire-checks-card-v1-2.pdf",
      "editable/vaforbnb-fire-risk-assessment-template-v1-2.docx",
      "editable/vaforbnb-fire-action-notice-v1-2.docx",
      "editable/vaforbnb-fire-escape-plan-template-v1-2.docx",
      "editable/vaforbnb-fire-safety-log-book-v1-2.xlsx",
      "editable/vaforbnb-furniture-label-check-v1-2.docx",
      "editable/vaforbnb-changeover-fire-checks-card-v1-2.docx",
      "README.txt",
    ]);
    const r = readme("4 December 2026");
    for (const n of zipNames(zip).filter((n) => n !== "README.txt")) expect(r).toContain(n);
    expect(record.content.pack.items.map((i) => i.files)).toEqual(fp.items.map((i) => [fp.pdfLabel(i), fp.editLabel(i)]));
    expect(record.files.map((f) => f.label).every((l) => l.length <= 30)).toBe(true);
  });
});

describe("accuracy and copy", () => {
  it("never: guests fighting a fire, a fire safety certificate, statistics, brand names, 24/7, guarantees", () => {
    expect(allText).not.toMatch(/fire safety certificate|24\/7|guarantee|\d+\s?%|background check/i);
    expect(allText).not.toMatch(/guests? (should|must|can) (use|fight)|tackle the fire|put (it|the fire) out/i);
    expect(allText).toMatch(/guests aren't expected to use them|Don't try to fight the fire/);
  });
  it("nation notes come from the live cards; Scotland and NI don't get the England and Wales opening sentence", () => {
    const n = Object.fromEntries(fp.nations.map((x) => [x.key, nationNote(x)]));
    expect(n.england.cards[0]).toMatchObject({ anchor: "fire-risk-assessment", status: findCard("fire-risk-assessment")!.status, line: summaryLine(findCard("fire-risk-assessment")!) });
    expect(n.england.extra[0].source).toBe("GOV.UK, section 156 of the Building Safety Act 2022");
    expect(n.london).toMatchObject({ cards: n.england.cards, extra: n.england.extra });
    expect(n.scotland.cards.map((c) => c.anchor)).toEqual(["scotland-licence"]);
    expect(n.scotland.brief.map((c) => [c.anchor, c.line])).toEqual([["fire-risk-assessment", ""]]);
    expect(n.wales.external[0].href).toBe("https://www.gov.wales/make-your-guest-accommodation-safe-fire");
    expect(n.ni.cards).toEqual([]);
    expect(n.ni.brief.map((c) => c.anchor)).toEqual(["fire-risk-assessment"]);
    // A changed card changes the note.
    const changed = nationNote({ ...fp.nations[0], cards: ["gas-safety"] });
    expect(changed.cards[0].status).toBe(findCard("gas-safety")!.status);
  });
  it("record: SEO, FAQ 40–80 words, related, settings; the routine's 7 steps", () => {
    const c = record.content;
    expect(`${c.seoTitle} | VA for BnB`).toBe("Holiday Let Fire Risk Assessment Template | VA for BnB");
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    expect(c.faq.map((f) => f.q)).toEqual(["Can I do my own fire risk assessment for a holiday let?", "What should a holiday let fire risk assessment include?", "What smoke alarms does a holiday let need?", "Do I need a fire extinguisher in my holiday let?", "Do I need emergency lighting in a holiday let?", "What should a fire action notice say?", "Does the fire safety log book work in Google Sheets?"]);
    for (const f of c.faq) {
      const n = f.a.split(/\s+/).length;
      expect(n, f.q).toBeGreaterThanOrEqual(40);
      expect(n, f.q).toBeLessThanOrEqual(80);
    }
    expect([c.relatedTool, ...c.alsoTools]).toEqual(["uk-short-let-compliance-checker", "holiday-let-certificate-reminders", "welcome-guide-builder"]);
    expect(record).toMatchObject({ job: "legal", format: "pack", menuColumn: "sheets" });
    expect(cleanContent(c).pack!.plan!.stages.map((s) => s.steps.map((x) => x.refs[0]))).toEqual([["item:a", "item:b", "item:c", "item:e", "tool:holiday-let-certificate-reminders"], ["item:f"], ["item:d"]]);
    expect(c.rulesAnchors.map((a) => a.anchor)).toEqual(["fire-risk-assessment", "smoke-co-alarms", "furniture-fire-safety", "gas-safety", "scotland-licence"]);
    expect(findCard("smoke-co-alarms")!.a).toContain("Carbon monoxide detectors should be provided");
  });
});
