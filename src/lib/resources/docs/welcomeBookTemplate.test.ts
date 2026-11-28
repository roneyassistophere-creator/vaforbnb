import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import * as wg from "@/data/welcomeGuide";
import { figuresSeed } from "@/data/figures.seed";
import { pdfMeasure, renderPdf, type Item } from "@/lib/tools/print-layout";
import type { Figures } from "@/lib/tools/figures";
import { readContent } from "@/lib/tools/welcome-guide/content";
import { pdfPages } from "../fileInfo";
import { applyEmergency, EMERGENCY_KEY, emergencyHash, GAS, MEDICAL, nationFills, POWER, safetyText } from "../emergency";
import { cleanContent } from "../logic";
import { copyAllText, fillIn } from "../templates";
import { readZipEntry } from "../zip";
import * as wb from "./welcomeBookTemplate";
import { record } from "./welcomeBookTemplate.record";
import { bookletDocx, layout, nationNote, welcomeBookTxt } from "./welcomeBookTemplateFiles";

const e = wb.storedEmergency;
const seedFiguresForTests = (): Figures => Object.fromEntries(figuresSeed.map((f) => [f.key, f]));
const doc = () => layout(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })));
const squash = (s: string) => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, "");
const texts = (p: { items: Item[] }) => p.items.filter((x): x is Extract<Item, { k: "text" }> => x.k === "text");
const docxParas = (bytes: Uint8Array) => {
  const xml = new TextDecoder().decode(readZipEntry(bytes, "word/document.xml")!);
  return xml
    .split('<w:br w:type="page"/>')
    .map((page) =>
      [...page.matchAll(/<w:p>(.*?)<\/w:p>/g)]
        .map((p) => [...p[1].matchAll(/<w:t xml:space="preserve">([^<]*)<\/w:t>/g)].map((t) => t[1]).join(""))
        .map((t) => t.replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">"))
        .filter(Boolean),
    );
};
const a5 = docxParas(bookletDocx("A5"));
const a4 = docxParas(bookletDocx("A4"));
const txt = new TextDecoder().decode(welcomeBookTxt());
const secs = wb.sections(e);

describe("the 12 sections: same order and guest text everywhere", () => {
  const page = cleanContent(record.content).templates!;
  it("titles and order match the brief", () => {
    expect(secs.map((s) => s.title)).toEqual(["Welcome", "Quick facts", "Arrival and getting in", "Wi-Fi and TV", "Heating, hot water and power", "Kitchen and appliances", "Bins and recycling", "House rules", "Safety and emergencies", "Local guide", "Getting around", "Check-out and contact"]);
  });
  it("page cards", () => {
    expect(page.messages.map((m) => [m.number, m.title, m.text])).toEqual(secs.map((s) => [s.n, s.title, s.text]));
    expect(page.messages.every((m) => m.kind === "section")).toBe(true);
  });
  it("PDF pages 2–4, section by section", () => {
    const d = doc();
    const body = [1, 2, 3].flatMap((i) => texts(d.pages[i]).filter((t) => t.size === 9)).map((t) => t.text).join(" ");
    let at = 0;
    for (const s of secs) {
      const i = squash(body).indexOf(squash(s.text), at);
      expect(i, s.title).toBeGreaterThanOrEqual(at);
      at = i + squash(s.text).length;
    }
    expect(at).toBe(squash(body).length);
  });
  it("A5 booklet: cover, one section per page, 4 nation safety pages, then the two cards", () => {
    const pages = a5.slice(2); // after the host's notes page and the cover
    expect(a5[1]).toEqual(["{Property Name}", "Welcome book"]);
    const order = [1, 2, 3, 4, 5, 6, 7, 8, 9, 9, 9, 9, 10, 11, 12];
    const nations = ["england", "wales", "scotland", "ni"] as const;
    let k = 0;
    order.forEach((n, i) => {
      const lines = pages[i];
      expect(lines[0]).toBe(secs[n - 1].title);
      if (n === wb.SAFETY) {
        const nation = nations[k++];
        expect(lines[1]).toBe(nationNote({ england: "England", wales: "Wales", scotland: "Scotland", ni: "Northern Ireland" }[nation]));
        expect(lines.slice(2, -1).join("\n")).toBe(safetyText(e, nation));
        expect(lines.at(-1)).toBe(`${wb.numbersChecked(e)}.`);
      } else expect(lines.slice(1).join("\n")).toBe(secs[n - 1].text);
    });
    expect(pages[15][0]).toBe("Quick facts");
    expect(pages[15].slice(1).join("\n")).toBe(secs[1].text);
    expect(pages[16][0]).toBe("Wi-Fi");
    expect(pages).toHaveLength(17);
  });
  it("A4: the same text, two or three sections a page, with the 4 nation pages", () => {
    const all = a4.slice(2).flat().join("\n");
    for (const s of secs) if (s.n !== wb.SAFETY) expect(all).toContain(`${s.title}\n${s.text}`);
    for (const n of ["england", "wales", "scotland", "ni"] as const) expect(all).toContain(safetyText(e, n));
    expect(a4.slice(2).filter((p) => p[0] === "Safety and emergencies")).toHaveLength(4);
    expect(a4.slice(2, 5).map((p) => p.filter((l) => secs.some((s) => s.title === l)).length)).toEqual([3, 3, 2]);
  });
  it("plain text: all 12 in order, separated by dashes, then the numbers by nation", () => {
    const parts = txt.split(`\n\n${wb.DASHES}\n\n`);
    expect(parts).toHaveLength(13);
    secs.forEach((s, i) => expect(parts[i]).toBe(`${s.n}. ${s.title.toUpperCase()}\n${s.text}`));
    expect(parts[12]).toContain("Scotland: emergency 999 (or 112) · urgent medical help NHS 24 on 111 · gas emergency 0800 111 999 · power cut 105");
    expect(parts[12]).toContain("Northern Ireland: emergency 999 (or 112) · urgent medical help A local GP surgery, or the GP out-of-hours service when surgeries are closed (numbers at nidirect.gov.uk) · gas emergency 0800 002 001 · power cut 03457 643 643");
  });
  it("tips: on the page and in the PDF; never in Copy, the plain text or the guest pages of the booklets", () => {
    const tips = secs.filter((s) => s.tip).map((s) => s.tip);
    expect(tips.length).toBeGreaterThanOrEqual(8);
    const d = doc();
    const pdf = [1, 2, 3].flatMap((i) => texts(d.pages[i])).map((t) => t.text).join(" ");
    for (const t of tips) {
      expect(squash(pdf)).toContain(squash(t));
      expect(txt).not.toContain(t);
      expect(a5.slice(1).flat().join("\n")).not.toContain(t);
      expect(a4.slice(1).flat().join("\n")).not.toContain(t);
      expect(a5[0].join("\n")).toContain(t); // the host's notes page (delete before printing)
    }
    expect(copyAllText(cleanContent(record.content).templates!.messages)).not.toContain("Tip:");
  });
});

describe("codes, safety and the rules", () => {
  const everything = [txt, a5.flat().join("\n"), a4.flat().join("\n"), doc().pages.flatMap((p) => texts(p).map((t) => t.text)).join(" "), JSON.stringify(record.content)].join("\n");
  it("no placeholder or text asks for a door, key safe or alarm code", () => {
    // Allowed: the warning lines and the FAQ answer ("never include door, key safe or alarm codes").
    const allowed = /door, key safe (?:or|and) alarm codes?|Should I put the door code in my welcome book\?/gi;
    const warnings = everything.match(allowed) ?? [];
    const hits = everything.replace(allowed, "").match(/door code|key safe code|alarm code|\{Door[^}]*\}/gi) ?? [];
    expect(hits).toEqual([]);
    expect(warnings.length).toBeGreaterThan(0);
    expect(secs[2].text).toContain("Your access code is in your arrival message.");
    // The builder's codes guard: no code word near a number in any guest text.
    for (const s of secs) for (const w of wg.checks.codeWords) expect(new RegExp(`\\b${w}\\b[^\\n]{0,${wg.checks.codeWindow}}\\d{3,}`, "i").test(s.text), `${s.title}: ${w}`).toBe(false);
  });
  it("Safety and emergencies is in every version", () => {
    expect(txt).toContain("9. SAFETY AND EMERGENCIES\nOur address: {Full Address including Postcode}");
    expect(a5.filter((p) => p[0] === "Safety and emergencies")).toHaveLength(4);
    expect(cleanContent(record.content).templates!.emergency).toEqual({ section: 9 });
  });
  it("section 8 welcomes assistance dogs; section 12 has at most 4 check-out tasks and no review incentive", () => {
    expect(secs[7].text).toContain("Assistance dogs are always welcome.");
    expect(secs[11].text.match(/^\d\. /gm)).toHaveLength(4);
    const gm = (figuresSeed.find((f) => f.key === "guestMessages.library")!.value as { json: { rules: { gating: { phrases: string[]; incentiveWords: string[] } } } }).json.rules.gating;
    for (const w of [...gm.phrases, ...gm.incentiveWords]) expect(secs[11].text.toLowerCase(), w).not.toContain(w.toLowerCase());
  });
  it("no banned words", () => {
    expect(everything).not.toMatch(/24\/7|5 stars|five stars|background check/i);
  });
});

describe("Fill in your details", () => {
  const nations = nationFills(e);
  const card9 = applyEmergency(cleanContent(record.content).templates!, e).messages[8].text;
  it("Scotland: NHS 24 on 111 and 0800 111 999", () => {
    const t = fillIn(card9, nations.find((n) => n.id === "scotland")!.fills);
    expect(t).toContain("Urgent medical help that isn't an emergency: NHS 24 on 111");
    expect(t).toContain("Gas emergency: 0800 111 999");
    expect(t).not.toContain(`{${MEDICAL}}`);
  });
  it("Wales: NHS 111 Wales", () => {
    expect(fillIn(card9, nations.find((n) => n.id === "wales")!.fills)).toContain("NHS 111 Wales");
  });
  it("Property Name: “Welcome to The Garden Flat!”, no {Property Name}; clearing brings the placeholder back", () => {
    const t = fillIn(secs[0].text, wb.typical);
    expect(t.startsWith("Welcome to The Garden Flat!")).toBe(true);
    expect(t).not.toContain("{Property Name}");
    expect(fillIn(secs[0].text, { "Property Name": "" })).toContain("{Property Name}");
  });
  it("the panel offers the brief's fields and a Nation choice for the 4 nations", () => {
    expect(record.content.templates.fillFields).toEqual(["Property Name", "Host or Team Name", "Check-in Time", "Check-out Time", "Wi-Fi Name", "Wi-Fi Password", "Quiet Hours Start", "Quiet Hours End", "Contact Hours", "Full Address including Postcode"]);
    expect(nations.map((n) => n.label)).toEqual(["England", "Wales", "Scotland", "Northern Ireland"]);
    expect(nations.every((n) => Object.keys(n.fills).sort().join() === [GAS, MEDICAL, POWER].sort().join())).toBe(true);
    expect(fillIn(card9, nations.find((n) => n.id === "ni")!.fills)).toContain("Power cut: 03457 643 643");
    expect(fillIn(card9, nations.find((n) => n.id === "england")!.fills)).toContain("Power cut: 105");
  });
});

describe("one stored copy of the emergency numbers, shared with the Welcome guide builder", () => {
  it("the files are built from the same stored figure the builder reads", () => {
    const builder = readContent(seedFiguresForTests()).emergency;
    expect(builder).toEqual(e);
    expect((figuresSeed.find((f) => f.key === EMERGENCY_KEY)!.value as { json: unknown }).json).toBe(wg.emergency);
  });
  it("changing a number changes the page card, the fingerprint (admin notice) and what the builder reads", () => {
    const changed = structuredClone(e);
    changed.nations.scotland.gas.number = "0800 000 000";
    const block = cleanContent(record.content).templates!;
    expect(fillIn(applyEmergency(block, changed).messages[8].text, nationFills(changed).find((n) => n.id === "scotland")!.fills)).toContain("Gas emergency: 0800 000 000");
    expect(emergencyHash(changed)).not.toBe(emergencyHash(e));
    // Key order doesn't matter (Postgres reorders jsonb keys).
    const reordered = Object.fromEntries(Object.entries(e).reverse()) as typeof e;
    expect(emergencyHash(reordered)).toBe(emergencyHash(e));
    const figs = seedFiguresForTests();
    figs[EMERGENCY_KEY] = { ...figs[EMERGENCY_KEY], value: { json: changed } };
    expect(readContent(figs).emergency.nations.scotland.gas.number).toBe("0800 000 000");
  });
  it("the questions are the builder's stored list", () => {
    expect(wb.questions.map((q) => q.q)).toEqual(wg.questions.map((q) => q.q));
    expect(wb.questions.map((q) => q.sections)).toEqual([[2, 4], [3], [3, 11], [5], [5], [6], [7], [2, 12], [10], [9], [2, 12], [8]]);
  });
});

describe("PDF and page copy", () => {
  it("6 pages: page 1 warning and 12 tick boxes; page 5 table and QR; page 6 the two cards with write-in lines", () => {
    const d = doc();
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, d);
    expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(6);
    const p1 = texts(d.pages[0]).map((t) => t.text);
    expect(p1).toContain(wb.codesWarning);
    for (const q of wb.questions) expect(p1).toContain(q.q);
    const p5 = texts(d.pages[4]).map((t) => t.text).join(" ");
    for (const r of ["England", "Wales", "Scotland", "Northern Ireland", "NHS 24 on 111", "0800 002 001", wb.numbersChecked(e), "Make it yours"]) expect(p5).toContain(r);
    expect(d.pages[4].items.some((i) => i.k === "qr")).toBe(true);
    const p6 = texts(d.pages[5]).map((t) => t.text).join(" ");
    expect(d.pages[5].tags).toContain("bare");
    for (const t of ["Quick facts", "Wi-Fi: ________________", wb.wifiCard.qrBox.split(" ")[0], wb.wifiCard.note]) expect(p6).toContain(t);
    expect(p6).not.toMatch(/\{/);
  });
  it("SEO, FAQ, VERIFY, related", () => {
    const c = record.content;
    expect(`${c.seoTitle} | VA for BnB`).toBe("Airbnb Welcome Book Template (Free, Editable) | VA for BnB");
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    for (const s of [c.h1, c.shortAnswer, c.seoDescription]) expect(s.toLowerCase()).toContain("welcome book template");
    expect(c.faq.map((f) => f.q)).toEqual(["What should be in an Airbnb welcome book?", "Should I put the door code in my welcome book?", "Should my welcome book be printed or digital?", "How long should a holiday let welcome book be?", "What emergency information should a welcome book include?", "Can I edit this welcome book template?"]);
    for (const f of c.faq) {
      const n = f.a.trim().split(/\s+/).length;
      expect(n, f.q).toBeGreaterThanOrEqual(40);
      expect(n, f.q).toBeLessThanOrEqual(80);
    }
    expect(c.verify).toHaveLength(0);
    expect(c.relatedTool).toBe("welcome-guide-builder");
    expect(c.relatedService).toBe("guest");
    expect(c.rulesAnchors.map((a) => a.anchor)).toEqual(["fire-risk-assessment", "guest-register", "assistance-dogs"]);
    expect(record.menuOrder).toBe(3);
  });
});
