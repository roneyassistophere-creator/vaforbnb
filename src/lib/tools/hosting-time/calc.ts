import type { Unit } from "@/data/hostingTime";
import type { Content, TaskDef } from "./content";

/**
 * The hosting time model: plain functions, full precision. All minutes come
 * from the host (or our labelled starting assumptions).
 */

export type TaskValue = { used: boolean; a: number; b: number };
export type CustomTask = { id: string; name: string; minutes: number; unit: Unit };
export type Property = { id: string; name: string; bookings: number; turnovers: number | null };
export type QuickValues = { messaging: number; turnover: number; reviews: number; pricing: number; issues: number; issueMinutes: number; adminHours: number };

export type Inputs = {
  mode: "quick" | "detailed";
  bookingsKind: "number" | "occupancy";
  bookings: number;
  occupancy: number;
  avgStay: number;
  /** null = the same as bookings. */
  turnovers: number | null;
  enquiries: number;
  quick: QuickValues;
  tasks: Record<string, TaskValue>;
  custom: CustomTask[];
  listingShared: boolean;
  portfolioOn: boolean;
  shared: boolean;
  properties: Property[];
  hourValue: number;
  profit: number;
};

export function quickDefaults(c: Content): QuickValues {
  const q = c.quick;
  return { messaging: q.messaging.a, turnover: q.turnover.a, reviews: q.reviews.a, pricing: q.pricing.a, issues: q.maintenance.issues, issueMinutes: q.maintenance.minutes, adminHours: q.admin.hours };
}

export function taskDefaults(c: Content): Record<string, TaskValue> {
  return Object.fromEntries(c.tasks.map((t) => [t.id, { used: t.used, a: t.a, b: t.b ?? 0 }]));
}

export function defaultInputs(c: Content): Inputs {
  return {
    mode: "quick",
    bookingsKind: "number",
    bookings: 0,
    occupancy: 60,
    avgStay: 3,
    turnovers: null,
    enquiries: 0,
    quick: quickDefaults(c),
    tasks: taskDefaults(c),
    custom: [],
    listingShared: false,
    portfolioOn: false,
    shared: true,
    properties: [],
    hourValue: 0,
    profit: 0,
  };
}

export const exampleInputs = (c: Content): Inputs => ({ ...defaultInputs(c), bookings: c.example.bookings });

/** Bookings a month (entered, or daysPerMonth × occupancy ÷ average stay). */
export function bookingsOf(inp: Inputs, c: Content): number {
  return inp.bookingsKind === "occupancy" ? (inp.avgStay > 0 ? (c.model.daysPerMonth * (inp.occupancy / 100)) / inp.avgStay : 0) : inp.bookings;
}

/**
 * Quick → Detailed: each slider is shared across its tasks in proportion to
 * their default minutes, so the total stays identical. Tasks without a slider
 * are switched off (Not used), except enquiries.
 */
export function quickToDetailed(q: QuickValues, c: Content, current?: Record<string, TaskValue>): Record<string, TaskValue> {
  const base = taskDefaults(c);
  const out: Record<string, TaskValue> = {};
  for (const t of c.tasks) out[t.id] = { ...(current?.[t.id] ?? base[t.id]), used: t.id === "enquiry" };
  const def = (id: string) => c.tasks.find((t) => t.id === id)!;
  const spread = (ids: string[], total: number) => {
    const sum = ids.reduce((s, id) => s + def(id).a, 0);
    for (const id of ids) out[id] = { ...out[id], used: true, a: sum > 0 ? (def(id).a / sum) * total : total / ids.length };
  };
  spread(c.quick.messaging.tasks, q.messaging);
  spread(c.quick.turnover.tasks, q.turnover);
  spread(c.quick.reviews.tasks, q.reviews);
  spread(c.quick.pricing.tasks, q.pricing);
  out.maintenance = { ...out.maintenance, used: true, a: q.issues, b: q.issueMinutes };
  spread(c.quick.admin.tasks, q.adminHours);
  return out;
}

/* ---- Validation ----------------------------------------------------------------------- */

export type Errors = Partial<Record<string, string>>;
const finite = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);

export function validate(inp: Inputs): Errors {
  const e: Errors = {};
  if (inp.bookingsKind === "number" && (!finite(inp.bookings) || inp.bookings < 0)) e.bookings = "Bookings can’t be negative.";
  if (inp.bookingsKind === "occupancy") {
    if (!finite(inp.occupancy) || inp.occupancy < 0 || inp.occupancy > 100) e.occupancy = "Enter an occupancy between 0% and 100%.";
    if (!finite(inp.avgStay) || inp.avgStay < 1) e.avgStay = "Enter an average stay of at least 1 night.";
  }
  if (inp.turnovers !== null && (!finite(inp.turnovers) || inp.turnovers < 0)) e.turnovers = "Turnovers can’t be negative.";
  if (!finite(inp.enquiries) || inp.enquiries < 0) e.enquiries = "Enquiries can’t be negative.";
  for (const [k, v] of Object.entries(inp.quick)) if (!finite(v) || v < 0) e[`quick.${k}`] = "Minutes can’t be negative.";
  for (const [k, v] of Object.entries(inp.tasks)) if (v.used && (!finite(v.a) || v.a < 0 || !finite(v.b) || v.b < 0)) e[`task.${k}`] = "Minutes can’t be negative.";
  for (const t of inp.custom) if (!finite(t.minutes) || t.minutes < 0) e[`custom.${t.id}`] = "Minutes can’t be negative.";
  for (const p of inp.properties) if (!finite(p.bookings) || p.bookings < 0 || (p.turnovers !== null && (!finite(p.turnovers) || p.turnovers < 0))) e[`property.${p.id}`] = "Bookings can’t be negative.";
  if (!finite(inp.hourValue) || inp.hourValue < 0) e.hourValue = "Enter £0 or more.";
  if (!finite(inp.profit)) e.profit = "Enter your monthly profit.";
  return e;
}

/* ---- The model -------------------------------------------------------------------------- */

export type Line = { id: string; label: string; category: string; perUnit: string; unit: Unit | "custom"; monthly: number; share: number; shared: boolean };

export const UNIT_LABEL: Record<Unit, string> = { booking: "per booking", turnover: "per turnover", enquiry: "per enquiry", week: "per week", month: "per month", year: "per year" };
/** "17 h 20 m" */
export function formatHm(minutes: number): string {
  const total = Math.round(minutes);
  const h = Math.floor(total / 60);
  const m = total - h * 60;
  return h ? `${h} h${m ? ` ${m} m` : ""}` : `${m} m`;
}

/** Monthly minutes for each task line, for one property with the given bookings and turnovers. */
function lines(inp: Inputs, c: Content, bookings: number, turnovers: number): Line[] {
  const wpm = c.model.weeksPerMonth;
  const count = (unit: Unit) => (unit === "booking" ? bookings : unit === "turnover" ? turnovers : unit === "enquiry" ? inp.enquiries : unit === "week" ? wpm : unit === "month" ? 1 : 1 / 12);
  const out: Line[] = [];
  const def = (id: string) => c.tasks.find((t) => t.id === id) as TaskDef;
  if (inp.mode === "quick") {
    const q = inp.quick;
    const add = (id: string, label: string, category: string, perUnitMin: number, unit: Unit, share: number, shared = false, perUnitText?: string) =>
      out.push({ id, label, category, perUnit: perUnitText ?? `${+perUnitMin.toFixed(2)} min`, unit, monthly: perUnitMin * count(unit), share, shared });
    add("q-enquiry", def("enquiry").label, "Guest messages", def("enquiry").a, "enquiry", def("enquiry").share);
    add("q-messaging", c.quick.messaging.label, "Guest messages", q.messaging, "booking", 1);
    add("q-turnover", c.quick.turnover.label, "Turnovers", q.turnover, "turnover", 1);
    add("q-reviews", c.quick.reviews.label, "Reviews", q.reviews, "booking", def("reviews").share);
    add("q-pricing", c.quick.pricing.label, "Pricing", q.pricing, "week", def("pricing").share);
    add("q-maintenance", c.quick.maintenance.label, "Maintenance", q.issues * q.issueMinutes, "month", def("maintenance").share, false, `${q.issues} × ${q.issueMinutes} min`);
    const adminShare = c.quick.admin.tasks.reduce((s, id) => s + def(id).share * def(id).a, 0) / c.quick.admin.tasks.reduce((s, id) => s + def(id).a, 0);
    add("q-admin", c.quick.admin.label, "Admin", q.adminHours * 60, "month", adminShare, true, `${q.adminHours} h`);
    return out.filter((l) => l.monthly > 0 || l.id !== "q-enquiry");
  }
  for (const t of c.tasks) {
    const v = inp.tasks[t.id];
    if (!v?.used) continue;
    const per = t.kind === "minutes" ? v.a : t.kind === "hours" ? v.a * 60 : t.kind === "count" ? v.a * v.b : v.a + 2 * v.b;
    const text = t.kind === "minutes" ? `${+v.a.toFixed(2)} min` : t.kind === "hours" ? `${+v.a.toFixed(2)} h` : t.kind === "count" ? `${v.a} × ${v.b} min` : `${v.a} min + 2 × ${v.b} min travel`;
    out.push({ id: t.id, label: t.label, category: t.category, perUnit: text, unit: t.unit, monthly: per * count(t.unit), share: t.share, shared: !!t.shared || (t.id === "listing" && inp.listingShared) });
  }
  for (const t of inp.custom) out.push({ id: t.id, label: t.name || "Custom task", category: "Custom", perUnit: `${t.minutes} min`, unit: t.unit, monthly: t.minutes * count(t.unit), share: 0, shared: false });
  return out;
}

export type Result = {
  lines: Line[];
  totalMinutes: number;
  hoursMonth: number;
  hoursYear: number;
  workingDays: number;
  bookings: number;
  turnovers: number;
  perBooking: number | null;
  perNight: number | null;
  categories: { category: string; minutes: number; share: number }[];
  outOfHours: { messages: number; minutes: number } | null;
  value: { month: number; year: number } | null;
  effectiveHourly: number | null;
  delegable: number;
  keep: number;
  portfolio: { id: string; name: string; minutes: number }[] | null;
  perTurnover: number;
};

/** Portfolio: per-property minutes, with shared tasks counted once when the toggle is on. */
export function portfolio(inp: Inputs, c: Content) {
  const props = inp.properties.length ? inp.properties : [{ id: "only", name: "This property", bookings: bookingsOf(inp, c), turnovers: inp.turnovers }];
  const per = props.map((p) => ({ p, lines: lines(inp, c, p.bookings, p.turnovers ?? p.bookings) }));
  const sharedLines = per[0].lines.filter((l) => l.shared);
  const sharedMinutes = sharedLines.reduce((s, l) => s + l.monthly, 0);
  const rows = per.map(({ p, lines: ls }) => ({ id: p.id, name: p.name, minutes: ls.reduce((s, l) => s + l.monthly, 0) - (inp.shared ? sharedMinutes : 0) }));
  const total = rows.reduce((s, r) => s + r.minutes, 0) + (inp.shared ? sharedMinutes : 0);
  return { rows, sharedMinutes: inp.shared ? sharedMinutes : 0, total, per };
}

export function calcTime(inp: Inputs, c: Content): Result {
  const multi = inp.portfolioOn && inp.properties.length > 0;
  const bookings = multi ? inp.properties.reduce((s, p) => s + p.bookings, 0) : bookingsOf(inp, c);
  const turnovers = multi ? inp.properties.reduce((s, p) => s + (p.turnovers ?? p.bookings), 0) : (inp.turnovers ?? bookingsOf(inp, c));
  let all: Line[];
  let port: Result["portfolio"] = null;
  if (multi) {
    const pf = portfolio(inp, c);
    // Combine lines across properties (shared lines once if the toggle is on).
    const map = new Map<string, Line>();
    pf.per.forEach(({ lines: ls }, i) => {
      for (const l of ls) {
        if (l.shared && inp.shared && i > 0) continue;
        const cur = map.get(l.id);
        map.set(l.id, cur ? { ...cur, monthly: cur.monthly + l.monthly } : { ...l });
      }
    });
    all = [...map.values()];
    port = pf.rows;
  } else all = lines(inp, c, bookings, turnovers);
  const totalMinutes = all.reduce((s, l) => s + l.monthly, 0);
  const hoursMonth = totalMinutes / 60;
  const byCat = new Map<string, number>();
  for (const l of all) byCat.set(l.category, (byCat.get(l.category) ?? 0) + l.monthly);
  const categories = [...byCat.entries()].filter(([, m]) => m > 0).map(([category, minutes]) => ({ category, minutes, share: totalMinutes > 0 ? minutes / totalMinutes : 0 })).sort((a, b) => b.minutes - a.minutes);
  const ooh = inp.mode === "detailed" && inp.tasks.ooh?.used ? { messages: inp.tasks.ooh.a * (multi ? inp.properties.length : 1), minutes: all.find((l) => l.id === "ooh")?.monthly ?? 0 } : null;
  const delegable = all.reduce((s, l) => s + l.monthly * l.share, 0);
  const perTurnover = turnovers > 0 ? all.filter((l) => l.unit === "turnover").reduce((s, l) => s + l.monthly, 0) / turnovers : 0;
  return {
    lines: all,
    totalMinutes,
    hoursMonth,
    hoursYear: hoursMonth * 12,
    workingDays: (hoursMonth * 12) / c.model.hoursPerWorkingDay,
    bookings,
    turnovers,
    perBooking: bookings > 0 ? totalMinutes / bookings : null,
    perNight: bookings > 0 && inp.avgStay >= 1 ? totalMinutes / (bookings * inp.avgStay) : null,
    categories,
    outOfHours: ooh,
    value: inp.hourValue > 0 ? { month: hoursMonth * inp.hourValue, year: hoursMonth * 12 * inp.hourValue } : null,
    effectiveHourly: inp.profit !== 0 && hoursMonth > 0 ? inp.profit / hoursMonth : null,
    delegable,
    keep: totalMinutes - delegable,
    portfolio: port,
    perTurnover,
  };
}

/* ---- Shared device format ------------------------------------------------------------------- */

/** From the profit calculator (profit-inputs), booking performance (booking-performance, stay-mix). */
export function importInputs(inp: Inputs, sources: { kind: string; data: unknown }[], c: Content): { inputs: Inputs; fields: string[] } {
  const base = defaultInputs(c);
  let next = { ...inp };
  const fields: string[] = [];
  const num = (v: unknown, lo: number, hi: number) => (typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi ? v : null);
  for (const s of sources) {
    const d = (s.data ?? {}) as Record<string, unknown>;
    const occ = num(d.occupancyPercent, 0, 100);
    const stay = num(d.averageStay, 1, 365);
    if (occ !== null && next.occupancy === base.occupancy && next.bookings === base.bookings && !fields.includes("occupancy")) {
      next = { ...next, occupancy: occ, bookingsKind: "occupancy" };
      fields.push("occupancy");
    }
    if (stay !== null && next.avgStay === base.avgStay && !fields.includes("average stay")) {
      next = { ...next, avgStay: Math.round(stay * 100) / 100 };
      fields.push("average stay");
    }
    const profit = typeof d.monthlyProfit === "number" && Number.isFinite(d.monthlyProfit) ? d.monthlyProfit : null;
    if (profit !== null && next.profit === base.profit && !fields.includes("monthly profit")) {
      next = { ...next, profit };
      fields.push("monthly profit");
    }
  }
  return { inputs: next, fields };
}

/** "Compare with long-letting": hosting hours (and categories, and profit if entered). */
export function longLetHandoff(inp: Inputs, r: Result) {
  const r2 = (n: number) => Math.round(n * 100) / 100;
  return { hoursPerMonth: r2(r.hoursMonth), categories: r.categories.map((x) => ({ category: x.category, hours: r2(x.minutes / 60) })), ...(inp.profit ? { monthlyProfit: inp.profit } : {}) };
}
