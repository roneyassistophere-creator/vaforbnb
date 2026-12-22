import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { toolBySlug } from "@/content/tools/catalog";
import { resourceSeed } from "@/data/resources.seed";
import { pdfMeasure, renderPdf, type Item } from "@/lib/tools/print-layout";
import { content as newHostPack } from "../packs/newHostPack";
import { pdfPages } from "../fileInfo";
import { readZipEntry } from "../zip";
import * as nl from "./newListingLaunch";
import { record } from "./newListingLaunch.record";
import { launchDocx, launchXlsx } from "./newListingLaunchFiles";
import { pricingSteps, reviewAdvice } from "./ukHostGuidebook";

const doc = nl.layout(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })));
const flat = (s: string) => s.replace(/\s/g, "");
const text = flat(doc.pages.flatMap((p) => p.items.filter((i): i is Extract<Item, { k: "text" }> => i.k === "text").map((i) => i.text)).join(" "));
const unxml = (s: string) => s.replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

describe("new listing launch checklist", () => {
  it("exactly 2 A4 pages: every task, the never line, the pack's QR code", () => {
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, doc);
    expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(2);
    for (const t of nl.allTasks()) expect(text, t.text).toContain(flat(t.text));
    for (const t of [nl.never, nl.how, nl.disclaimer, ...nl.fields]) expect(text).toContain(flat(t));
    expect(doc.pages[1].items.some((i) => i.k === "qr")).toBe(true);
    expect(doc.pages[1].items.some((i) => i.k === "link" && i.url === nl.packUrl)).toBe(true);
  });
  it("shares the guidebook's pricing steps and review advice (one source)", () => {
    const all = nl.allTasks().map((t) => t.text).join(" ");
    for (const p of pricingSteps) expect(all).toContain(p);
    for (const d of reviewAdvice.do.slice(1)) expect(all).toContain(d);
    for (const d of reviewAdvice.dont.slice(1)) expect(nl.never.toLowerCase()).toContain(d.toLowerCase());
  });
  it("every tool and resource it names exists, under its own name", () => {
    const names = [...new Set(nl.allTasks().flatMap((t) => t.text.match(/Use: (.*)\.$/)?.[1].split(", ") ?? []))];
    const known = new Set([...resourceSeed.map((r) => r.title), ...["uk-short-let-compliance-checker", "guest-register-template", "linen-and-supplies-calculator", "airbnb-ai-readiness-score", "airbnb-photo-shot-list", "airbnb-cleaning-fee-calculator", "long-stay-discount-calculator", "occupancy-adr-revpar-calculator"].map((s) => toolBySlug(s)!.name)]);
    expect(names.length).toBeGreaterThan(10);
    for (const n of names) expect(known.has(n), n).toBe(true);
  });
  it("it's step 12 of the New host starter pack", () => {
    const steps = newHostPack.plan!.stages.flatMap((s) => s.steps);
    expect(steps.findIndex((s) => s.refs.includes(`resource:${nl.slug}`))).toBe(11);
    expect(nl.packPath).toBe("/free-resources/packs/new-host-pack");
  });
  it("the Word and Excel versions have every task", () => {
    const docx = unxml(new TextDecoder().decode(readZipEntry(launchDocx(), "word/document.xml")!));
    const xlsx = unxml(new TextDecoder().decode(readZipEntry(launchXlsx(), "xl/worksheets/sheet1.xml")!));
    for (const t of nl.allTasks()) {
      expect(docx, t.text).toContain(t.text);
      expect(xlsx, t.text).toContain(t.text);
    }
    expect(docx).toContain(nl.never);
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
    const all = JSON.stringify(c) + text;
    expect(all).not.toMatch(/£\s?\d|\d+\s?%|24\/7|guarantee|background check|compliant|you're covered|vaforbnb\.co\.uk/i);
    expect(record).toMatchObject({ job: "bookings", format: "pdf", menuColumn: null });
  });
});
