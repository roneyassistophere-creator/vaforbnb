import { money } from "@/lib/tools/format";
import { calcTime, formatHm, type Inputs, type Result } from "./calc";
import type { Content, Tip } from "./content";

const fill = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? `{${k}}`);
const h1 = (minutes: number) => (Math.round((minutes / 60) * 10) / 10).toString();

/** Three tips matched to the biggest drains (by category, or by task for during-stay messages). */
export function tipsFor(r: Result, c: Content, max = 3): Tip[] {
  const out: Tip[] = [];
  const topTasks = [...r.lines].sort((a, b) => b.monthly - a.monthly).slice(0, 4).map((l) => l.id);
  for (const cat of r.categories) {
    for (const t of c.tips) if (t.when.includes(cat.category) && !out.includes(t)) out.push(t);
    if (out.length >= max) break;
  }
  if (topTasks.includes("duringStay")) {
    const t = c.tips.find((x) => x.when.includes("duringStay"));
    if (t && !out.includes(t)) out.splice(1, 0, t);
  }
  return out.slice(0, max);
}

export function whatThisMeans(inp: Inputs, r: Result, c: Content): string {
  const w = c.wording.whatThisMeans;
  if (r.totalMinutes <= 0) return "Enter your bookings and task times to see where your hours go.";
  const top = r.categories[0];
  const parts = [fill(w.main, { hours: h1(r.totalMinutes), days: r.workingDays.toFixed(1), category: top.category.toLowerCase(), drain: h1(top.minutes) })];
  if (r.effectiveHourly !== null) parts.push(fill(w.profit, { rate: money(r.effectiveHourly) }));
  if (r.delegable >= 0.5 * r.totalMinutes) parts.push(fill(w.handover, { delegable: h1(r.delegable) }));
  void inp;
  return parts.join(" ");
}

export function summaryText(inp: Inputs, c: Content): string {
  const r = calcTime(inp, c);
  const lines = [
    "Hosting time (VA for BnB): from your figures and our starting assumptions",
    "",
    `${formatHm(r.totalMinutes)} a month · ${Math.round(r.hoursYear)} hours a year · ${r.workingDays.toFixed(1)} working days`,
    r.perBooking !== null ? `${formatHm(r.perBooking)} per booking` : "No bookings entered",
    ...r.categories.map((x) => `- ${x.category}: ${h1(x.minutes)} h a month (${(x.share * 100).toFixed(1)}%)`),
  ];
  if (r.effectiveHourly !== null) lines.push(`Your hosting pays you ${money(r.effectiveHourly)} an hour.`);
  if (r.value) lines.push(`At ${money(inp.hourValue)} an hour, your time is worth ${money(r.value.month)} a month.`);
  lines.push(`About ${h1(r.delegable)} hours a month could be handed over · ${h1(r.keep)} hours stay with you.`, "", "Default minutes are our starting assumptions, not statistics.");
  return lines.join("\n");
}

/* ---- Saved scenarios (device only) --------------------------------------------------- */

export type Scenario = { id: string; name: string; inputs: Inputs; savedAt: string };

export function addScenario(list: Scenario[], name: string, inputs: Inputs, max: number, now = new Date()): { list: Scenario[]; full: boolean } {
  if (list.length >= max) return { list, full: true };
  return { list: [...list, { id: `s${now.getTime().toString(36)}${list.length}`, name: name.trim().slice(0, 40) || `Scenario ${list.length + 1}`, inputs: structuredClone(inputs), savedAt: now.toISOString() }], full: false };
}
export const renameScenario = (list: Scenario[], id: string, name: string) => list.map((s) => (s.id === id ? { ...s, name: name.trim().slice(0, 40) || s.name } : s));
export const removeScenario = (list: Scenario[], id: string) => list.filter((s) => s.id !== id);
export function cleanScenarios(raw: unknown, max: number): Scenario[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((s): s is Scenario => !!s && typeof s === "object" && typeof (s as Scenario).id === "string" && typeof (s as Scenario).inputs?.bookings === "number").slice(0, max);
}

export function compareScenarios(list: Scenario[], c: Content) {
  const rs = list.map((s) => ({ s, r: calcTime(s.inputs, c) }));
  const row = (label: string, f: (x: (typeof rs)[number]) => string) => {
    const values = rs.map(f);
    return { label, values, differs: new Set(values).size > 1 };
  };
  return [
    row("Hours a month", ({ r }) => formatHm(r.totalMinutes)),
    row("Hours a year", ({ r }) => String(Math.round(r.hoursYear))),
    row("Working days a year", ({ r }) => r.workingDays.toFixed(1)),
    row("Per booking", ({ r }) => (r.perBooking === null ? "–" : formatHm(r.perBooking))),
    row("Biggest drain", ({ r }) => r.categories[0]?.category ?? "–"),
    row("Could be handed over", ({ r }) => `${h1(r.delegable)} h`),
  ];
}
