import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { figuresSeed } from "@/data/figures.seed";
import type { Figures } from "../figures";
import { pageText, pdfMeasure, renderPdf } from "../print-layout";
import { buildGuide, defaultData, defaultSettings, readContent, type GuideData } from ".";
import { layoutGuide, layoutQuickCard, layoutWifiCard, qrModules, sectionPages } from "./layout";

const figures: Figures = Object.fromEntries(figuresSeed.map((f) => [f.key, f]));
const c = readContent(figures);
const s = defaultSettings(c);
const measure = pdfMeasure(new jsPDF({ unit: "pt", format: "a5" }));

function guide(): GuideData {
  const d = defaultData(c);
  return {
    ...d,
    nation: "england",
    cover: { ...d.cover, propertyName: "Canal View Flat", hostName: "Kazi" },
    wifi: { ...d.wifi, name: "CanalView", password: "Sunny2026" },
    safety: { ...d.safety, address: "Flat 2, 10 Lock Lane, Manchester", postcode: "M4 6DE", fireEscapeConfirmed: true },
    contact: { ...d.contact, method: "platform", hours: "8am to 8pm" },
  };
}

describe("printable layout", () => {
  const d = guide();
  const sections = buildGuide(d, s, c);
  const doc = layoutGuide(sections, d, s, c, measure, { kind: "print", photo: null });
  it("cover, contents, one section per page, numbered footers", () => {
    expect(doc.pages[0].tags).toContain("cover");
    expect(doc.pages[1].tags).toContain("contents");
    expect(doc.pages.length).toBeGreaterThan(sections.length);
    expect(pageText(doc.pages[2])).toContain(`3 of ${doc.pages.length}`);
    expect(pageText(doc.pages[2])).toContain("Prepared with VA for BnB");
  });
  it("the contents page numbers match where sections start", () => {
    const at = sectionPages(doc, sections);
    const contents = pageText(doc.pages[1]).split("\n");
    const i = contents.indexOf("Safety and emergencies");
    expect(contents[i + 1]).toBe(String(at.safety + 1));
    expect(doc.pages[at.safety].tags).toContain("emergency");
    expect(pageText(doc.pages[at.safety])).toContain("EMERGENCIES");
  });
  it("text stays inside the page", () => {
    for (const p of doc.pages) for (const it of p.items) if (it.k === "text") expect(it.y).toBeLessThanOrEqual(doc.size.h);
  });
  it("renders a real PDF with real text", () => {
    const pdf = new jsPDF({ unit: "pt", format: [doc.size.w, doc.size.h] });
    renderPdf(pdf, doc);
    expect(pdf.getNumberOfPages()).toBe(doc.pages.length);
    const out = pdf.output();
    expect(out.startsWith("%PDF")).toBe(true);
    expect(out).toContain("Canal View Flat");
  });
  it("without the footer toggle, no footer line", () => {
    const d2 = layoutGuide(sections, d, { ...s, footer: false }, c, measure, { kind: "print", photo: null });
    expect(pageText(d2.pages[2])).not.toContain("Prepared with VA for BnB");
  });
});

describe("phone-friendly layout", () => {
  it("narrow pages, body at least 12pt (16px), Quick facts first", () => {
    const d = guide();
    const doc = layoutGuide(buildGuide(d, s, c, "phone"), d, s, c, measure, { kind: "phone", photo: null });
    expect(doc.size.name).toBe("Phone");
    const sizes = doc.pages.flatMap((p) => p.items.filter((i) => i.k === "text").map((i) => (i as { size: number }).size));
    expect(Math.max(...sizes.filter((x) => x < 14))).toBeGreaterThanOrEqual(12);
    expect(pageText(doc.pages[0])).toContain("Quick facts");
  });
});

describe("cards", () => {
  it("Quick facts and Wi-Fi with a QR code; four A6 cards with cut marks on A4", () => {
    const d = guide();
    const q = layoutQuickCard(d, s, c, measure);
    expect(pageText(q.pages[0])).toContain("Emergency? Call 999");
    expect(pageText(q.pages[0])).toContain("M4 6DE");
    const w = layoutWifiCard(d, s, c, measure);
    expect(w.pages[0].items.some((i) => i.k === "qr")).toBe(true);
    expect(pageText(w.pages[0])).toContain("Scan to join the Wi-Fi");
    const a4 = layoutWifiCard(d, { ...s, pageSize: "A4" }, c, measure);
    expect(a4.size.name).toBe("A4");
    expect(a4.pages[0].items.filter((i) => i.k === "qr")).toHaveLength(4);
    expect(qrModules("WIFI:T:WPA;S:x;P:y;H:false;;").length).toBeGreaterThan(20);
  });
});
