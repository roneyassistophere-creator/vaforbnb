import { money } from "@/lib/tools/format";
import { byStayLength, calculate, stayMix, type Inputs, type Result, type StayRow } from "./calc";
import type { Content } from "./content";

const fill = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? `{${k}}`);
export const OPTION_LABEL = { A: "Separate fee", B: "Fold into rate", C: "Hybrid", D: "Short-stay fee" } as const;

export function whatThisMeans(inp: Inputs, r: Result, c: Content): string {
  const w = c.wording.whatThisMeans;
  const parts = [fill(w.main, { cost: money(r.cost.total), required: money(r.a.required), rounded: money(r.a.suggested), perNight: money(r.a.perNight) })];
  if (inp.mixOn && stayMix(inp, r, c).shortHeavy) parts.push(w.shortStays);
  parts.push(w.allIn);
  return parts.join(" ");
}

/** "A separate fee makes a 1-night stay cost guests £165.09. Folding it in makes it £121.70, but you keep £36.67 less on that stay. At 7 nights, folding in charges guests £86.78 more." */
export function compareSummary(rows: StayRow[]): string {
  const one = rows.find((x) => x.nights === 1);
  const seven = rows.find((x) => x.nights === 7);
  if (!one?.options.A || !one.options.B || !seven?.options.A || !seven.options.B) return "";
  const keepGap = one.options.A.keep - one.options.B.keep;
  const sevenGap = seven.options.B.total - seven.options.A.total;
  return `A separate fee makes a 1-night stay cost guests ${money(one.options.A.total)}. Folding it in makes it ${money(one.options.B.total)}, but you keep ${money(Math.abs(keepGap))} ${keepGap >= 0 ? "less" : "more"} on that stay. At 7 nights, folding in charges guests ${money(Math.abs(sevenGap))} ${sevenGap >= 0 ? "more" : "less"}.`;
}

export function summaryText(inp: Inputs, c: Content): string {
  const r = calculate(inp, c);
  const rows = byStayLength(inp, r);
  const lines = [
    "Cleaning fee (VA for BnB): covers your cost at your figures",
    "",
    `Cost per turnover: ${money(r.cost.total)}`,
    ...r.cost.lines.filter((l) => l.value > 0).map((l) => `- ${l.label}: ${money(l.value)}`),
    `You keep ${r.kr.k.toFixed(3)} of every £1 of cleaning fee after fees${inp.vat ? " and VAT" : ""}.`,
    `Charge ${money(r.a.suggested)} (exact: ${money(r.a.required)}): adds ${money(r.a.perNight)} a night at ${inp.avgStay} nights.`,
    `Or raise your rate by ${money(r.b.uplift)} a night.`,
  ];
  if (r.current && r.current.short > 0.004) lines.push(`A ${money(inp.currentFee, 0)} fee would only leave you ${money(r.current.kept)}, which is ${money(r.current.short)} short each turnover.`);
  const s = compareSummary(rows);
  if (s) lines.push("", s);
  lines.push("", c.wording.whatThisMeans.allIn);
  return lines.join("\n");
}

/* ---- Saved scenarios (device only) ------------------------------------------------- */

export type Scenario = { id: string; name: string; inputs: Inputs; savedAt: string };

export function addScenario(list: Scenario[], name: string, inputs: Inputs, max: number, now = new Date()): { list: Scenario[]; full: boolean } {
  if (list.length >= max) return { list, full: true };
  return { list: [...list, { id: `s${now.getTime().toString(36)}${list.length}`, name: name.trim().slice(0, 40) || `Scenario ${list.length + 1}`, inputs: structuredClone(inputs), savedAt: now.toISOString() }], full: false };
}
export const renameScenario = (list: Scenario[], id: string, name: string) => list.map((s) => (s.id === id ? { ...s, name: name.trim().slice(0, 40) || s.name } : s));
export const removeScenario = (list: Scenario[], id: string) => list.filter((s) => s.id !== id);
export function cleanScenarios(raw: unknown, max: number): Scenario[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((s): s is Scenario => !!s && typeof s === "object" && typeof (s as Scenario).id === "string" && typeof (s as Scenario).inputs?.avgStay === "number").slice(0, max);
}

export function compareScenarios(list: Scenario[], c: Content) {
  const rs = list.map((s) => ({ s, r: calculate(s.inputs, c) }));
  const row = (label: string, f: (x: (typeof rs)[number]) => string) => {
    const values = rs.map(f);
    return { label, values, differs: new Set(values).size > 1 };
  };
  return [
    row("Cost per turnover", ({ r }) => money(r.cost.total)),
    row("Suggested fee", ({ r }) => money(r.a.suggested)),
    row("Exact fee", ({ r }) => money(r.a.required)),
    row("Per night at average stay", ({ r }) => money(r.a.perNight)),
    row("Rate uplift instead", ({ r }) => money(r.b.uplift)),
    row("Average stay", ({ s }) => `${s.inputs.avgStay} nights`),
  ];
}
