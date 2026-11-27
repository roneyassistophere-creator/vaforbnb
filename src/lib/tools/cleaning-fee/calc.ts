import type { Content } from "./content";

/**
 * Cleaning fee calculator: plain functions, full precision.
 * k = what you keep from each £1 of cleaning fee (platform fee, management on
 * cleaning fees, VAT). kRate = the same for the nightly rate (no management
 * on cleaning fees), used for folding cleaning into the rate.
 */

export type FeePreset = "host-only" | "split" | "direct" | "custom";
export const LENGTHS = [1, 2, 3, 4, 5, 6, 7];

export type Inputs = {
  cleanerKind: "flat" | "hourly";
  cleanerFlat: number;
  hours: number;
  hourRate: number;
  laundryKind: "flat" | "sets";
  laundryFlat: number;
  bedSets: number;
  bedSetPrice: number;
  towelSets: number;
  towelSetPrice: number;
  consumables: number;
  waste: number;
  travel: number;
  inspection: number;
  breakage: number;
  other: number;
  avgStay: number;
  rate: number;
  feePreset: FeePreset;
  customFee: number;
  mgmt: number;
  vat: boolean;
  rounding: number;
  currentFee: number;
  mixOn: boolean;
  /** % of bookings for 1–6 nights and 7+. */
  mix: number[];
  shortOn: boolean;
  shortMax: number;
  shortFee: number;
  hybrid: number;
  midCost: number;
  midEvery: number;
};

export function defaultInputs(c: Content): Inputs {
  const d = c.defaults;
  return {
    cleanerKind: d.cleanerKind,
    cleanerFlat: 0,
    hours: d.hours,
    hourRate: d.hourRate,
    laundryKind: d.laundryKind,
    laundryFlat: 0,
    bedSets: d.bedSets,
    bedSetPrice: d.bedSetPrice,
    towelSets: d.towelSets,
    towelSetPrice: d.towelSetPrice,
    consumables: 0,
    waste: 0,
    travel: 0,
    inspection: 0,
    breakage: 0,
    other: 0,
    avgStay: d.avgStay,
    rate: d.rate,
    feePreset: "host-only",
    customFee: 0,
    mgmt: 0,
    vat: false,
    rounding: c.model.defaultRounding,
    currentFee: 0,
    mixOn: false,
    mix: [...d.mix],
    shortOn: false,
    shortMax: 2,
    shortFee: 0,
    hybrid: 0,
    midCost: 0,
    midEvery: 7,
  };
}

export function exampleInputs(c: Content): Inputs {
  const e = c.example;
  return { ...defaultInputs(c), cleanerKind: "flat", cleanerFlat: e.cleanerFlat, laundryKind: "flat", laundryFlat: e.laundryFlat, consumables: e.consumables, avgStay: e.avgStay, rate: e.rate };
}

/* ---- Validation ----------------------------------------------------------------------- */

export type Errors = Partial<Record<string, string>>;
const finite = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);

export function feeRate(inp: Inputs, c: Content): number {
  return inp.feePreset === "host-only" ? c.fees.hostOnly : inp.feePreset === "split" ? c.fees.split : inp.feePreset === "direct" ? c.fees.direct : inp.customFee / 100;
}

export function validate(inp: Inputs, c: Content): Errors {
  const e: Errors = {};
  const cost = (k: keyof Inputs) => {
    const v = inp[k] as number;
    if (!finite(v) || v < 0) e[k] = "Costs can’t be negative.";
  };
  for (const k of ["cleanerFlat", "hours", "hourRate", "laundryFlat", "bedSets", "bedSetPrice", "towelSets", "towelSetPrice", "consumables", "waste", "travel", "inspection", "breakage", "other", "currentFee", "shortFee", "hybrid", "midCost"] as const) cost(k);
  if (!finite(inp.avgStay) || inp.avgStay < 1) e.avgStay = "Average stay must be at least 1 night.";
  if (!finite(inp.rate) || inp.rate < 0) e.rate = "Enter a nightly rate of £0 or more.";
  if (inp.feePreset === "custom" && (!finite(inp.customFee) || inp.customFee < 0)) e.customFee = "Enter a fee of 0% or more.";
  if (!finite(inp.mgmt) || inp.mgmt < 0) e.mgmt = "Enter a fee of 0% or more.";
  if (feeRate(inp, c) * 100 + (finite(inp.mgmt) ? inp.mgmt : 0) >= 100) e.fees = "Fees can’t add up to 100% or more.";
  if (inp.mixOn) {
    inp.mix.forEach((v, i) => {
      if (!finite(v) || v < 0 || v > 100) e[`mix.${i}`] = "Enter a share between 0% and 100%.";
    });
    const total = inp.mix.reduce((t, v) => t + (finite(v) ? v : 0), 0);
    if (Math.abs(total - 100) > 0.01) e.mix = "Stay mix must add up to 100%.";
  }
  if (inp.shortOn && (!finite(inp.shortMax) || inp.shortMax < 1 || !Number.isInteger(inp.shortMax))) e.shortMax = "Enter a whole number of nights, at least 1.";
  if (inp.midCost > 0 && (!finite(inp.midEvery) || inp.midEvery < 1)) e.midEvery = "Enter at least 1 night.";
  return e;
}

/* ---- Cost and keep rate --------------------------------------------------------------- */

export function turnoverCost(inp: Inputs) {
  const cleaner = inp.cleanerKind === "flat" ? inp.cleanerFlat : inp.hours * inp.hourRate;
  const laundry = inp.laundryKind === "flat" ? inp.laundryFlat : inp.bedSets * inp.bedSetPrice + inp.towelSets * inp.towelSetPrice;
  const lines = [
    { id: "cleaner", label: "Cleaner", value: cleaner },
    { id: "laundry", label: "Laundry", value: laundry },
    { id: "consumables", label: "Consumables", value: inp.consumables },
    { id: "waste", label: "Waste collection", value: inp.waste },
    { id: "travel", label: "Travel or key handover", value: inp.travel },
    { id: "inspection", label: "Inspection or photo check", value: inp.inspection },
    { id: "breakage", label: "Breakage allowance", value: inp.breakage },
    { id: "other", label: "Other", value: inp.other },
  ];
  return { lines, cleaner, laundry, total: lines.reduce((t, l) => t + l.value, 0) };
}

export function keepRate(inp: Inputs, c: Content) {
  const f = feeRate(inp, c);
  const m = inp.mgmt / 100;
  const v = inp.vat ? 1 + c.vatRate : 1;
  return { f, m, vat: v, k: (1 - f - m) / v, kRate: (1 - f) / v };
}

export type Reach = { ok: true } | { ok: false; message: string };

/** To the penny, with halves rounding up (avoids 8.525 showing as 8.52 from binary rounding). */
export const pennies = (n: number) => Math.round(n * 100 + 1e-6) / 100;

const roundUp = (x: number, step: number) => (step > 0 ? Math.ceil(x / step - 1e-9) * step : x);

export function optionA(cost: number, k: number, step: number, avgStay: number) {
  const required = cost / k;
  const suggested = roundUp(required, step);
  const kept = suggested * k;
  return { required, suggested, kept, surplus: kept - cost, perNight: suggested / avgStay };
}

export function optionB(cost: number, kRate: number, avgStay: number, rate: number) {
  const uplift = cost / avgStay / kRate;
  return { uplift, newRate: rate + uplift };
}

export function optionC(cost: number, k: number, kRate: number, avgStay: number, hybrid: number) {
  const keptFromFee = hybrid * k;
  const remaining = Math.max(0, cost - keptFromFee);
  return { keptFromFee, remaining, uplift: remaining / avgStay / kRate };
}

export function optionD(cost: number, k: number, shortFee: number) {
  const kept = shortFee * k;
  return { kept, covers: kept >= cost - 1e-9 };
}

/* ---- Everything ------------------------------------------------------------------------- */

export type OptionId = "A" | "B" | "C" | "D";
export type StayRow = { nights: number; label: string; options: Partial<Record<OptionId, { total: number; perNight: number; keep: number }>>; cheapest: OptionId[]; bestKeep: OptionId[] };

export function calculate(inp: Inputs, c: Content) {
  const cost = turnoverCost(inp);
  const kr = keepRate(inp, c);
  const a = optionA(cost.total, kr.k, inp.rounding, inp.avgStay);
  const b = optionB(cost.total, kr.kRate, inp.avgStay, inp.rate);
  const cc = optionC(cost.total, kr.k, kr.kRate, inp.avgStay, inp.hybrid);
  const d = inp.shortOn ? optionD(cost.total, kr.k, inp.shortFee) : null;
  const current = inp.currentFee > 0 ? { kept: pennies(inp.currentFee * kr.k), short: pennies(cost.total - inp.currentFee * kr.k) } : null;
  const mid = inp.midCost > 0 ? { fee: inp.midCost / kr.k, every: inp.midEvery } : null;
  return { cost, kr, a, b, c: cc, d, current, mid };
}

export type Result = ReturnType<typeof calculate>;

/** Host keeps after cleaning: fee part × (1 − f − m) + rate part × (1 − f), both ÷ VAT, minus the cost. */
const keep = (feePart: number, ratePart: number, r: Result) => (feePart * (1 - r.kr.f - r.kr.m) + ratePart * (1 - r.kr.f)) / r.kr.vat - r.cost.total;

export function byStayLength(inp: Inputs, r: Result): StayRow[] {
  const lengths = [...LENGTHS, ...(LENGTHS.includes(inp.avgStay) ? [] : [inp.avgStay])];
  return lengths.map((L) => {
    const fees: Partial<Record<OptionId, { fee: number; ratePart: number }>> = {
      A: { fee: r.a.suggested, ratePart: L * inp.rate },
      B: { fee: 0, ratePart: L * r.b.newRate },
    };
    if (inp.hybrid > 0) fees.C = { fee: inp.hybrid, ratePart: L * (inp.rate + r.c.uplift) };
    if (r.d) fees.D = { fee: L <= inp.shortMax ? inp.shortFee : r.a.suggested, ratePart: L * inp.rate };
    const options: StayRow["options"] = {};
    for (const [id, v] of Object.entries(fees) as [OptionId, { fee: number; ratePart: number }][]) {
      const total = v.fee + v.ratePart;
      options[id] = { total, perNight: total / L, keep: keep(v.fee, v.ratePart, r) };
    }
    const vals = Object.entries(options) as [OptionId, { total: number; perNight: number; keep: number }][];
    const minPer = Math.min(...vals.map(([, v]) => v.perNight));
    const maxKeep = Math.max(...vals.map(([, v]) => v.keep));
    const near = (x: number, y: number) => Math.abs(x - y) < 0.005;
    return {
      nights: L,
      label: LENGTHS.includes(L) && L !== inp.avgStay ? `${L} night${L === 1 ? "" : "s"}` : `${+L.toFixed(2)} nights (your average)`,
      options,
      cheapest: vals.filter(([, v]) => near(v.perNight, minPer)).map(([id]) => id),
      bestKeep: vals.filter(([, v]) => near(v.keep, maxKeep)).map(([id]) => id),
    };
  });
}

/** Per 100 bookings: cleaning collected (net of fees) vs the cost, per option; and Option B per length. */
export function stayMix(inp: Inputs, r: Result, c: Content) {
  const nights = LENGTHS.map((L, i) => (i === 6 ? c.model.sevenPlusNights : L));
  const shares = inp.mix.map((s) => s / 100);
  const mixAvg = shares.reduce((t, s, i) => t + s * nights[i], 0);
  const cost100 = 100 * r.cost.total;
  const collected = (perBooking: (L: number) => number) => 100 * shares.reduce((t, s, i) => t + s * perBooking(nights[i]), 0);
  const options: { id: OptionId; collected: number; cost: number; diff: number }[] = [
    { id: "A", collected: collected(() => r.a.suggested * r.kr.k), cost: cost100, diff: 0 },
    { id: "B", collected: collected((L) => L * r.b.uplift * r.kr.kRate), cost: cost100, diff: 0 },
  ];
  if (inp.hybrid > 0) options.push({ id: "C", collected: collected((L) => inp.hybrid * r.kr.k + L * r.c.uplift * r.kr.kRate), cost: cost100, diff: 0 });
  if (r.d) options.push({ id: "D", collected: collected((L) => (L <= inp.shortMax ? inp.shortFee : r.a.suggested) * r.kr.k), cost: cost100, diff: 0 });
  for (const o of options) o.diff = o.collected - o.cost;
  const perLengthB = nights.map((L, i) => ({ label: i === 6 ? "7+ nights" : `${L} night${L === 1 ? "" : "s"}`, share: inp.mix[i], diff: L * r.b.uplift * r.kr.kRate - r.cost.total }));
  const shortShare = (inp.mix[0] ?? 0) + (inp.mix[1] ?? 0);
  return { mixAvg, options, perLengthB, prompt: Math.abs(mixAvg - inp.avgStay) > c.model.mixCheckNights, shortHeavy: shortShare >= c.model.shortStaySharePercent };
}

/* ---- Shared device format ------------------------------------------------------------------ */

type Imported = { inputs: Inputs; fields: string[] };

/** From the profit calculator ("profit-inputs"): average stay, nightly rate and platform fee. */
export function importFromProfit(inp: Inputs, data: unknown, c: Content): Imported {
  const base = defaultInputs(c);
  const d = (data ?? {}) as { averageStay?: unknown; nightlyRate?: unknown; platformFeePercent?: unknown };
  const next = { ...inp };
  const fields: string[] = [];
  if (typeof d.averageStay === "number" && d.averageStay >= 1 && inp.avgStay === base.avgStay) {
    next.avgStay = Math.round(d.averageStay * 100) / 100;
    fields.push("average stay");
  }
  if (typeof d.nightlyRate === "number" && d.nightlyRate > 0 && inp.rate === base.rate) {
    next.rate = d.nightlyRate;
    fields.push("nightly rate");
  }
  if (typeof d.platformFeePercent === "number" && d.platformFeePercent >= 0 && d.platformFeePercent < 100 && inp.feePreset === base.feePreset && Math.abs(d.platformFeePercent / 100 - c.fees.hostOnly) > 1e-9) {
    next.feePreset = "custom";
    next.customFee = d.platformFeePercent;
    fields.push("platform fee");
  }
  return { inputs: next, fields };
}

/** From the Booking performance tool ("stay-mix"): shares for 1–6 and 7+ nights, and the average stay. */
export function importStayMix(inp: Inputs, data: unknown, c: Content): Imported {
  const base = defaultInputs(c);
  const d = (data ?? {}) as { mix?: unknown; averageStay?: unknown };
  if (!Array.isArray(d.mix) || d.mix.length !== 7 || !d.mix.every((x) => typeof x === "number" && x >= 0)) return { inputs: inp, fields: [] };
  const total = (d.mix as number[]).reduce((t, x) => t + x, 0);
  if (Math.abs(total - 100) > 0.5) return { inputs: inp, fields: [] };
  const fields: string[] = [];
  const next = { ...inp };
  if (!inp.mixOn || inp.mix.every((v, i) => v === base.mix[i])) {
    next.mixOn = true;
    next.mix = (d.mix as number[]).map((x) => Math.round(x * 10) / 10);
    fields.push("stay mix");
  }
  if (typeof d.averageStay === "number" && d.averageStay >= 1 && inp.avgStay === base.avgStay && !fields.includes("average stay")) {
    next.avgStay = Math.round(d.averageStay * 100) / 100;
    fields.push("average stay");
  }
  return { inputs: next, fields };
}

/** From the Linen and supplies calculator ("linen-costs"): laundry and consumables per stay. */
export function importLinen(inp: Inputs, data: unknown, c: Content): Imported {
  const base = defaultInputs(c);
  const d = (data ?? {}) as { laundryPerStay?: unknown; consumablesPerStay?: unknown };
  const next = { ...inp };
  const fields: string[] = [];
  if (typeof d.laundryPerStay === "number" && d.laundryPerStay >= 0 && inp.laundryKind === base.laundryKind && inp.laundryFlat === base.laundryFlat) {
    next.laundryKind = "flat";
    next.laundryFlat = d.laundryPerStay;
    fields.push("laundry");
  }
  if (typeof d.consumablesPerStay === "number" && d.consumablesPerStay >= 0 && inp.consumables === base.consumables) {
    next.consumables = d.consumablesPerStay;
    fields.push("consumables");
  }
  return { inputs: next, fields };
}

/** From the Cleaning checklist generator ("cleaning-checklist"): the estimated hours per clean, into an untouched hourly cleaner. */
export function importChecklist(inp: Inputs, data: unknown, c: Content): Imported {
  const base = defaultInputs(c);
  const d = (data ?? {}) as { hours?: unknown };
  const next = { ...inp };
  const fields: string[] = [];
  if (typeof d.hours === "number" && d.hours > 0 && d.hours <= 24 && inp.hours === base.hours && inp.cleanerKind === base.cleanerKind && inp.cleanerFlat === base.cleanerFlat) {
    next.cleanerKind = "hourly";
    next.hours = Math.round(d.hours * 100) / 100;
    fields.push("cleaner hours");
  }
  return { inputs: next, fields };
}

/** "Use this turnover cost in the profit calculator" ("cleaning-fee"). */
export function profitHandoff(r: Result) {
  const consumables = r.cost.lines.find((l) => l.id === "consumables")!.value;
  const r2 = (n: number) => Math.round(n * 100) / 100;
  return { turnoverCost: r2(r.cost.total - consumables), consumables: r2(consumables), cleaningFee: r2(r.a.suggested) };
}
