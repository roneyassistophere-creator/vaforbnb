import { describe, expect, it } from "vitest";
import { figuresSeed } from "@/data/figures.seed";
import type { Figures } from "../figures";
import { makeHandoff } from "../handoff";
import { parseIcs } from "../ics";
import { buildChecklist, defaultSetup as checklistDefaults, importSetup as checklistImport, readContent as checklistContent } from "../cleaning-checklist";
import { defaultInputs as feeDefaults, importLinen, readContent as feeContent } from "../cleaning-fee";
import {
  applyAppliances,
  bedsMade,
  costs,
  cupboardHandoff,
  defaultSetup,
  exampleSetup,
  feeHandoff,
  importSetup,
  laundryCostPerTurnover,
  linenList,
  parFor,
  readContent,
  recommendedPar,
  replacementPerYear,
  restockDates,
  restockIcs,
  suppliesPlan,
  toBuy,
  validate,
  type Setup,
  type Supply,
} from ".";

const figures: Figures = Object.fromEntries(figuresSeed.map((f) => [f.key, f]));
const c = readContent(figures);
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Test 1: 1 king, a twin room (2 singles), 4 guests, 1 bathroom, 1 kitchen. */
const t1 = (over: Partial<Setup> = {}): Setup => ({ ...exampleSetup(c), ...over });
const qty = (s: Setup, par: number) => Object.fromEntries(linenList(s, par, c).map((l) => [l.id, l.qty]));

/** Supplies fixture: S 6, G 2.5, N 3. */
const sup = (id: string, usage: number, unit: Supply["unit"], pack: number, extra: Partial<Supply> = {}): Supply => ({ id, name: id, on: true, usage, unit, pack, price: null, onHand: null, itemLabel: "items", ...extra });
const fixture: Supply[] = [sup("toilet-roll", 0.5, "guest-night", 9), sup("dishwasher-tablets", 1, "night", 30), sup("bin-bags", 2, "stay", 20), sup("tea", 2, "guest-night", 80)];
const S = { ...t1(), stays: 6, guests: 2.5, nights: 3 };

describe("1. linen list", () => {
  it("1 king, 2 singles, 4 guests, par 3", () => {
    const q = qty(t1(), 3);
    expect([q["fitted-king"], q["fitted-single"], q["cover-king"], q["cover-single"]]).toEqual([3, 6, 3, 6]);
    expect(q.pillowcase).toBe(24);
    expect([q["mattress-king"], q["mattress-single"], q["pillow-protector"]]).toEqual([2, 4, 16]);
    expect((q["duvet-king"] ?? 0) + (q["duvet-single"] ?? 0)).toBe(3);
    expect(q.pillow).toBe(8);
    expect([q["bath-towel"], q["hand-towel"], q["bath-mat"], q["tea-towel"]]).toEqual([12, 12, 3, 6]);
  });
});

describe("2–3. par", () => {
  it("2. recommended par", () => {
    expect(recommendedPar(2, 1, c.figures).par).toBe(4);
    expect(recommendedPar(2, 1, c.figures).reason).toBe("1 on the bed + 2 in the wash (your laundry takes 2 days and changeovers can be 1 day apart) + 1 spare = 4 sets.");
    expect(recommendedPar(0, 1, c.figures).par).toBe(3);
    expect(recommendedPar(3, 2, c.figures).par).toBe(4);
    const capped = recommendedPar(10, 1, c.figures);
    expect([capped.par, capped.capped]).toEqual([6, true]);
    expect(parFor(t1({ laundry: { mode: "same-day", days: 5 } }), c).par).toBe(3);
  });
  it("3. own par 2 below a recommended 4 warns", () => {
    const p = parFor(t1({ laundry: { mode: "service", days: 2 }, backToBack: true, parMode: "own", ownPar: 2 }), c);
    expect([p.par, p.recommended.par, p.low, p.warning]).toEqual([2, 4, true, "You may run out on busy weeks."]);
  });
});

describe("4–6. supplies, restock and cost", () => {
  it("4. monthly quantities and packs", () => {
    const rows = suppliesPlan(S, fixture, "monthly", 2, c);
    const at = (id: string) => rows.find((r) => r.id === id)!;
    expect([at("toilet-roll").monthly, at("toilet-roll").packsPerMonth]).toEqual([22.5, 3]);
    expect([at("dishwasher-tablets").monthly, at("dishwasher-tablets").packsPerMonth]).toEqual([18, 1]);
    expect([at("bin-bags").monthly, at("bin-bags").packsPerMonth]).toEqual([12, 1]);
    expect([at("tea").monthly, at("tea").packsPerMonth]).toEqual([90, 2]);
  });
  it("5. fortnightly toilet roll with 5 on hand: order 14 rolls, 2 packs", () => {
    const tr = suppliesPlan(S, [{ ...fixture[0], onHand: 5 }], "fortnightly", 2, c)[0];
    expect(r2(tr.cycleNeed)).toBe(10.38);
    expect(tr.perStay).toBe(3.75);
    expect(tr.keepAtLeast).toBe(8);
    expect([tr.toOrder, tr.packsToOrder, tr.low]).toEqual([14, 2, true]);
  });
  it("6. £4.50 for 9 rolls: £11.25 a month, £1.875 a stay (£1.88)", () => {
    const rows = suppliesPlan(S, [{ ...fixture[0], price: 4.5 }], "monthly", 2, c);
    const cost = costs(S, [], rows, c);
    expect(cost.suppliesMonth).toBe(11.25);
    expect(cost.suppliesPerStay).toBe(1.875);
    expect(cost.suppliesPerStay!.toFixed(2)).toBe("1.88");
  });
});

describe("7–9. replacement and laundry", () => {
  it("7. king fitted sheet £20, 150 washes, 72 turnovers, 1 king → £9.60 a year", () => {
    expect(replacementPerYear(20, 1, 72, 150)).toBeCloseTo(9.6, 10);
    const s = t1({ stays: 6, prices: { "fitted-king": 20 }, lifespans: { ...c.figures.lifespanWashes, fitted: 150 } });
    const cost = costs(s, linenList(s, 3, c), [], c);
    expect(r2(cost.replacement.find((r) => r.type === "fitted")!.perYear)).toBe(9.6);
  });
  it("8. laundry per turnover → £21.00", () => {
    const s = t1({ guests: 2.5, laundryPrices: { sets: { king: 6, single: 4 }, towelSet: 2, bathMat: 1, teaTowel: 0.5 } });
    expect(laundryCostPerTurnover(s, c)!.toFixed(2)).toBe("21.00");
  });
  it("9. based on guests: 2.5 guests → 2 beds, largest first (king + 1 single)", () => {
    expect(bedsMade(t1({ guests: 2.5, bedsMade: "guests" }), c)).toEqual({ king: 1, single: 1 });
  });
});

describe("10–11. imports and already own", () => {
  it("10. no dishwasher in the imported rooms → dishwasher tablets off", () => {
    const h = makeHandoff("property-rooms", "cleaning-checklist-generator", { bedrooms: 2, beds: ["king", "twin"], bathrooms: 1, appliances: ["washer", "oven"], extras: [] });
    const r = importSetup(defaultSetup(c), [h], c);
    expect(r.setup.beds).toMatchObject({ king: 1, single: 2 });
    expect(r.setup.dishwasher).toBe(false);
    expect(r.setup.supplies.find((x) => x.id === "dishwasher-tablets")!.on).toBe(false);
    expect(r.setup.supplies.find((x) => x.id === "laundry-detergent")!.on).toBe(true);
  });
  it("11. own 4 bath towels of 12 → buy 8", () => {
    const line = linenList(t1(), 3, c).find((l) => l.id === "bath-towel")!;
    expect(toBuy(line, { "bath-towel": 4 })).toBe(8);
  });
  it("bookings from the Profit calculator: stays from occupancy, never overwriting", () => {
    const h = makeHandoff("profit-inputs", "short-let-profit-calculator", { occupancyPercent: 60, averageStay: 3 });
    const r = importSetup(defaultSetup(c), [h], c);
    expect(r.setup.nights).toBe(3);
    expect(r.setup.stays).toBe(r2((30.4 * 0.6) / 3));
    expect(importSetup({ ...defaultSetup(c), stays: 9 }, [h], c).setup.stays).toBe(9);
  });
});

describe("12. restock reminders", () => {
  it("fortnightly for 3 months: all-day events, CRLF, unique UIDs", () => {
    const dates = restockDates("2027-03-14", "fortnightly");
    expect(dates).toEqual(["2027-03-14", "2027-03-28", "2027-04-11", "2027-04-25", "2027-05-09", "2027-05-23", "2027-06-06"]);
    expect(restockDates("2027-03-14", "monthly")).toEqual(["2027-03-14", "2027-04-14", "2027-05-14"]);
    expect(restockDates("2027-03-14", "weekly")).toHaveLength(14);
    const ics = restockIcs({ ...S, cycle: "fortnightly" }, suppliesPlan(S, fixture, "fortnightly", 2, c), "2027-03-14", new Date("2027-03-01T09:00:00Z"));
    expect(ics.split("\r\n").length).toBeGreaterThan(10);
    expect(ics.replace(/\r\n/g, "")).not.toContain("\n");
    const ev = parseIcs(ics);
    expect(ev).toHaveLength(7);
    expect(new Set(ev.map((e) => e.uid)).size).toBe(7);
    expect(ev[0].title).toBe("Restock – Canal View Flat");
    expect(ics).toContain("DTSTART;VALUE=DATE:20270314");
    expect(ev[0].description).toContain("toilet-roll");
  });
});

describe("13. validation", () => {
  it("pack size 0, negative usage, average nights 0", () => {
    const s = { ...t1(), nights: 0, supplies: t1().supplies.map((x, i) => (i === 0 ? { ...x, pack: 0 } : i === 1 ? { ...x, usage: -1 } : x)) };
    const e = validate(s);
    expect(e.nights).toBe("Average nights must be at least 1.");
    expect(e[`pack.${s.supplies[0].id}`]).toBe("Pack size must be at least 1.");
    expect(e[`usage.${s.supplies[1].id}`]).toBe("Values can't be negative.");
    expect(validate(t1())).toEqual({});
    // Never NaN, even with no stays.
    const z = suppliesPlan({ ...S, stays: 0 }, fixture, "monthly", 2, c);
    expect(z.every((r) => Number.isFinite(r.perStay) && Number.isFinite(r.toOrder))).toBe(true);
  });
});

describe("14. stored figures drive the results", () => {
  it("spare sets and the toilet roll usage", () => {
    const raw = (figures["linenSupplies.content"].value as { json: { figures: object; supplies: { id: string; usage: number }[] } }).json;
    const c2 = readContent({ ...figures, "linenSupplies.content": { ...figures["linenSupplies.content"], value: { json: { ...raw, figures: { ...raw.figures, spareSets: 2 }, supplies: raw.supplies.map((x) => (x.id === "toilet-roll" ? { ...x, usage: 1 } : x)) } } } });
    expect(recommendedPar(2, 1, c2.figures).par).toBe(5);
    const s2 = { ...defaultSetup(c2), stays: 6, guests: 2.5, nights: 3 };
    expect(suppliesPlan(s2, s2.supplies, "monthly", 2, c2).find((r) => r.id === "toilet-roll")!.monthly).toBe(45);
  });
});

describe("15. handoffs", () => {
  it("cupboard levels reach the Cleaning checklist; laundry 21.00 and consumables reach the Cleaning fee calculator", () => {
    const rows = suppliesPlan(S, [{ ...fixture[0], name: "Toilet roll", price: 4.5 }, { ...fixture[2], name: "Bin bags" }], "fortnightly", 2, c);
    const cl = checklistContent(figures);
    const h = makeHandoff("linen-par", "linen-and-supplies-calculator", cupboardHandoff(rows));
    const got = checklistImport(checklistDefaults(cl), [h], cl);
    expect(got.setup.restock).toEqual([{ name: "Toilet roll", par: 8 }, { name: "Bin bags", par: 4 }]);
    expect(buildChecklist(got.setup, cl).sections.some((x) => x.area === "restock")).toBe(true);
    const s = { ...S, laundryPrices: { sets: { king: 6, single: 4 }, towelSet: 2, bathMat: 1, teaTowel: 0.5 } };
    const fee = feeHandoff(costs(s, [], rows, c));
    expect(fee).toEqual({ laundryPerStay: 21, consumablesPerStay: 1.88 });
    const fc = feeContent(figures);
    const r = importLinen(feeDefaults(fc), fee, fc);
    expect([r.inputs.laundryFlat, r.inputs.consumables]).toEqual([21, 1.88]);
  });
  it("appliances switch items off", () => {
    const items = applyAppliances(defaultSetup(c).supplies, { dishwasher: false, washer: false });
    expect(items.filter((x) => x.requires).every((x) => !x.on)).toBe(true);
  });
});

describe("printable lists", () => {
  it("shopping list, restock and the cupboard levels page, with real text", async () => {
    const { jsPDF } = await import("jspdf");
    const { pdfMeasure, pageText, renderPdf } = await import("../print-layout");
    const { layoutLists } = await import("./layout");
    const s = { ...S, own: { "bath-towel": 4 } };
    const p = parFor(s, c);
    const rows = suppliesPlan(s, [{ ...fixture[0], name: "Toilet roll", onHand: 5 }], "fortnightly", 2, c);
    const doc = layoutLists(s, { par: p.par, reason: p.recommended.reason }, linenList(s, p.par, c), rows, pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })));
    const all = doc.pages.map(pageText).join("\n");
    expect(all).toContain("Shopping list");
    expect(all).toContain("Restock this fortnight");
    expect(all).toContain("5 Low");
    expect(pageText(doc.pages[doc.pages.length - 1])).toContain("Cupboard levels - Canal View Flat");
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, doc);
    expect(pdf.output().startsWith("%PDF")).toBe(true);
  });
});
