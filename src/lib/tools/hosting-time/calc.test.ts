import { describe, expect, it } from "vitest";
import { figuresSeed } from "@/data/figures.seed";
import type { Figures } from "../figures";
import { bookingsOf, calcTime, defaultInputs, exampleInputs, formatHm, importInputs, longLetHandoff, portfolio, quickToDetailed, readContent, tipsFor, validate, whatThisMeans, type Inputs } from ".";
import { defaultInputs as svlDefaults, readContent as svlContent, importHostingHours } from "../short-vs-long";

const figures: Figures = Object.fromEntries(figuresSeed.map((f) => [f.key, f]));
const content = readContent(figures);
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Test 1: Quick mode, 8 bookings, our starting assumptions. */
const t1 = (over: Partial<Inputs> = {}): Inputs => ({ ...defaultInputs(content), bookings: 8, ...over });
/** Test 1 switched to Detailed (values carried over). */
const t1d = (over: Partial<Inputs> = {}): Inputs => {
  const q = t1();
  return { ...q, mode: "detailed", tasks: quickToDetailed(q.quick, content), ...over };
};

describe("1–3. Quick mode", () => {
  const r = calcTime(t1(), content);
  it("1. 600 + 260 + 60 + 120 = 1,040 min: 17 h 20 m, 208 h a year, 27.7 working days, 2 h 10 m per booking", () => {
    expect(r2(r.totalMinutes)).toBe(1040);
    expect(formatHm(r.totalMinutes)).toBe("17 h 20 m");
    expect(r2(r.hoursMonth)).toBe(17.33);
    expect(r2(r.hoursYear)).toBe(208);
    expect(r.workingDays.toFixed(1)).toBe("27.7");
    expect(r2(r.perBooking!)).toBe(130);
    expect(formatHm(r.perBooking!)).toBe("2 h 10 m");
  });
  it("2. £20 an hour: £346.67 a month, £4,160 a year", () => {
    const v = calcTime(t1({ hourValue: 20 }), content).value!;
    expect([r2(v.month), r2(v.year)]).toEqual([346.67, 4160]);
  });
  it("3. £1,500 profit: £86.54 an hour", () => {
    expect(r2(calcTime(t1({ profit: 1500 }), content).effectiveHourly!)).toBe(86.54);
  });
});

describe("4–5. hand it over, biggest drain", () => {
  const r = calcTime(t1(), content);
  it("4. delegable 980 min (16.33 h), keep 60 min (1 h)", () => {
    expect([r2(r.delegable), r2(r.keep)]).toEqual([980, 60]);
  });
  it("5. Guest messages, 360 min", () => {
    expect(r.categories[0]).toMatchObject({ category: "Guest messages", minutes: 360 });
  });
});

describe("6. portfolio", () => {
  const props = [1, 2, 3].map((i) => ({ id: `p${i}`, name: `Flat ${i}`, bookings: 8, turnovers: null }));
  it("shared admin: (1,040 − 120) × 3 + 120 = 2,880 min (48 h); not shared: 3,120 (52 h)", () => {
    expect(r2(calcTime(t1({ portfolioOn: true, properties: props, shared: true }), content).totalMinutes)).toBe(2880);
    expect(r2(calcTime(t1({ portfolioOn: true, properties: props, shared: false }), content).totalMinutes)).toBe(3120);
    expect(portfolio(t1({ properties: props }), content).rows.map((x) => r2(x.minutes))).toEqual([920, 920, 920]);
  });
});

describe("7–11. Detailed tasks", () => {
  const base = r2(calcTime(t1d(), content).totalMinutes);
  const on = (id: string, a: number, b = 0) => (inp: Inputs) => ({ ...inp, tasks: { ...inp.tasks, [id]: { used: true, a, b } } });
  it("7. self-clean 2.5 h × 8 turnovers: +1,200 min, none handed over", () => {
    const i = on("selfClean", 2.5)(t1d());
    const r = calcTime(i, content);
    expect(r2(r.totalMinutes) - base).toBe(1200);
    expect(r2(r.delegable)).toBe(r2(calcTime(t1d(), content).delegable));
  });
  it("8. key handover 15 min + 30 min each way, 8 bookings: +600 min", () => {
    expect(r2(calcTime(on("handover", 15, 30)(t1d()), content).totalMinutes) - base).toBe(600);
  });
  it("10. compliance 6 h a year: +30 min a month", () => {
    expect(r2(calcTime(on("compliance", 6)(t1d()), content).totalMinutes) - base).toBe(30);
  });
  it("11. out-of-hours 10 × 10 min: +100 min, 10 interruptions, 50 delegable", () => {
    const r = calcTime(on("ooh", 10, 10)(t1d()), content);
    expect(r2(r.totalMinutes) - base).toBe(100);
    expect(r.outOfHours).toEqual({ messages: 10, minutes: 100 });
    expect(r2(r.delegable) - r2(calcTime(t1d(), content).delegable)).toBe(50);
  });
});

describe("9. bookings from occupancy", () => {
  it("30.4 × 60% ÷ 3 = 6.08", () => {
    expect(r2(bookingsOf({ ...defaultInputs(content), bookingsKind: "occupancy", occupancy: 60, avgStay: 3 }, content))).toBe(6.08);
  });
});

describe("12. zero bookings", () => {
  it("per booking –, weekly/monthly/yearly tasks still counted", () => {
    const r = calcTime(t1({ bookings: 0 }), content);
    expect(r.perBooking).toBeNull();
    expect(r2(r.totalMinutes)).toBe(260 + 60 + 120);
  });
});

describe("13. Quick → Detailed keeps the totals", () => {
  it("identical, including with custom sliders", () => {
    expect(r2(calcTime(t1d(), content).totalMinutes)).toBe(1040);
    const q = t1({ quick: { messaging: 30, turnover: 25, reviews: 5, pricing: 90, issues: 3, issueMinutes: 20, adminHours: 3 }, enquiries: 4 });
    const d = { ...q, mode: "detailed" as const, tasks: quickToDetailed(q.quick, content) };
    expect(r2(calcTime(d, content).totalMinutes)).toBe(r2(calcTime(q, content).totalMinutes));
    expect(r2(calcTime(d, content).delegable)).toBe(r2(calcTime(q, content).delegable));
  });
});

describe("14. stored figures drive the results", () => {
  it("a default minute value and a handover share", () => {
    const ht = (figures["hostingTime.content"].value as { json: { quick: { messaging: object }; tasks: { id: string; share: number }[] } }).json;
    const c = readContent({ ...figures, "hostingTime.content": { ...figures["hostingTime.content"], value: { json: { ...ht, quick: { ...ht.quick, messaging: { ...ht.quick.messaging, a: 60 } }, tasks: ht.tasks.map((t) => (t.id === "bookkeeping" || t.id === "platformAdmin" ? { ...t, share: 1 } : t)) } } } });
    const r = calcTime({ ...defaultInputs(c), bookings: 8 }, c);
    expect(r2(r.totalMinutes)).toBe(1040 + 8 * 15);
    expect(r2(r.keep)).toBe(0);
  });
});

describe("15. Compare with long-letting", () => {
  it("writes hosting hours, and the long-let tool reads them", () => {
    const h = longLetHandoff(t1({ profit: 1500 }), calcTime(t1({ profit: 1500 }), content));
    expect(h.hoursPerMonth).toBe(17.33);
    expect(h.monthlyProfit).toBe(1500);
    const sc = svlContent(figures);
    const got = importHostingHours(svlDefaults(sc), h)!;
    expect(got.inputs.shortHours).toBe(17.33);
  });
});

describe("validation, imports, tips, wording", () => {
  it("validation", () => {
    expect(validate(t1({ bookings: -1 })).bookings).toBe("Bookings can’t be negative.");
    expect(validate(t1({ quick: { ...t1().quick, messaging: -5 } }))["quick.messaging"]).toBe("Minutes can’t be negative.");
  });
  it("imports occupancy, average stay and profit, never overwriting", () => {
    const r = importInputs(defaultInputs(content), [{ kind: "profit-inputs", data: { occupancyPercent: 70, averageStay: 2.5, monthlyProfit: 1200 } }], content);
    expect([r.inputs.bookingsKind, r.inputs.occupancy, r.inputs.avgStay, r.inputs.profit]).toEqual(["occupancy", 70, 2.5, 1200]);
    expect(importInputs({ ...defaultInputs(content), profit: 900 }, [{ kind: "profit-inputs", data: { monthlyProfit: 1200 } }], content).fields).toEqual([]);
  });
  it("tips for the top drains, and what this means", () => {
    const r = calcTime(t1({ profit: 1500 }), content);
    expect(tipsFor(r, content).map((t) => t.id)).toEqual(["messages", "pricing", "turnovers"]);
    expect(whatThisMeans(t1({ profit: 1500 }), r, content)).toBe("Your listing takes about 17.3 hours a month (27.7 working days a year). Your biggest drain is guest messages at 6 hours a month. Your time earns about £86.54 an hour. About 16.3 of those hours could be handed over to a team, leaving you with the decisions.");
  });
  it("the example is test 1", () => {
    expect(r2(calcTime(exampleInputs(content), content).totalMinutes)).toBe(1040);
  });
});
