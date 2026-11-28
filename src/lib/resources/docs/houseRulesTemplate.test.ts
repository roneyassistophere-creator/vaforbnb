import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { pdfMeasure, renderPdf, type Item } from "@/lib/tools/print-layout";
import { pdfPages } from "../fileInfo";
import { cleanContent } from "../logic";
import { bannerVisible, fillIn } from "../templates";
import { readZipEntry } from "../zip";
import * as hr from "./houseRulesTemplate";
import { record } from "./houseRulesTemplate.record";
import { houseRulesDocx, houseRulesTxt, layout, writeIn } from "./houseRulesTemplateFiles";

const doc = () => layout(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })));
const squash = (s: string) => s.replace(/\s+/g, "");
const texts = (p: { items: Item[] }) => p.items.filter((x): x is Extract<Item, { k: "text" }> => x.k === "text");

describe("the three versions say the same thing", () => {
  const full = hr.fullVersion;
  /** Each short and sign rule, with the words in the full version that cover it. */
  const evidence: [string, string][] = [
    ["keep noise down between {Quiet Hours Start} and {Quiet Hours End}", "keep noise down, especially between {Quiet Hours Start} and {Quiet Hours End}"],
    ["No smoking or vaping inside", "don't smoke or vape anywhere inside the property"],
    ["no candles (fire safety)", "For fire safety, candles, tea lights and incense aren't allowed"],
    ["don't cover or remove the smoke and carbon monoxide alarms", "don't cover, remove or disconnect any smoke or carbon monoxide alarms"],
    ["{Recycling Rule}", "{Recycling Rule"],
    ["dishes in the sink or dishwasher", "Leave used dishes in the sink or dishwasher"],
    ["towels in the bathroom", "Gather used towels in the bathroom"],
    ["lights off and the door locked", "Turn off the lights and heating, close the windows, and lock up"],
    ["Keys {Key Return Instructions}", "leave the keys {Key Return Instructions}"],
    ["Anything broken? Just tell us. Accidents happen, and we'd rather know.", "Accidents happen, and we'd always rather know"],
    ["Check-out by {Check-out Time}", "check-out is by {Check-out Time}"],
    ["Maximum {Maximum Guests} guests", "a maximum of {Maximum Guests} guests"],
    ["Quiet between {Quiet Hours Start} and {Quiet Hours End}", "between {Quiet Hours Start} and {Quiet Hours End}"],
    ["No parties or events", "Parties and events aren't allowed"],
    ["Don't cover the alarms or prop open fire doors.", "Please don't prop open fire doors"],
    ["Rubbish and recycling in the indoor bins", "Please put rubbish and recycling in the indoor bins provided"],
    ["Something broken? Just tell us.", "let us know straight away if anything is broken"],
    ["Need us? {Contact Phone} ({Support Hours})", "call {Contact Phone} ({Support Hours})"],
    ["Emergency: 999 · Address: {Full Address including Postcode}", "In an emergency, call 999 and give our address: {Full Address including Postcode}"],
  ];

  it("every rule in the short and sign versions is covered by the full version", () => {
    const shortAndSign = hr.shortVersion + "\n" + hr.signVersion;
    for (const [rule, inFull] of evidence) {
      expect(shortAndSign, `short/sign rule: ${rule}`).toContain(rule);
      expect(full, `full version for: ${rule}`).toContain(inFull);
    }
    // Every short and sign line is accounted for by the evidence list (nothing extra slips in).
    const lines = [...hr.shortVersion.split("\n").slice(1, -1), ...hr.sign.rules.map((r) => `- ${r.text}`)].map((l) => l.replace(/^- /, ""));
    for (const l of lines) expect(evidence.some(([rule]) => l.includes(rule) || rule.includes(l)), l).toBe(true);
  });

  it("the short version is under 100 words with typical values filled in", () => {
    const filled = fillIn(hr.shortVersion, hr.typical);
    const words = filled.split(/\s+/).filter((w) => w && w !== "-").length;
    expect(words).toBeLessThan(100);
    expect(words).toBe(98);
  });

  it("assistance dogs are welcome in both pet options and the Step 1 pets row", () => {
    const pets = full.slice(full.indexOf("{Choose one:"), full.indexOf("LOOKING AFTER THE HOME"));
    const [no, yes] = pets.split("\nOR\n");
    expect(no).toContain("Assistance dogs are always welcome");
    expect(yes).toContain("Assistance dogs are always welcome");
    expect(hr.step1.rows.find((r) => r[0] === "Pets")![2]).toContain("Assistance dogs must always be welcomed");
  });

  it("the cameras section says there are no cameras inside", () => {
    expect(full).toContain("There are no cameras inside the property.");
  });

  it("no fines threatened (only a council parking fine, explained), no banned words", () => {
    const all = full + hr.shortVersion + hr.signVersion + hr.exampleText;
    const fines = all.match(/[^.]*\bfine\b[^.]*\./gi) ?? [];
    expect(fines.every((f) => /from the council/.test(f))).toBe(true);
    expect(all).not.toMatch(/£\s?\d|24\/7|background check/i);
  });
});

describe("identical text on the page, in the PDF, Word and plain text", () => {
  const d = doc();
  const page = cleanContent(record.content).templates!;
  const docxXml = new TextDecoder().decode(readZipEntry(houseRulesDocx(), "word/document.xml")!);
  const docxText = [...docxXml.matchAll(/<w:p>(.*?)<\/w:p>/g)].map((p) => [...p[1].matchAll(/<w:t xml:space="preserve">([^<]*)<\/w:t>/g)].map((t) => t[1]).join("")).join("\n").replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  const txt = new TextDecoder().decode(houseRulesTxt());

  it("page cards match the source", () => {
    expect(page.messages.map((m) => m.text)).toEqual([hr.shortVersion, hr.fullVersion, hr.signVersion]);
  });
  it("PDF: the full version over pages 2–3, the short version on page 4", () => {
    const p23 = texts(d.pages[1]).concat(texts(d.pages[2])).filter((t) => t.size === 10.5).map((t) => t.text).join(" ");
    expect(squash(p23)).toBe(squash(hr.fullVersion));
    const p4 = texts(d.pages[3]).filter((t) => t.size === 10.5).map((t) => t.text).join(" ");
    expect(squash(p4)).toBe(squash(hr.shortVersion));
  });
  it("Word: full, short and example line for line; plain text: full, dashes, short", () => {
    for (const t of [hr.fullVersion, hr.shortVersion, hr.exampleText]) expect(docxText.split(t).length - 1).toBe(1);
    expect(txt).toBe(`${hr.fullVersion}\n\n${hr.DASHES}\n\n${hr.shortVersion}\n`);
  });
});

describe("copying", () => {
  it("short version with Property Name “The Garden Flat”: “Welcome to The Garden Flat!”, no {Property Name}", () => {
    const t = fillIn(hr.shortVersion, { "Property Name": "The Garden Flat" });
    expect(t.startsWith("Welcome to The Garden Flat!")).toBe(true);
    expect(t).not.toContain("{Property Name}");
  });
  it("full version keeps headings in capitals and every line break (and fills the capital heading)", () => {
    const t = fillIn(hr.fullVersion, {});
    expect(t).toBe(hr.fullVersion);
    for (const h of ["CHECK-IN AND CHECK-OUT", "GUESTS AND VISITORS", "NOISE AND NEIGHBOURS", "SAFETY", "BEFORE YOU CHECK OUT"]) expect(t).toContain(`\n${h}\n`);
    expect(fillIn(hr.fullVersion, { "Property Name": "The Garden Flat" }).startsWith("WELCOME TO THE GARDEN FLAT")).toBe(true);
  });
});

describe("PDF and sign", () => {
  const d = doc();
  it("5 pages; page 1 has how to use and the Step 1 table; page 4 the reasonable table, 8 mistakes, QR and the sign note", () => {
    expect(d.pages).toHaveLength(5);
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, d);
    expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(5);
    const p1 = texts(d.pages[0]).map((t) => t.text).join(" ");
    for (const t of ["House rules template", hr.subtitle, "How to use", hr.step1.title, ...hr.step1.rows.map((r) => r[0])]) expect(p1).toContain(t);
    const p4 = texts(d.pages[3]).map((t) => t.text).join(" ");
    for (const t of [hr.reasonable.title, hr.mistakes.title, "Make it yours", hr.signNote]) expect(p4).toContain(t);
    expect(d.pages[3].items.some((i) => i.k === "qr")).toBe(true);
  });
  it("the sign: one bare page (no site header), coral border, rule lines at least 16pt with icons, write-in lines for placeholders", () => {
    const sign = d.pages[4];
    expect(sign.tags).toContain("bare");
    const t = texts(sign);
    expect(t.some((x) => x.text === "VA for BnB")).toBe(false);
    expect(t.some((x) => x.text.includes("House rules from VA for BnB"))).toBe(true);
    expect(sign.items.some((i) => i.k === "rect" && i.stroke && i.stroke[0] === 240)).toBe(true);
    expect(sign.items.filter((i) => i.k === "icon")).toHaveLength(8);
    const ruleLines = t.filter((x) => hr.sign.rules.some((r) => writeIn(r.text).startsWith(x.text) || writeIn(r.text).includes(x.text)) && x.size >= 16);
    expect(ruleLines.length).toBeGreaterThanOrEqual(8);
    expect(t.map((x) => x.text).join(" ")).not.toMatch(/\{/);
    expect(t.map((x) => x.text).join(" ")).toContain("Check-out by ____________");
  });
});

describe("page copy, banner and rules", () => {
  const c = record.content;
  it("the update banner shows until 31 March 2027, then hides", () => {
    expect(c.templates.banner.until).toBe("2027-03-31");
    expect(bannerVisible(c.templates.banner, "2026-11-28")).toBe(true);
    expect(bannerVisible(c.templates.banner, "2027-03-31")).toBe(true);
    expect(bannerVisible(c.templates.banner, "2027-04-01")).toBe(false);
  });
  it("SEO, FAQ, VERIFY, related", () => {
    expect(`${c.seoTitle} | VA for BnB`).toBe("Airbnb House Rules Template UK (Free) | VA for BnB");
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    for (const s of [record.title.toLowerCase(), c.h1.toLowerCase(), c.shortAnswer.toLowerCase(), c.seoDescription.toLowerCase()]) expect(s).toContain("house rules template");
    expect(c.faq.map((f) => f.q)).toEqual([
      "What should Airbnb house rules include?",
      "Can I fine guests for breaking house rules?",
      "What can I do if a guest breaks the house rules?",
      "How many house rules should I have?",
      "Can I ban parties on Airbnb?",
      "What is Airbnb’s house rules review?",
    ]);
    for (const f of c.faq) {
      const n = f.a.trim().split(/\s+/).length;
      expect(n, f.q).toBeGreaterThanOrEqual(40);
      expect(n, f.q).toBeLessThanOrEqual(80);
    }
    expect(c.verify).toHaveLength(6);
    expect(c.relatedService).toBe("listing");
  });
});
