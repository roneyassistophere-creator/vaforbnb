import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { pdfMeasure, renderPdf, type Doc, type Item } from "@/lib/tools/print-layout";
import { cleanContent } from "../logic";
import { pdfPages } from "../fileInfo";
import { readZipEntry } from "../zip";
import { safetyText } from "./cleaningChecklist";
import { platformLine } from "./damageIncidentReport";
import { messages } from "./guestMessageTemplates";
import { keepMonths, minAge } from "./guestRegisterTemplate";
import * as sp from "./sopStarterPack";
import { record } from "./sopStarterPack.record";
import { editables, layouts, nextFormula, packZip, readme, statusFormula, trackerXlsx } from "./sopStarterPackFiles";

const L = layouts(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })), "22 December 2026");
const words = (d: Doc) => d.pages.flatMap((p) => p.items.filter((i): i is Extract<Item, { k: "text" }> => i.k === "text").map((i) => i.text)).join(" ").replace(/\s+/g, "");
const flat = (s: string) => s.replace(/\s/g, "");
const sops = sp.items.filter((i) => i.sop);

describe("SOP starter pack", () => {
  it("Start here and every item are one A4 page each", () => {
    for (const d of [L.startHere, ...L.items]) {
      const pdf = new jsPDF({ unit: "pt", format: "a4" });
      renderPdf(pdf, d);
      expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(1);
    }
  });
  it("prints every SOP's purpose, steps, checks and problems", () => {
    for (const i of sops) {
      const w = words(L.items[sp.items.indexOf(i)]);
      const s = i.sop!;
      for (const t of [s.purpose, s.when, s.who, ...s.steps, ...s.checks, ...s.problems.flat()]) expect(w, i.title).toContain(flat(t));
      for (const f of sp.reviewFields) expect(w).toContain(flat(f));
    }
  });
  it("shares text with the Guest message templates, Cleaning checklist, Guest register and Damage form (one source)", () => {
    const all = sops.flatMap((i) => [...i.sop!.steps, ...i.sop!.problems.flat()]).join(" ");
    for (const m of all.match(/(message|reply) \d+ \([^)]+\)/g)!) {
      const [, kind, n, t] = m.match(/(message|reply) (\d+) \(([^)]+)\)/)!;
      expect(messages.find((x) => x.kind === kind && x.number === Number(n))?.title, m).toBe(t);
    }
    expect(all).toContain(safetyText.alarmTest.toLowerCase());
    expect(sp.afterCheckout.steps).toContain(platformLine);
    expect(all).toContain(`aged ${minAge} or over`);
    expect(all).toContain(`more than ${keepMonths} months old`);
  });
  it("the routine: 9 steps, tracker and template first, then the SOPs, then the tools", () => {
    const steps = sp.plan.stages.flatMap((s) => s.steps);
    expect(steps).toHaveLength(9);
    expect(sp.pack.counts).toBe("7 items · 9-step routine");
    expect(steps.flatMap((s) => s.refs)).toEqual(["item:g", "item:a", "item:b", "item:c", "item:d", "item:e", "item:f", "tool:guest-message-generator", "tool:airbnb-hosting-time-calculator"]);
    const c = cleanContent(record.content);
    expect(c.pack!.planTitle).toBe("Your SOP routine, step by step");
    expect(c.pack!.nations).toEqual([]);
  });
  it("downloads: labels fit, the zip holds Start here, 7 PDFs, 7 editables and the README; the tracker works out reviews", () => {
    for (const f of record.files) expect(f.label.length).toBeLessThanOrEqual(30);
    expect(record.files).toHaveLength(15);
    const zip = packZip({ startHere: new Uint8Array([1]), pdfs: sp.items.map(() => new Uint8Array([1])), editables: editables() }, "22 December 2026");
    expect(new TextDecoder().decode(readZipEntry(zip, "README.txt")!)).toBe(readme("22 December 2026"));
    expect(readZipEntry(zip, "00-start-here.pdf")).toBeTruthy();
    for (const [n, i] of sp.items.entries()) {
      expect(readZipEntry(zip, sp.inZip(i, n + 1))).toBeTruthy();
      expect(readZipEntry(zip, `editable/${sp.fileName(i, i.editable)}`)).toBeTruthy();
    }
    const sheet = new TextDecoder().decode(readZipEntry(trackerXlsx(), "xl/worksheets/sheet2.xml")!).replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&apos;|&#39;/g, "'");
    for (const c of sp.trackerColumns) expect(sheet).toContain(c);
    for (const i of sops) expect(sheet).toContain(i.title);
    expect(sheet).toContain(nextFormula(2));
    expect(sheet).toContain(statusFormula(2));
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
    const all = JSON.stringify(c) + JSON.stringify(sp.items) + [L.startHere, ...L.items].map(words).join("");
    expect(all).not.toMatch(/£\s?\d|\d+\s?%|24\/7|guarantee|background check|DBS|compliant|you're covered|vaforbnb\.co\.uk/i);
    expect(record).toMatchObject({ job: "time", format: "pack", menuColumn: null, content: { relatedService: "sops" } });
  });
});
