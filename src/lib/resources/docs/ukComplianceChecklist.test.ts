import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { rules as hubRules, timeline } from "@/app/(pages)/uk-short-let-rules/content";
import { rulesSeed } from "@/data/compliance/rules.seed";
import { figuresSeed } from "@/data/figures.seed";
import { pdfMeasure, renderPdf, type Item } from "@/lib/tools/print-layout";
import { pdfPages, xlsxSheets } from "../fileInfo";
import { pageWords } from "../print/template";
import { changedAnchors, findCard, hubAnchors, makeSnapshot, type CheckerRule } from "../rulesLink";
import { readZipEntry } from "../zip";
import * as uc from "./ukComplianceChecklist";
import { cardSources, linkedAnchors, record } from "./ukComplianceChecklist.record";
import { codeLabel, complianceDocx, complianceXlsx, hubLink, statusLabel } from "./ukComplianceChecklistFiles";

const doc = () => uc.layout(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })));
const norm = (s: string) => s.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');

describe("UK compliance checklist PDF", () => {
  const d = doc();
  const words = d.pages.map((p) => norm(pageWords(p)));
  const texts = (p: number) => d.pages[p].items.filter((x): x is Extract<Item, { k: "text" }> => x.k === "text");

  it("is exactly 4 A4 portrait pages", () => {
    expect(d.pages).toHaveLength(4);
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, d);
    expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(4);
  });

  it("every line appears once, on its page, with its status badge and code", () => {
    const pageOf = (s: uc.Sec) => (s === uc.everyHost ? 0 : [uc.england, uc.scotland, uc.wales, uc.ni].includes(s) ? 1 : 2);
    for (const s of uc.sections) {
      expect(words[pageOf(s)]).toContain(s.title);
      for (const it of s.items) {
        // Exact phrase (not the start of a longer line, e.g. "Check planning with your council (some councils…)").
        const re = new RegExp(norm(it.text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?! \\()", "g");
        expect((words[pageOf(s)].match(re) ?? []).length, it.text).toBe(1);
        for (const c of it.codes) expect(words[pageOf(s)]).toContain(`#${c}`);
      }
    }
    // One badge per line (plus the 5 in the key on page 1).
    const badgeTexts = new Set(Object.values(uc.statusText));
    const badges = d.pages.slice(0, 3).flatMap((p) => p.items).filter((x): x is Extract<Item, { k: "text" }> => x.k === "text" && badgeTexts.has(x.text) && x.size < 7);
    expect(badges.length).toBe(uc.allLines().length + 5);
    // ADVISED is italic; MUST DO is a filled badge.
    expect(badges.filter((b) => b.text === "ADVISED").every((b) => b.style === "bolditalic")).toBe(true);
  });

  it("every code is a Rules Hub anchor (or alias)", () => {
    const anchors = hubAnchors();
    for (const c of uc.allCodes()) expect(anchors.has(c), c).toBe(true);
    // The brief's codes with no card are not used.
    for (const c of ["smoke-co-alarms", "epc", "deposits"]) expect(uc.allCodes()).not.toContain(c);
  });

  it("statuses follow the Rules Hub cards and the checker (MUST DO = law now, COMING = coming, CHECK YOUR CONTRACT = contract)", () => {
    const status = (code: string) => uc.allLines().find((l) => l.codes[0] === code)!.status;
    expect(status("england-register")).toBe("coming");
    expect(findCard("england-register")!.kind).toBe("coming");
    expect(rulesSeed.find((r) => r.rulesHubAnchor === "england-register")!.status).toBe("coming");
    expect(status("property-income-tax")).toBe("coming");
    for (const c of ["mortgage-consent", "lease-covenants", "landlord-consent"]) expect(status(c)).toBe("contract");
    for (const c of ["mortgage-consent", "lease-covenants", "landlord-consent"]) expect(rulesSeed.find((r) => r.rulesHubAnchor === c)!.status).toBe("contract-rule");
    // The cameras card is a platform rule, so it isn't MUST DO.
    expect(findCard("cameras")!.kind).toBe("platform");
    expect(status("cameras")).toBe("applies");
    // Wales register follows the Rules Hub card (law now, with a deadline); the checker difference is on the VERIFY list.
    expect(findCard("wales-register")!.kind).toBe("law");
    expect(status("wales-register")).toBe("must");
  });

  it("dates and figures match the Rules Hub cards", () => {
    const card = (a: string) => norm(findCard(a)!.a + " " + findCard(a)!.status);
    expect(card("england-register")).toContain("March 2027");
    expect(card("wales-register")).toContain("31 March 2027");
    expect(card("visitor-levy")).toContain("Cardiff charges £1.30 per person per night from 1 April 2027");
    expect(card("property-income-tax")).toContain("6 April 2027");
    expect(card("fhl-abolished")).toContain("6 April 2025");
    expect(card("food-business")).toContain("28 days");
    expect(card("london-90-nights")).toContain("90 nights or fewer in a calendar year");
    expect(card("guest-register")).toContain("aged 16 or over");
    expect(card("commercial-waste")).toContain("England and Wales");
  });

  it("“What's changing” only shows future, dated rows from the Rules Hub timeline", () => {
    const rows = uc.futureTimeline();
    expect(rows.every((r) => !r.live && !/to be confirmed/i.test(r.d))).toBe(true);
    expect(rows.length).toBe(timeline.filter((t) => !t.live && !/to be confirmed/i.test(t.d)).length);
    for (const r of rows) expect(words[3]).toContain(norm(r.t));
    for (const r of timeline.filter((t) => t.live)) expect(words[3]).not.toContain(norm(r.t));
    expect(words[3]).toContain("Full, current timeline: vaforbnb.com/uk-short-let-rules");
  });

  it("“Rules last checked” equals the Rules Hub date, on page 1 and in every footer", () => {
    const iso = String(figuresSeed.find((f) => f.key === "rulesLastChecked")!.value);
    expect(uc.rulesCheckedISO).toBe(iso);
    expect(words[0]).toContain(`Rules last checked: ${uc.rulesChecked}`);
    for (let p = 0; p < 4; p++) expect(texts(p).some((t) => t.text === `vaforbnb.com · Rules last checked: ${uc.rulesChecked}`)).toBe(true);
    expect(words[3]).toContain(norm(uc.disclaimer));
    expect(words[3]).toContain(uc.sourcesLine);
  });

  it("page 1 has the nation tick boxes, key, codes note and warning; page 4 the action plan, key dates, sign-off and QR", () => {
    for (const t of ["Nation (tick one):", ...uc.nations, "Status:", uc.codeNote, uc.warning]) expect(words[0]).toContain(norm(t));
    for (const t of ["Action plan", "Key dates", "Sign-off", "Make it yours", ...uc.keyDatesRows, ...uc.signOffFields]) expect(words[3]).toContain(norm(t));
    expect(d.pages[3].items.some((x) => x.k === "qr")).toBe(true);
  });
});

describe("linked Rules Hub cards: the admin notice", () => {
  const checker: CheckerRule[] = [{ ruleId: "gas-safety-annual", rulesHubAnchor: "gas-safety", title: "Gas", status: "law-now", summary: "A", summaryOther: null, whatToDo: [], sourceTitle: "HSE", sourceUrl: null, active: true }];

  it("no change → no notice; a card or a linked checker rule edited → notice for that anchor", () => {
    const snap = makeSnapshot(linkedAnchors, hubRules, checker);
    expect(snap.map((s) => s.anchor)).toEqual(linkedAnchors);
    expect(changedAnchors(snap, hubRules, checker)).toEqual([]);
    // Edit a Rules Hub card.
    const edited = hubRules.map((r) => (r.anchor === "visitor-levy" ? { ...r, a: r.a + " Edited." } : r));
    expect(changedAnchors(snap, edited, checker)).toEqual(["visitor-levy"]);
    // Edit a checker rule linked to a card.
    expect(changedAnchors(snap, hubRules, [{ ...checker[0], summary: "B" }])).toEqual(["gas-safety"]);
    // Aliases follow their card.
    const aliasEdit = hubRules.map((r) => (r.anchor === "landlord-consent" ? { ...r, status: "Changed" } : r));
    expect(changedAnchors(snap, aliasEdit, checker).sort()).toEqual(["landlord-consent", "right-to-rent"]);
  });
});

describe("UK compliance checklist editable files and page copy", () => {
  it("Word has every section, line, status, code, the action plan and key dates", () => {
    const xml = new TextDecoder().decode(readZipEntry(complianceDocx(), "word/document.xml")!);
    const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/'/g, "&apos;");
    for (const l of uc.allLines()) {
      expect(xml, l.text).toContain(esc(l.text));
      expect(xml).toContain(esc(statusLabel(l)));
      expect(xml).toContain(esc(codeLabel(l)));
    }
    for (const t of ["Action plan", "Key dates", "Rules last checked: " + uc.rulesChecked]) expect(xml).toContain(t);
  });

  it("the spreadsheet: one sheet, the 10 columns, a full Rules Hub link per line", () => {
    const x = complianceXlsx();
    expect(xlsxSheets(x)).toBe(1);
    const sheet = new TextDecoder().decode(readZipEntry(x, "xl/worksheets/sheet1.xml")!);
    for (const h of ["Section", "Nation", "Item", "Status", "Rules Hub code", "Rules Hub link", "Applies to me (Y/N)", "Done (Y/N)", "Due date", "Notes"]) expect(sheet).toContain(`>${h}</t>`);
    expect(sheet).toContain(`>${hubLink("gas-safety")}</t>`);
    expect(hubLink("gas-safety")).toBe("vaforbnb.com/uk-short-let-rules#gas-safety");
    expect((sheet.match(/<row /g) ?? []).length).toBe(uc.allLines().length + 1);
  });

  it("page copy: SEO, FAQ word counts, sources only from the cards, the hub and every anchor linked, VERIFY cleared", () => {
    const c = record.content;
    expect(`${c.seoTitle} | VA for BnB`).toBe("UK Airbnb Compliance Checklist (Free PDF) | VA for BnB");
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    expect(c.faq.map((f) => f.q)).toEqual([
      "What are the legal requirements for an Airbnb in the UK?",
      "Do I need a licence to run an Airbnb in the UK?",
      "Do I need to register my holiday let?",
      "Do I need permission from my mortgage lender or freeholder?",
      "What records do I need to keep as a holiday let host?",
      "How often do short-let rules change?",
      "Does the Excel version work in Google Sheets?",
    ]);
    for (const f of c.faq) {
      const n = f.a.trim().split(/\s+/).length;
      expect(n, f.q).toBeGreaterThanOrEqual(40);
      expect(n, f.q).toBeLessThanOrEqual(80);
    }
    const cardSrc = new Set(hubRules.map((r) => r.src));
    expect(c.sources.length).toBe(cardSources().length);
    for (const s of c.sources) expect(cardSrc.has(s.title), s.title).toBe(true);
    expect(c.rulesAnchors[0]).toEqual({ label: "UK Rules Hub (all rules)", anchor: "rules" });
    expect(c.rulesAnchors.slice(1).map((a) => a.anchor)).toEqual(linkedAnchors);
    expect(c.showRulesDate).toBe(true);
    // The 5 VERIFY items were accepted by the owner on 28 November 2026.
    expect(c.verify).toEqual([]);
    expect(c.relatedService).toBe("laundry");
  });
});
