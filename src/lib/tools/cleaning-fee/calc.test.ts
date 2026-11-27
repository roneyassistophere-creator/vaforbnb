import { describe, expect, it } from "vitest";
import { figuresSeed } from "@/data/figures.seed";
import type { Figures } from "../figures";
import { byStayLength, calculate, compareSummary, defaultInputs, exampleInputs, importChecklist, importFromProfit, importLinen, importStayMix, profitHandoff, readContent, stayMix, turnoverCost, validate, whatThisMeans, type Inputs } from ".";

const figures: Figures = Object.fromEntries(figuresSeed.map((f) => [f.key, f]));
const content = readContent(figures);
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Test 1: cleaner 35 + laundry 15 + consumables 5, average stay 3, rate 100. */
const t1 = (over: Partial<Inputs> = {}): Inputs => ({ ...defaultInputs(content), cleanerKind: "flat", cleanerFlat: 35, laundryKind: "flat", laundryFlat: 15, consumables: 5, avgStay: 3, rate: 100, feePreset: "custom", customFee: 0, rounding: 0, ...over });
/** Test 2: test 1 with the host-only fee. */
const t2 = (over: Partial<Inputs> = {}) => t1({ feePreset: "host-only", ...over });
const run = (i: Inputs, c = content) => calculate(i, c);

describe("1–2. fee and gross-up", () => {
  it("1. no platform fee: fee 55.00, 18.33 a night", () => {
    const r = run(t1());
    expect([r2(r.a.required), r2(r.a.perNight)]).toEqual([55, 18.33]);
  });
  it("2. host-only 15.5%: required 65.09 (21.70 a night); rounded to £5: 70.00, kept 59.15, surplus 4.15", () => {
    const r = run(t2());
    expect([r2(r.a.required), r2(r.a.perNight)]).toEqual([65.09, 21.7]);
    const rr = run(t2({ rounding: 5 }));
    expect([rr.a.suggested, r2(rr.a.kept), r2(rr.a.surplus)]).toEqual([70, 59.15, 4.15]);
    expect(rr.a.perNight).toBeCloseTo(70 / 3, 10);
    expect(run(t2({ rounding: 1 })).a.suggested).toBe(66);
  });
});

describe("3. fold into the rate", () => {
  it("uplift 21.70, new rate 121.70", () => {
    const r = run(t2());
    expect([r2(r.b.uplift), r2(r.b.newRate)]).toEqual([21.7, 121.7]);
  });
});

describe("4. per stay length (exact fee)", () => {
  const rows = byStayLength(t2(), run(t2()));
  const at = (n: number) => rows.find((x) => x.nights === n)!.options;
  it("1 night: 165.09 vs 121.70; keep 84.50 vs 47.83", () => {
    expect([r2(at(1).A!.total), r2(at(1).B!.total), r2(at(1).A!.keep), r2(at(1).B!.keep)]).toEqual([165.09, 121.7, 84.5, 47.83]);
  });
  it("3 nights: 365.09 both; keep 253.50 both", () => {
    expect([r2(at(3).A!.total), r2(at(3).B!.total), r2(at(3).A!.keep), r2(at(3).B!.keep)]).toEqual([365.09, 365.09, 253.5, 253.5]);
  });
  it("7 nights: 765.09 vs 851.87; keep 591.50 vs 664.83", () => {
    expect([r2(at(7).A!.total), r2(at(7).B!.total), r2(at(7).A!.keep), r2(at(7).B!.keep)]).toEqual([765.09, 851.87, 591.5, 664.83]);
  });
  it("highlights and the plain-English summary", () => {
    expect(rows.find((x) => x.nights === 1)!.cheapest).toEqual(["B"]);
    expect(rows.find((x) => x.nights === 1)!.bestKeep).toEqual(["A"]);
    // Full precision: £86.785 shows as £86.79 (the brief's £86.78 subtracts the already-rounded totals).
    expect(compareSummary(rows)).toBe("A separate fee makes a 1-night stay cost guests £165.09. Folding it in makes it £121.70, but you keep £36.67 less on that stay. At 7 nights, folding in charges guests £86.79 more.");
  });
});

describe("5–6. hybrid and VAT", () => {
  it("5. hybrid £30: kept 25.35, remaining 29.65, uplift 11.70", () => {
    const r = run(t2({ hybrid: 30 }));
    expect([r2(r.c.keptFromFee), r2(r.c.remaining), r2(r.c.uplift)]).toEqual([25.35, 29.65, 11.7]);
  });
  it("6. VAT registered + host-only: required 78.11", () => {
    expect(r2(run(t2({ vat: true })).a.required)).toBe(78.11);
  });
  it("management on cleaning fees only: Option B still covers the cost exactly at the average stay", () => {
    const i = t2({ mgmt: 20 });
    const r = run(i);
    expect(r2(byStayLength(i, r).find((x) => x.nights === 3)!.options.B!.keep)).toBe(r2(3 * 100 * 0.845));
  });
});

describe("7–8. cost builder and current fee", () => {
  it("7. 2.5 h × £16, 2 bed sets × £7, 4 towel sets × £2.50, consumables 6, waste 3, breakage 2 → 75.00", () => {
    const c = turnoverCost(t1({ cleanerKind: "hourly", hours: 2.5, hourRate: 16, laundryKind: "sets", bedSets: 2, bedSetPrice: 7, towelSets: 4, towelSetPrice: 2.5, consumables: 6, waste: 3, breakage: 2 }));
    expect(c.total).toBe(75);
  });
  it("8. current fee £55 at 15.5%: kept 46.48, short 8.53", () => {
    const r = run(t2({ currentFee: 55 }));
    expect([r.current!.kept, r.current!.short]).toEqual([46.48, 8.53]);
  });
});

describe("9–10. stay mix", () => {
  const mix = [20, 30, 25, 0, 15, 0, 10];
  it("9. average 3.00; Option B collects exactly the cost; 1 night −36.67, 7 nights +73.33", () => {
    const i = t2({ mixOn: true, mix });
    const m = stayMix(i, run(i), content);
    expect(r2(m.mixAvg)).toBe(3);
    expect(r2(m.options.find((o) => o.id === "B")!.diff)).toBe(0);
    expect(r2(m.perLengthB[0].diff)).toBe(-36.67);
    expect(r2(m.perLengthB[6].diff)).toBe(73.33);
    expect(m.prompt).toBe(false);
    expect(m.shortHeavy).toBe(true);
    expect(whatThisMeans(i, run(i), content)).toContain("Many of your guests stay 1–2 nights");
  });
  it("10. mix 2.4 vs entered 3: the update prompt shows", () => {
    const i = t2({ mixOn: true, mix: [30, 30, 20, 10, 10, 0, 0] });
    const m = stayMix(i, run(i), content);
    expect(r2(m.mixAvg)).toBe(2.4);
    expect(m.prompt).toBe(true);
  });
});

describe("11. short-stay fee", () => {
  it("£80 for 1–2 nights: used at 1 night; 67.60 ≥ 55 covers the cost", () => {
    const i = t2({ shortOn: true, shortMax: 2, shortFee: 80 });
    const r = run(i);
    expect(r2(r.d!.kept)).toBe(67.6);
    expect(r.d!.covers).toBe(true);
    const rows = byStayLength(i, r);
    expect(rows.find((x) => x.nights === 1)!.options.D!.total).toBe(180);
    expect(r2(rows.find((x) => x.nights === 3)!.options.D!.total)).toBe(365.09);
  });
});

describe("12–13. validation", () => {
  it("12. fees adding to 100% or more", () => {
    expect(validate(t1({ customFee: 85, mgmt: 15 }), content).fees).toBe("Fees can’t add up to 100% or more.");
  });
  it("13. negative cost, average stay 0, mix not 100%", () => {
    const e = validate(t1({ waste: -1, avgStay: 0, mixOn: true, mix: [50, 30, 0, 0, 0, 0, 0] }), content);
    expect([e.waste, e.avgStay, e.mix]).toEqual(["Costs can’t be negative.", "Average stay must be at least 1 night.", "Stay mix must add up to 100%."]);
    expect(Object.keys(validate(t2(), content))).toEqual([]);
  });
});

describe("14. stored presets drive the results", () => {
  it("host-only %", () => {
    const c = readContent({ ...figures, "fees.airbnbHostOnlyPercent": { ...figures["fees.airbnbHostOnlyPercent"], value: 20 } });
    expect(r2(run(t2(), c).a.required)).toBe(68.75);
  });
});

describe("15. imports and the profit hand-off", () => {
  it("Linen and Profit prefill laundry, consumables, average stay, rate and fee; never overwrite", () => {
    const base = defaultInputs(content);
    const l = importLinen(base, { laundryPerStay: 18, consumablesPerStay: 6 }, content);
    expect([l.inputs.laundryKind, l.inputs.laundryFlat, l.inputs.consumables, l.fields]).toEqual(["flat", 18, 6, ["laundry", "consumables"]]);
    const p = importFromProfit(base, { averageStay: 2.5, nightlyRate: 120, platformFeePercent: 14 }, content);
    expect([p.inputs.avgStay, p.inputs.rate, p.inputs.feePreset, p.inputs.customFee]).toEqual([2.5, 120, "custom", 14]);
    const filled = { ...base, avgStay: 4, rate: 90, consumables: 3 };
    expect(importFromProfit(filled, { averageStay: 2.5, nightlyRate: 120 }, content).fields).toEqual([]);
    expect(importLinen(filled, { consumablesPerStay: 6 }, content).inputs.consumables).toBe(3);
  });
  it("stay mix from Booking performance", () => {
    const m = importStayMix(defaultInputs(content), { mix: [20, 30, 25, 0, 15, 0, 10], averageStay: 3.2 }, content);
    expect([m.inputs.mixOn, m.inputs.mix, m.inputs.avgStay]).toEqual([true, [20, 30, 25, 0, 15, 0, 10], 3.2]);
  });
  it("Use this turnover cost writes cost (less consumables), consumables and the fee", () => {
    expect(profitHandoff(run(t2({ rounding: 5 })))).toEqual({ turnoverCost: 50, consumables: 5, cleaningFee: 70 });
  });
  it("the example is test 1 with the host-only fee", () => {
    expect(r2(run(exampleInputs(content)).a.required)).toBe(65.09);
  });
});

describe("hours from the Cleaning checklist generator", () => {
  it("fills an untouched cleaner as hourly with the estimated hours, never overwriting", () => {
    const r = importChecklist(defaultInputs(content), { hours: 2.47, minutes: 148 }, content);
    expect([r.inputs.cleanerKind, r.inputs.hours, r.fields]).toEqual(["hourly", 2.47, ["cleaner hours"]]);
    expect(importChecklist({ ...defaultInputs(content), hours: 3.5 }, { hours: 2.47 }, content).fields).toEqual([]);
  });
});
