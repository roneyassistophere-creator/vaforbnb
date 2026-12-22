import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { pdfMeasure, renderPdf, type Doc, type Item } from "@/lib/tools/print-layout";
import { cleanContent } from "../logic";
import { pdfPages } from "../fileInfo";
import { readZipEntry } from "../zip";
import * as cc from "./cleaningChecklist";
import * as cp from "./cleanerOnboardingPack";
import { record } from "./cleanerOnboardingPack.record";
import { toCleaner } from "./damageIncidentReport";
import { editables, hoursFormula, layouts, logWorkbook, packZip, readme } from "./cleanerOnboardingPackFiles";

const L = layouts(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })), "22 December 2026");
const words = (d: Doc) => d.pages.flatMap((p) => p.items.filter((i): i is Extract<Item, { k: "text" }> => i.k === "text").map((i) => i.text)).join(" ").replace(/\s+/g, "");
const flat = (s: string) => s.replace(/\s/g, "");

describe("cleaner onboarding pack", () => {
  it("Start here and every item are one A4 page each", () => {
    for (const d of [L.startHere, ...L.items]) {
      const pdf = new jsPDF({ unit: "pt", format: "a4" });
      renderPdf(pdf, d);
      expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(1);
    }
  });
  it("prints every field, agreement point, sign-off item, photo and report line", () => {
    const [brief, agree, sign, photo, report] = L.items.map(words);
    for (const f of cp.briefSections.flatMap((s) => s.fields)) expect(brief).toContain(flat(f));
    for (const a of cp.agreement) expect(agree).toContain(flat(a.agree));
    for (const i of cp.signOff.flatMap((a) => a.items)) expect(sign).toContain(flat(i));
    for (const p of [...cp.photoBefore, ...cp.photoAfter, ...cp.photoRooms.flat()]) expect(photo).toContain(flat(p));
    for (const r of [...cp.reportNow, ...cp.reportEnd]) expect(report).toContain(flat(r));
  });
  it("shares text with the Cleaning checklist and the Damage report form (one source)", () => {
    const camera = cc.allTasks().filter((t) => t.icon === "camera").map((t) => t.text);
    expect([...cp.photoBefore, ...cp.photoAfter].sort()).toEqual(camera.sort());
    expect(cp.signOff.find((a) => a.area === "Safety")!.items).toContain(cc.safetyText.alarmTest);
    for (const r of cp.reportEnd) expect(cc.reportFields).toContain(r);
    expect(cp.reportHow).toBe(toCleaner);
  });
  it("the routine: 8 steps, items in order, then the tools; the page keeps the pack's own titles", () => {
    const steps = cp.plan.stages.flatMap((s) => s.steps);
    expect(steps).toHaveLength(8);
    expect(cp.pack.counts).toBe("6 items · 8-step routine");
    expect(steps.flatMap((s) => s.refs).filter((r) => r.startsWith("item:"))).toEqual(cp.items.map((i) => `item:${i.key}`));
    const c = cleanContent(record.content);
    expect(c.pack!.planTitle).toBe("Your cleaner onboarding routine, step by step");
    expect(c.pack!.nations).toEqual([]);
  });
  it("downloads: labels fit, the zip holds Start here, 6 PDFs, 6 editables and the README", () => {
    for (const f of record.files) expect(f.label.length).toBeLessThanOrEqual(30);
    const eds = editables();
    const zip = packZip({ startHere: new Uint8Array([1]), pdfs: cp.items.map(() => new Uint8Array([1])), editables: eds }, "22 December 2026");
    expect(new TextDecoder().decode(readZipEntry(zip, "README.txt")!)).toBe(readme("22 December 2026"));
    expect(readZipEntry(zip, "00-start-here.pdf")).toBeTruthy();
    for (const [n, i] of cp.items.entries()) {
      expect(readZipEntry(zip, cp.inZip(i, n + 1))).toBeTruthy();
      expect(readZipEntry(zip, `editable/${cp.fileName(i, i.editable)}`)).toBeTruthy();
    }
    const sheet = new TextDecoder().decode(readZipEntry(logWorkbook(), "xl/worksheets/sheet2.xml")!).replace(/&quot;/g, '"');
    for (const c of cp.logColumns) expect(sheet).toContain(c);
    expect(sheet).toContain(hoursFormula(2));
    const styles = new TextDecoder().decode(readZipEntry(logWorkbook(), "xl/styles.xml")!);
    expect(styles).toContain('formatCode="hh:mm"');
    // Hours has its own number format: without one, Google Sheets copies hh:mm from Start and Finish and shows 3 hours as 00:00.
    expect(sheet).toMatch(/<col min="7" max="7" width="12" customWidth="1" style="9"\/>/);
    expect(sheet).toMatch(/<c r="G2" s="9"><f>/);
    expect(sheet).toMatch(/<c r="G302" s="9"><f>/);
    expect(styles).toContain('<xf numFmtId="2" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>');
    // Past midnight: 22:00 to 01:00 is 3 hours, not -21.
    expect(hoursFormula(7)).toBe('IF(OR(E7="",F7=""),"",ROUND(MOD(F7-E7,1)*24,2))');
  });
  it("copy: SEO, FAQ 40–80 words, no prices, statistics or banned phrases", () => {
    const c = record.content;
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    for (const f of c.faq) {
      const n = f.a.split(/\s+/).length;
      expect(n, f.q).toBeGreaterThanOrEqual(40);
      expect(n, f.q).toBeLessThanOrEqual(80);
    }
    const all = JSON.stringify(c) + JSON.stringify(cp.items) + [L.startHere, ...L.items].map(words).join("");
    expect(all).not.toMatch(/£\s?\d|\d+\s?%|24\/7|guarantee|background check|DBS|vaforbnb\.co\.uk/i);
    expect(record).toMatchObject({ job: "time", format: "pack", menuColumn: null });
  });
});
