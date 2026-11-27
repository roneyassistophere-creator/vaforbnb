/**
 * Linen and supplies calculator: par, linen, supplies, restock, cost and
 * laundry logic as small pure functions. Every default comes from stored
 * figures; full precision throughout, rounded only for display.
 */
import { buildIcs } from "@/lib/tools/ics";
import type { Content, SupplyDef, Unit } from "./content";

/* ------------------------------------------------------------ inputs */

export type Laundry = { mode: "same-day" | "service" | "home"; days: number };
export type Supply = { id: string; name: string; on: boolean; usage: number; unit: Unit; pack: number; price: number | null; onHand: number | null; itemLabel: string; custom?: boolean; requires?: SupplyDef["requires"] };
export type Cycle = "weekly" | "fortnightly" | "monthly";

export type Setup = {
  propertyName: string;
  beds: Record<string, number>;
  sofaBeds: number;
  sofaBedSize: string;
  cots: number;
  bathrooms: number;
  kitchens: number;
  maxGuests: number;
  stays: number;
  guests: number;
  nights: number;
  backToBack: boolean;
  gapDays: number;
  dishwasher: boolean;
  washer: boolean;
  poolOrBeach: boolean;
  laundry: Laundry;
  parMode: "recommended" | "own";
  ownPar: number;
  pillowsPerBed: Record<string, number>;
  towels: Record<string, number>;
  matsPerBathroom: number;
  teaTowelsPerKitchen: number;
  protectorPar: number;
  spareDuvet: boolean;
  sparePillows: number;
  prices: Record<string, number | null>;
  lifespans: Record<string, number>;
  laundryPrices: { sets: Record<string, number | null>; towelSet: number | null; bathMat: number | null; teaTowel: number | null };
  bedsMade: "all" | "guests";
  own: Record<string, number>;
  ticked: string[];
  supplies: Supply[];
  cycle: Cycle;
  buffer: number;
};

export function defaultSetup(c: Content): Setup {
  const f = c.figures;
  return {
    propertyName: "",
    beds: Object.fromEntries(c.bedSizes.map((b) => [b.id, 0])),
    sofaBeds: 0,
    sofaBedSize: "double",
    cots: 0,
    bathrooms: 1,
    kitchens: 1,
    maxGuests: 2,
    stays: 6,
    guests: 2,
    nights: 3,
    backToBack: true,
    gapDays: 1,
    dishwasher: true,
    washer: true,
    poolOrBeach: false,
    laundry: { mode: "service", days: 2 },
    parMode: "recommended",
    ownPar: 3,
    pillowsPerBed: { ...f.pillowsPerBed },
    towels: { ...f.towelsPerGuest },
    matsPerBathroom: f.matsPerBathroom,
    teaTowelsPerKitchen: f.teaTowelsPerKitchen,
    protectorPar: f.protectorPar,
    spareDuvet: false,
    sparePillows: 0,
    prices: {},
    lifespans: { ...f.lifespanWashes },
    laundryPrices: { sets: {}, towelSet: null, bathMat: null, teaTowel: null },
    bedsMade: "all",
    own: {},
    ticked: [],
    supplies: c.supplies.map((s) => ({ id: s.id, name: s.name, on: s.on, usage: s.usage, unit: s.unit, pack: s.pack, price: null, onHand: null, itemLabel: s.itemLabel, requires: s.requires })),
    cycle: "fortnightly",
    buffer: f.safetyBufferStays,
  };
}

/** Test 1 from the brief: 1 king, a twin room (2 singles), 4 guests, 1 bathroom, 1 kitchen. */
export function exampleSetup(c: Content): Setup {
  const d = defaultSetup(c);
  return { ...d, propertyName: c.example.propertyName, beds: { ...d.beds, king: 1, single: 2 }, maxGuests: 4, stays: 6, guests: 2.5, nights: 3, laundry: { mode: "same-day", days: 0 } };
}

/** Beds by size, including sofa beds at their size. */
export const bedsBySize = (s: Setup) => {
  const out = { ...s.beds };
  if (s.sofaBeds > 0) out[s.sofaBedSize] = (out[s.sofaBedSize] ?? 0) + s.sofaBeds;
  return out;
};
export const totalBeds = (s: Setup) => Object.values(bedsBySize(s)).reduce((a, n) => a + n, 0);
export const totalPillows = (s: Setup) => Object.entries(bedsBySize(s)).reduce((a, [size, n]) => a + n * (s.pillowsPerBed[size] ?? 0), 0);

/* ------------------------------------------------------------ par */

export type Par = { par: number; onBed: number; inWash: number; spare: number; turnaround: number; gap: number; capped: boolean; reason: string };

/** 1 on the bed + max(1, ceil(turnaround ÷ gap)) in the wash + spare sets, capped at the stored maximum. Same-day laundry = turnaround 0. */
export function recommendedPar(turnaroundDays: number, gapDays: number, f: Content["figures"]): Par {
  const t = Math.max(0, turnaroundDays);
  const g = Math.max(1, gapDays);
  const inWash = Math.max(1, Math.ceil(t / g));
  const raw = 1 + inWash + f.spareSets;
  const par = Math.min(f.maxPar, raw);
  const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
  const laundry = t === 0 ? "your laundry is done the same day" : `your laundry takes ${days(t)}`;
  const reason = `1 on the bed + ${inWash} in the wash (${laundry} and changeovers can be ${days(g)} apart) + ${f.spareSets} spare = ${raw} sets${raw > par ? `, capped at ${par}` : ""}.`;
  return { par, onBed: 1, inWash, spare: f.spareSets, turnaround: t, gap: g, capped: raw > par, reason };
}

export const turnaroundOf = (s: Setup) => (s.laundry.mode === "same-day" ? 0 : Math.max(0, s.laundry.days));
export const gapOf = (s: Setup) => (s.backToBack ? 1 : Math.max(1, s.gapDays));

/** The par in use, and a warning if the host's own par is below the recommendation. */
export function parFor(s: Setup, c: Content) {
  const rec = recommendedPar(turnaroundOf(s), gapOf(s), c.figures);
  const par = s.parMode === "own" ? Math.min(c.figures.maxOwnPar, Math.max(c.figures.minOwnPar, s.ownPar)) : rec.par;
  return { par, recommended: rec, low: s.parMode === "own" && par < rec.par, warning: s.parMode === "own" && par < rec.par ? "You may run out on busy weeks." : "" };
}

/* ------------------------------------------------------------ linen */

export type LinenLine = { id: string; group: "Bedding" | "Towels" | "Kitchen" | "Protectors and bedding basics" | "Cot"; label: string; qty: number; type: string; positions: number; perSet: number };

/** Linen to own (see section 5.2 of the brief). */
export function linenList(s: Setup, par: number, c: Content): LinenLine[] {
  const beds = bedsBySize(s);
  const out: LinenLine[] = [];
  const add = (l: Omit<LinenLine, "perSet"> & { perSet?: number }) => {
    if (l.qty > 0) out.push({ perSet: l.positions, ...l });
  };
  for (const b of c.bedSizes) {
    const n = beds[b.id] ?? 0;
    add({ id: `fitted-${b.id}`, group: "Bedding", label: `Fitted sheet (${b.label.toLowerCase()})`, qty: n * par, type: "fitted", positions: n });
    add({ id: `cover-${b.id}`, group: "Bedding", label: `Duvet cover (${b.label.toLowerCase()})`, qty: n * par, type: "cover", positions: n });
  }
  const pillows = totalPillows(s);
  add({ id: "pillowcase", group: "Bedding", label: "Pillowcase", qty: pillows * par, type: "pillowcase", positions: pillows });
  const towel = (id: string, key: string, label: string, type: string) => {
    const positions = s.maxGuests * (s.towels[key] ?? 0);
    add({ id, group: "Towels", label, qty: positions * par, type, positions });
  };
  towel("bath-towel", "bath", "Bath towel", "bathTowel");
  towel("hand-towel", "hand", "Hand towel", "handTowel");
  towel("face-cloth", "face", "Face cloth", "faceCloth");
  towel("bath-sheet", "sheet", "Bath sheet", "bathSheet");
  towel("pool-towel", "pool", "Pool or beach towel", "poolTowel");
  const mats = s.bathrooms * s.matsPerBathroom;
  add({ id: "bath-mat", group: "Towels", label: "Bath mat", qty: mats * par, type: "bathMat", positions: mats });
  const tea = s.kitchens * s.teaTowelsPerKitchen;
  add({ id: "tea-towel", group: "Kitchen", label: "Tea towel", qty: tea * par, type: "teaTowel", positions: tea });
  for (const b of c.bedSizes) {
    const n = beds[b.id] ?? 0;
    add({ id: `mattress-${b.id}`, group: "Protectors and bedding basics", label: `Mattress protector (${b.label.toLowerCase()})`, qty: n * s.protectorPar, type: "mattressProtector", positions: n });
  }
  add({ id: "pillow-protector", group: "Protectors and bedding basics", label: "Pillow protector", qty: pillows * s.protectorPar, type: "pillowProtector", positions: pillows });
  for (const b of c.bedSizes) {
    const n = beds[b.id] ?? 0;
    add({ id: `duvet-${b.id}`, group: "Protectors and bedding basics", label: `Duvet (${b.label.toLowerCase()})`, qty: n + (s.spareDuvet && n > 0 && b.id === largestSize(s, c) ? 1 : 0), type: "duvet", positions: n, perSet: n });
  }
  add({ id: "pillow", group: "Protectors and bedding basics", label: "Pillow", qty: pillows + Math.max(0, s.sparePillows), type: "pillow", positions: pillows, perSet: pillows });
  const cot = s.cots * c.figures.cotSheetsPerCot;
  add({ id: "cot-sheet", group: "Cot", label: "Cot sheet", qty: cot * par, type: "cotSheet", positions: cot });
  return out;
}
const largestSize = (s: Setup, c: Content) => [...c.bedSizes].reverse().find((b) => (bedsBySize(s)[b.id] ?? 0) > 0)?.id;

/** "To buy" = max(0, needed − already own). */
export const toBuy = (line: LinenLine, own: Record<string, number>) => Math.max(0, line.qty - Math.max(0, own[line.id] ?? 0));
/** Clean spares to keep in the cupboard: one set's worth of each item. */
export const linenKeepAtLeast = (line: LinenLine) => line.perSet;

/* ------------------------------------------------------------ supplies */

export type SupplyRow = Supply & { monthly: number; perStay: number; packsPerMonth: number; cycleNeed: number; keepAtLeast: number; toOrder: number; packsToOrder: number; low: boolean; costMonth: number | null; packSpend: number | null };

/** Monthly quantity for one item (section 5.3). */
export function monthlyQuantity(it: Pick<Supply, "usage" | "unit">, s: Pick<Setup, "stays" | "guests" | "nights">): number {
  const S = Math.max(0, s.stays);
  const G = Math.max(0, s.guests);
  const N = Math.max(0, s.nights);
  switch (it.unit) {
    case "stay":
      return S * it.usage;
    case "guest-stay":
      return S * G * it.usage;
    case "night":
      return S * N * it.usage;
    case "guest-night":
      return S * G * N * it.usage;
    case "month":
      return it.usage;
  }
}

/** The restock plan for the items that are on. */
export function suppliesPlan(s: Setup, items: Supply[], cycle: Cycle, buffer: number, c: Content): SupplyRow[] {
  const perMonth = c.figures.cycles[cycle] ?? 1;
  return items
    .filter((it) => it.on)
    .map((it) => {
      const pack = Math.max(1, it.pack);
      const monthly = monthlyQuantity(it, s);
      const perStay = s.stays > 0 ? monthly / s.stays : 0;
      const cycleNeed = monthly / perMonth;
      const keepAtLeast = Math.ceil(perStay * Math.max(0, buffer) - 1e-9);
      const toOrder = Math.max(0, Math.ceil(cycleNeed + keepAtLeast - (it.onHand ?? 0) - 1e-9));
      const unitPrice = it.price !== null && it.price >= 0 ? it.price / pack : null;
      return {
        ...it,
        monthly,
        perStay,
        packsPerMonth: Math.ceil(monthly / pack - 1e-9),
        cycleNeed,
        keepAtLeast,
        toOrder,
        packsToOrder: Math.ceil(toOrder / pack - 1e-9),
        low: it.onHand !== null && it.onHand < keepAtLeast,
        costMonth: unitPrice === null ? null : monthly * unitPrice,
        packSpend: it.price === null ? null : Math.ceil(toOrder / pack - 1e-9) * it.price,
      };
    });
}

/** Turn items needing an appliance off when it isn't there. */
export const applyAppliances = (items: Supply[], s: Pick<Setup, "dishwasher" | "washer">) => items.map((it) => (it.requires === "dishwasher" && !s.dishwasher) || (it.requires === "washer" && !s.washer) ? { ...it, on: false } : it);

/* ------------------------------------------------------------ costs */

export type Costs = { linenTotal: number | null; replacement: { type: string; label: string; perYear: number }[]; replacementTotal: number | null; suppliesMonth: number | null; suppliesPerStay: number | null; packSpend: number | null; laundryPerTurnover: number | null };

const TYPE_LABEL: Record<string, string> = { fitted: "Fitted sheets", cover: "Duvet covers", pillowcase: "Pillowcases", bathTowel: "Bath towels", handTowel: "Hand towels", faceCloth: "Face cloths", bathSheet: "Bath sheets", poolTowel: "Pool or beach towels", bathMat: "Bath mats", teaTowel: "Tea towels", mattressProtector: "Mattress protectors", pillowProtector: "Pillow protectors", cotSheet: "Cot sheets" };

/** Yearly replacement for one line: price × positions × (turnovers a year ÷ lifespan in washes). */
export const replacementPerYear = (price: number, positions: number, turnoversPerYear: number, lifespan: number) => (lifespan > 0 ? price * positions * (turnoversPerYear / lifespan) : 0);

/** Laundry cost per turnover, from the laundry service's prices (null if no prices). */
export function laundryCostPerTurnover(s: Setup, c: Content): number | null {
  const p = s.laundryPrices;
  const any = Object.values(p.sets).some((x) => x !== null && x !== undefined) || p.towelSet !== null || p.bathMat !== null || p.teaTowel !== null;
  if (!any) return null;
  const made = bedsMade(s, c);
  const sets = Object.entries(made).reduce((a, [size, n]) => a + n * (p.sets[size] ?? 0), 0);
  return sets + (p.towelSet ?? 0) * Math.max(0, s.guests) + (p.bathMat ?? 0) * s.bathrooms + (p.teaTowel ?? 0) * s.teaTowelsPerKitchen * s.kitchens;
}

/** Beds made per stay: all beds, or ceil(guests ÷ 2) beds, largest first. */
export function bedsMade(s: Setup, c: Content): Record<string, number> {
  const beds = bedsBySize(s);
  if (s.bedsMade === "all") return beds;
  let need = Math.ceil(Math.max(0, s.guests) / c.figures.guestsPerBed - 1e-9);
  const out: Record<string, number> = {};
  for (const b of [...c.bedSizes].reverse()) {
    const n = Math.min(beds[b.id] ?? 0, need);
    if (n > 0) out[b.id] = n;
    need -= n;
  }
  return out;
}

export function costs(s: Setup, lines: LinenLine[], rows: SupplyRow[], c: Content): Costs {
  const priced = lines.filter((l) => typeof s.prices[l.id] === "number");
  const linenTotal = priced.length ? priced.reduce((a, l) => a + toBuy(l, s.own) * (s.prices[l.id] as number), 0) : null;
  const turnovers = Math.max(0, s.stays) * 12;
  const byType = new Map<string, number>();
  for (const l of priced) {
    if (l.type === "duvet" || l.type === "pillow") continue;
    const life = s.lifespans[l.type] ?? c.figures.lifespanWashes[l.type] ?? 0;
    byType.set(l.type, (byType.get(l.type) ?? 0) + replacementPerYear(s.prices[l.id] as number, l.positions, turnovers, life));
  }
  const replacement = [...byType].map(([type, perYear]) => ({ type, label: TYPE_LABEL[type] ?? type, perYear }));
  const pricedRows = rows.filter((r) => r.costMonth !== null);
  const suppliesMonth = pricedRows.length ? pricedRows.reduce((a, r) => a + (r.costMonth ?? 0), 0) : null;
  return {
    linenTotal,
    replacement,
    replacementTotal: replacement.length ? replacement.reduce((a, r) => a + r.perYear, 0) : null,
    suppliesMonth,
    suppliesPerStay: suppliesMonth !== null && s.stays > 0 ? suppliesMonth / s.stays : null,
    packSpend: rows.some((r) => r.packSpend !== null) ? rows.reduce((a, r) => a + (r.packSpend ?? 0), 0) : null,
    laundryPerTurnover: laundryCostPerTurnover(s, c),
  };
}

/* ------------------------------------------------------------ helpers, validation, text */

/** Stays a month from occupancy: daysPerMonth × occupancy ÷ average nights. */
export const staysFromOccupancy = (occupancyPercent: number, nights: number, c: Content) => (nights > 0 ? (c.figures.daysPerMonth * occupancyPercent) / 100 / nights : 0);

export type Errors = Record<string, string>;
export function validate(s: Setup): Errors {
  const e: Errors = {};
  const neg = "Values can't be negative.";
  for (const [k, v] of Object.entries({ stays: s.stays, guests: s.guests, maxGuests: s.maxGuests, bathrooms: s.bathrooms, kitchens: s.kitchens, cots: s.cots, buffer: s.buffer })) if (v < 0) e[k] = neg;
  if (s.nights < 1) e.nights = "Average nights must be at least 1.";
  for (const it of s.supplies) {
    if (it.pack < 1) e[`pack.${it.id}`] = "Pack size must be at least 1.";
    if (it.usage < 0) e[`usage.${it.id}`] = neg;
    if (it.onHand !== null && it.onHand < 0) e[`onHand.${it.id}`] = neg;
    if (it.price !== null && it.price < 0) e[`price.${it.id}`] = neg;
  }
  return e;
}

export const cycleWord = (c: Cycle) => (c === "weekly" ? "week" : c === "fortnightly" ? "fortnight" : "month");

export function whatThisMeans(s: Setup, par: ReturnType<typeof parFor>, rows: SupplyRow[]): string {
  const find = (id: string) => rows.find((r) => r.id === id);
  const bits = [find("toilet-roll") && `${Math.round(find("toilet-roll")!.monthly)} toilet rolls`, find("dishwasher-tablets") && `${Math.round(find("dishwasher-tablets")!.monthly)} dishwasher tablets`].filter(Boolean);
  const packs = rows.reduce((a, r) => a + r.packsToOrder, 0);
  const first = `Keep ${par.par} sets per bed.${bits.length ? ` You'll need about ${bits.join(" and ")} a month.` : ""} This ${cycleWord(s.cycle)}, order ${packs} ${packs === 1 ? "pack" : "packs"} in total.`;
  return par.low ? `${first} Your par is lower than we'd suggest for your laundry turnaround. Watch busy weeks.` : first;
}

/* ------------------------------------------------------------ calendar reminders */

const addDaysIso = (iso: string, n: number) => {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
};
const addMonthsIso = (iso: string, n: number) => {
  const [y, m, d] = iso.split("-").map(Number);
  const last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + n, Math.min(d, last))).toISOString().slice(0, 10);
};

/** Restock days for the next 3 months: every week, fortnight or month from `start` (inclusive), before start + 3 months. */
export function restockDates(start: string, cycle: Cycle): string[] {
  const end = addMonthsIso(start, 3);
  const out: string[] = [];
  for (let k = 0; ; k++) {
    const d = cycle === "monthly" ? addMonthsIso(start, k) : addDaysIso(start, k * (cycle === "weekly" ? 7 : 14));
    if (d >= end) break;
    out.push(d);
  }
  return out;
}

/** A calendar file with an all-day "Restock – [property]" event on each restock day, with the list in the description. */
export function restockIcs(s: Setup, rows: SupplyRow[], start: string, now: Date): string {
  const property = s.propertyName.trim() || "my property";
  const list = rows.filter((r) => r.packsToOrder > 0).map((r) => `${r.name}: ${r.packsToOrder} ${r.packsToOrder === 1 ? "pack" : "packs"} (keep at least ${r.keepAtLeast} ${r.itemLabel})`);
  const description = [`Restock list for ${property} (check what's on hand first):`, ...list].join("\n");
  const slug = property.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return buildIcs(
    restockDates(start, s.cycle).map((date) => ({ uid: `restock-${slug}-${date}@vaforbnb.co.uk`, date, title: `Restock – ${property}`, description })),
    { prodId: "-//VA for BnB//Linen and supplies calculator//EN", calendarName: `Restock – ${property}`, now },
  );
}

/* ------------------------------------------------------------ shared device format */

export type ImportSource = { kind: string; source?: string; data: unknown };
const TOOL: Record<string, string> = { "property-rooms": "room details", "listing-text": "Description builder", "profit-inputs": "Profit calculator", "booking-performance": "Booking performance calculator" };
const BED: Record<string, [string, number]> = {
  "super-king": ["super-king", 1], superKing: ["super-king", 1], king: ["king", 1], double: ["double", 1], "small-double": ["small-double", 1], smallDouble: ["small-double", 1], single: ["single", 1], twin: ["single", 2], twinSingles: ["single", 2], bunk: ["single", 2], bunks: ["single", 2], "sofa-bed": ["sofa", 1], sofaBed: ["sofa", 1],
};

/** Fill an untouched setup from other tools; never overwrites what the host changed from the defaults. */
export function importSetup(cur: Setup, sources: ImportSource[], c: Content): { setup: Setup; imported: { kind: string; tool: string; fields: string[] }[] } {
  const base = defaultSetup(c);
  let s = cur;
  const imported: { kind: string; tool: string; fields: string[] }[] = [];
  const untouched = (k: keyof Setup) => JSON.stringify(s[k]) === JSON.stringify(base[k]);
  for (const src of sources) {
    const d = (src.data ?? {}) as Record<string, unknown>;
    const facts = (d.facts ?? {}) as Record<string, unknown>;
    const fields: string[] = [];
    const put = <K extends keyof Setup>(k: K, v: Setup[K], label: string) => {
      if (!untouched(k)) return;
      s = { ...s, [k]: v };
      fields.push(label);
    };
    if (typeof d.propertyName === "string" && d.propertyName.trim()) put("propertyName", d.propertyName.trim(), "property name");
    const bedList = (Array.isArray(d.beds) ? d.beds : Array.isArray(facts.beds) ? facts.beds : null) as unknown[] | null;
    if (bedList?.length && untouched("beds") && untouched("sofaBeds")) {
      const beds = { ...base.beds };
      let sofa = 0;
      for (const b of bedList) {
        const m = BED[String(b)];
        if (!m) continue;
        if (m[0] === "sofa") sofa += 1;
        else beds[m[0]] = (beds[m[0]] ?? 0) + m[1];
      }
      if (Object.values(beds).some((n) => n > 0) || sofa) {
        s = { ...s, beds, sofaBeds: sofa };
        fields.push("beds");
      }
    }
    const baths = typeof d.bathrooms === "number" ? d.bathrooms : typeof facts.bathrooms === "number" ? facts.bathrooms : null;
    if (baths !== null && baths >= 0) put("bathrooms", Math.round(baths), "bathrooms");
    const appl = [...(Array.isArray(d.appliances) ? d.appliances : []), ...(Array.isArray(facts.kitchenItems) ? facts.kitchenItems : []), ...(Array.isArray(facts.laundry) ? facts.laundry : [])].map(String);
    if (src.kind === "property-rooms" || appl.length) {
      const dw = appl.includes("dishwasher");
      const wm = appl.some((a) => a === "washer" || a === "washing machine");
      if (untouched("dishwasher") && !dw) put("dishwasher", false, "dishwasher");
      if (untouched("washer") && !wm) put("washer", false, "washing machine");
      if (fields.includes("dishwasher") || fields.includes("washing machine")) s = { ...s, supplies: applyAppliances(s.supplies, s) };
    }
    const extras = (Array.isArray(d.extras) ? d.extras : []).map(String);
    if (extras.some((e) => /pool|hot.?tub|hotTub|beach/i.test(e))) put("poolOrBeach", true, "pool or hot tub");
    // Bookings: occupancy and average stay give stays a month.
    const occ = typeof d.occupancyPercent === "number" ? d.occupancyPercent : null;
    const avg = typeof d.averageStay === "number" && d.averageStay >= 1 ? d.averageStay : null;
    if (avg !== null) put("nights", Math.round(avg * 100) / 100, "average nights");
    if (occ !== null && occ > 0) put("stays", Math.round(staysFromOccupancy(occ, s.nights, c) * 100) / 100, "stays a month");
    if (fields.length) imported.push({ kind: src.kind, tool: TOOL[src.kind] ?? src.kind, fields });
  }
  return { setup: s, imported };
}

/** "Send to cleaning checklist": the cupboard levels (consumables to keep at least). */
export const cupboardHandoff = (rows: SupplyRow[]) => ({ items: rows.map((r) => ({ name: r.name, par: r.keepAtLeast })) });
/** "Send to cleaning fee calculator": laundry per turnover and consumables per stay. */
export const feeHandoff = (cost: Costs) => ({ laundryPerStay: cost.laundryPerTurnover === null ? undefined : Math.round(cost.laundryPerTurnover * 100) / 100, consumablesPerStay: cost.suppliesPerStay === null ? undefined : Math.round(cost.suppliesPerStay * 100) / 100 });

/* ------------------------------------------------------------ CSV and text */

export function shoppingRows(lines: LinenLine[], s: Setup): string[][] {
  return lines.map((l) => [l.group, l.label, String(l.qty), String(Math.max(0, s.own[l.id] ?? 0)), String(toBuy(l, s.own)), s.prices[l.id] != null ? (s.prices[l.id] as number).toFixed(2) : "", s.prices[l.id] != null ? (toBuy(l, s.own) * (s.prices[l.id] as number)).toFixed(2) : ""]);
}
export function restockRows(rows: SupplyRow[]): string[][] {
  return rows.map((r) => [r.name, (Math.round(r.monthly * 100) / 100).toString(), (Math.round(r.cycleNeed * 100) / 100).toString(), String(r.keepAtLeast), r.onHand === null ? "" : String(r.onHand), String(r.toOrder), String(r.packsToOrder), r.packSpend === null ? "" : r.packSpend.toFixed(2), r.low ? "Low" : ""]);
}
export const SHOPPING_HEAD = ["Group", "Item", "Needed", "Already own", "To buy", "Price (£)", "Total (£)"];
export const RESTOCK_HEAD = ["Item", "Monthly need", "Need this cycle", "Keep at least", "On hand", "To order", "Packs to order", "Pack spend (£)", "Status"];

export function listText(s: Setup, par: ReturnType<typeof parFor>, lines: LinenLine[], rows: SupplyRow[]): string {
  const out = [`${s.propertyName.trim() || "Linen and supplies"}`, `Par: ${par.par} sets per bed. ${par.recommended.reason}`, "", "SHOPPING LIST"];
  for (const l of lines) out.push(`[ ] ${l.label}: ${toBuy(l, s.own)}${s.own[l.id] ? ` (need ${l.qty}, own ${s.own[l.id]})` : ""}`);
  out.push("", `RESTOCK THIS ${cycleWord(s.cycle).toUpperCase()}`);
  for (const r of rows) out.push(`[ ] ${r.name}: ${r.packsToOrder} ${r.packsToOrder === 1 ? "pack" : "packs"} (keep at least ${r.keepAtLeast} ${r.itemLabel})${r.low ? " – Low" : ""}`);
  out.push("", "Usage figures are our starting assumptions. Adjust them to what you actually use.");
  return out.join("\n");
}

/* ------------------------------------------------------------ properties and scenarios */

export type PropertyRec = { id: string; name: string; setup: Setup };
export type Scenario = { id: string; name: string; setup: Setup };
export const newId = () => Math.random().toString(36).slice(2, 10);
export const MAX_SCENARIOS = 5;
export const addScenario = (list: Scenario[], name: string, setup: Setup): Scenario[] => [...list.filter((x) => x.name !== name), { id: newId(), name: name.trim() || `Scenario ${list.length + 1}`, setup: JSON.parse(JSON.stringify(setup)) }].slice(-MAX_SCENARIOS);

/** Totals across properties: the shopping list summed by line. */
export function portfolioLinen(props: PropertyRec[], c: Content) {
  const sum = new Map<string, { label: string; qty: number }>();
  for (const p of props) for (const l of linenList(p.setup, parFor(p.setup, c).par, c)) sum.set(l.id, { label: l.label, qty: (sum.get(l.id)?.qty ?? 0) + l.qty });
  return [...sum.values()];
}
