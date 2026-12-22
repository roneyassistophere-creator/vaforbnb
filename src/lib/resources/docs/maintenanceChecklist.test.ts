import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { pdfMeasure, renderPdf, type Item } from "@/lib/tools/print-layout";
import { pdfPages } from "../fileInfo";
import { pageWords } from "../print/template";
import { readZipEntry } from "../zip";
import { evaluate, isoFromSerial, serial } from "./formulaEval";
import * as mc from "./maintenanceChecklist";
import { record } from "./maintenanceChecklist.record";
import { costTotalFormula, guestTotalFormula, LOG_ROWS, maintenanceDocx, maintenanceWorkbook, nextDueFormula, statusFormula } from "./maintenanceChecklistFiles";

const doc = () => mc.layout(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })));
const norm = (s: string) => s.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
const xmlEsc = (f: string) => f.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

describe("maintenance checklist PDF", () => {
  const d = doc();
  const words = d.pages.map((p) => norm(pageWords(p)));
  const texts = (p: number) => d.pages[p].items.filter((x): x is Extract<Item, { k: "text" }> => x.k === "text");

  it("is exactly 3 A4 portrait pages", () => {
    expect(d.pages).toHaveLength(3);
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, d);
    expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(3);
  });

  it("every task appears once, in its section, on the right page", () => {
    const page = (title: string) => (["Every turnover", "Monthly"].includes(title) ? 0 : 1);
    for (const s of mc.sections) {
      expect(words[page(s.title)]).toContain(s.title);
      for (const t of s.tasks) expect(words[page(s.title)].split(norm(t.text)).length - 1, t.text).toBe(1);
    }
  });

  it("the LAW badge is on exactly 3 tasks, and nowhere else outside the key", () => {
    const law = mc.allTasks().filter((t) => t.law).map((t) => t.text);
    expect(law).toEqual(["Gas safety check by a Gas Safe registered engineer (if you have gas)", "Review your fire risk assessment (and after any change)", "Review your legionella risk assessment"]);
    // 3 LAW pills on page 2, 1 in the key on page 1, none on page 3.
    const pills = (p: number) => texts(p).filter((t) => t.text === "LAW" && t.size < 7).length;
    expect([pills(0), pills(1), pills(2)]).toEqual([1, 3, 0]);
  });

  it("every task has its Who badge(s), with “or” between two", () => {
    const whoTexts = d.pages.slice(0, 2).flatMap((p) => p.items).filter((x): x is Extract<Item, { k: "text" }> => x.k === "text" && ["HOST", "CLEANER", "PRO"].includes(x.text) && x.size < 7);
    // 3 in the key + one per Who per task.
    expect(whoTexts.length).toBe(3 + mc.allTasks().reduce((a, t) => a + t.who.length, 0));
    expect(mc.sections[0].tasks.every((t) => t.who.join() === "cleaner")).toBe(true);
    expect(mc.whoLabel(mc.sections[1].tasks[0].who)).toBe("CLEANER or HOST");
  });

  it("icons in the right order, including calendar then shield on the yearly legal checks", () => {
    const icons = d.pages.slice(0, 2).flatMap((p) => p.items.filter((x): x is Extract<Item, { k: "icon" }> => x.k === "icon").map((x) => x.name));
    expect(icons.slice(0, 3)).toEqual(["shield", "calendar", "camera"]); // the key
    expect(icons.slice(3)).toEqual(mc.allTasks().flatMap((t) => t.icons));
    expect(mc.allTasks().find((t) => t.law)!.icons).toEqual(["calendar", "shield"]);
  });

  it("no temperature figures, costs or extra frequency claims in the tasks", () => {
    const all = mc.allTasks().map((t) => t.text).join(" | ");
    expect(all).not.toMatch(/°|£\s?\d|\d+\s?%/);
    expect(all).not.toMatch(/\b(weekly|fortnightly|every \d+ (days|weeks|months|years))\b/i);
  });

  it("page 1 has the key and tip; page 3 has the log, planner, contacts, where things are, sign-off, QR and disclaimer", () => {
    for (const t of ["Who:", "= the host or manager", "= can be done at turnover", "= qualified tradesperson", "= legal duty (see our UK safety checklist for what's required)", "Icons:", "= safety item", "= photograph the issue"]) expect(words[0]).toContain(t);
    expect(words[0]).toContain(norm(mc.tip));
    for (const t of [mc.logTitle, mc.plannerTitle, mc.contactsTitle, "Where things are", "Stopcock", "Spare keys", "Sign-off", "Next full inspection due", "Make it yours"]) expect(words[2]).toContain(t);
    for (const [t] of mc.plannerRows) expect(words[2]).toContain(t);
    for (const c of mc.contactsRows) expect(words[2]).toContain(c);
    expect(words[2]).toContain(norm(mc.disclaimer));
    expect(d.pages[2].items.some((x) => x.k === "qr")).toBe(true);
  });
});

describe("maintenance checklist workbook", () => {
  const wb = maintenanceWorkbook();
  const sheet = (n: number) => new TextDecoder().decode(readZipEntry(wb, `xl/worksheets/sheet${n}.xml`)!);
  const today = serial("2026-06-15");
  const run = (freq: string, last: string) => {
    const cells = { A2: freq, G2: serial(last) };
    const next = evaluate(nextDueFormula(2), cells, today);
    const status = evaluate(statusFormula(2), { ...cells, H2: next }, today);
    return { next: typeof next === "number" ? isoFromSerial(next) : next, status };
  };

  it("has the 4 sheets; every PDF task is a row on Tasks in the same order", () => {
    const wbXml = new TextDecoder().decode(readZipEntry(wb, "xl/workbook.xml")!);
    expect([...wbXml.matchAll(/<sheet name="([^"]+)"/g)].map((m) => m[1])).toEqual(["Tasks", "Repairs log", "Contacts", "How to use"]);
    const s1 = sheet(1);
    for (const h of ["Frequency", "Task", "Who", "Law (Y/N)", "Safety (Y/N)", "Has due date (Y/N)", "Last done", "Next due", "Status"]) expect(s1).toContain(`>${h}</t>`);
    const inSheet = [...s1.matchAll(/<c r="B(\d+)" t="inlineStr"><is><t xml:space="preserve">([^<]*)<\/t>/g)].map((m) => m[2].replace(/&apos;/g, "'"));
    expect(inSheet).toEqual(mc.allTasks().map((t) => t.text));
    expect(s1).toContain(`<f>${xmlEsc(nextDueFormula(2))}</f>`);
    expect(s1).toContain(`<f>${xmlEsc(statusFormula(2))}</f>`);
    expect(s1).toMatch(/<cfRule type="cellIs" dxfId="0" priority="1" operator="equal"><formula>&quot;Overdue&quot;<\/formula>/);
    // Law column: Y on exactly 3 rows.
    expect((s1.match(/<c r="D\d+" t="inlineStr"><is><t xml:space="preserve">Y<\/t>/g) ?? []).length).toBe(3);
  });

  it("Next due and Status (today = 15 June 2026)", () => {
    expect(run("Monthly", "2026-05-01")).toEqual({ next: "2026-06-01", status: "Overdue" });
    expect(run("Quarterly", "2026-04-01")).toEqual({ next: "2026-07-01", status: "Due soon" });
    expect(run("Every year", "2025-09-01")).toEqual({ next: "2026-09-01", status: "" });
    expect(run("Every six months", "2026-01-31")).toEqual({ next: "2026-07-31", status: "" });
    expect(serial("2026-07-31") - today).toBe(46);
    for (const f of ["Every turnover", "Before winter", "Before summer"]) expect(run(f, "2026-06-01")).toEqual({ next: "", status: "" });
  });

  it("Repairs log: £40, £85.50 (guest caused) and £120 → total £245.50, guest-caused total £85.50", () => {
    const cells = { I2: 40, I3: 85.5, J3: "Y", I4: 120, J2: "N", J4: "N" };
    expect(evaluate(costTotalFormula, cells)).toBe(245.5);
    expect(evaluate(guestTotalFormula, cells)).toBe(85.5);
    const s2 = sheet(2);
    expect(s2).toContain(`<c r="I${LOG_ROWS + 2}" s="2"><f>${xmlEsc(costTotalFormula)}</f></c>`);
    expect(s2).toContain(`<c r="I${LOG_ROWS + 3}" s="2"><f>${xmlEsc(guestTotalFormula)}</f></c>`);
    for (const h of mc.logColumns) expect(s2).toContain(`>${xmlEsc(h).replace(/&apos;|’/g, (m) => m)}</t>`.replace("’", "’"));
  });

  it("Contacts and How to use", () => {
    const s3 = sheet(3);
    for (const r of mc.contactsRows) expect(s3).toContain(`>${r}</t>`);
    const s4 = sheet(4);
    expect(s4).toContain("HOST = the host or manager");
    expect(s4).toContain("LAW = legal duty");
    expect((s4.match(/>\d\. /g) ?? []).length).toBe(5);
  });
});

describe("maintenance checklist Word file and page copy", () => {
  it("Word has every section, task, Who badge and LAW as text", () => {
    const xml = new TextDecoder().decode(readZipEntry(maintenanceDocx(), "word/document.xml")!);
    const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/'/g, "&apos;");
    for (const t of mc.allTasks()) expect(xml, t.text).toContain(esc(t.text));
    expect(xml.split("· LAW").length - 1).toBe(3);
    for (const m of ["[SAFETY]", "[DUE DATE]", "[PHOTO]", "CLEANER or HOST", "PRO or HOST"]) expect(xml).toContain(m);
  });

  it("SEO, FAQ and the legal-duty note", () => {
    const c = record.content;
    expect(`${c.seoTitle} | VA for BnB`).toBe("Holiday Let Maintenance Checklist (Free PDF) | VA for BnB");
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    for (const s of [record.title, c.shortAnswer]) expect(s.toLowerCase()).toContain("holiday let maintenance checklist");
    expect(c.faq.map((f) => f.q)).toEqual([
      "What maintenance does a holiday let need?",
      "How often should I inspect my Airbnb?",
      "What should I check before winter in a holiday let?",
      "How do I stop pipes freezing in an empty holiday let?",
      "What should I do if something breaks during a guest’s stay?",
      "Should maintenance be part of my cleaner’s job?",
      "Does the Excel version work in Google Sheets?",
    ]);
    for (const f of c.faq) {
      const n = f.a.trim().split(/\s+/).length;
      expect(n, f.q).toBeGreaterThanOrEqual(40);
      expect(n, f.q).toBeLessThanOrEqual(80);
    }
    expect(c.notes[0].href).toBe("/free-resources/uk-safety-checklist");
    expect(c.verify).toEqual([]);
    expect(JSON.stringify(record)).not.toMatch(/24\/7|background check|°/i);
  });
});
