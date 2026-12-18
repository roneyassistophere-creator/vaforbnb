/**
 * Set-up and furnishing budget files: the workbook (Start here, Settings,
 * Budget, Summary) and the 1-page PDF quick start. Quantities come from
 * Settings; planned cost = qty × unit cost; the Summary adds it all up.
 */
import type { Doc, Measure } from "@/lib/tools/print-layout";
import { sheetQuickStart } from "../print/sheetQuickStart";
import { makeWorkbook, S, type Cell } from "../print/workbook";
import { green, greenTint } from "./financeSheetFiles";
import * as sb from "./setupBudget";

/** Budget rows run from 2 to LAST (the starting list, then empty rows for the host's own items). */
export const FIRST = 2;
export const LAST = 200;
const R = (col: string) => `Budget!$${col}$${FIRST}:$${col}$${LAST}`;

export const plannedFormula = (r: number) => `IF(G${r}="","",F${r}*G${r})`;
export const qtyFormula = (q: sb.BudgetItem["qty"]) => (typeof q === "number" ? q : { f: sb.qty[q] });

/** Summary formulas (cells on the Summary sheet). */
export const summary = {
  areaPlanned: (row: number) => `SUMIF(${R("A")},A${row},${R("H")})`,
  areaActual: (row: number) => `SUMIF(${R("A")},A${row},${R("J")})`,
  areaItems: (row: number) => `COUNTIF(${R("A")},A${row})`,
  planned: `SUM(${R("H")})`,
  must: `SUMIF(${R("C")},"Must have",${R("H")})`,
  nice: `SUMIF(${R("C")},"Nice to have",${R("H")})`,
  legal: `SUMIF(${R("D")},"Y",${R("H")})`,
  actual: `SUM(${R("J")})`,
  status: (s: string) => `COUNTIF(${R("I")},"${s}")`,
};

export function budgetWorkbook(): Uint8Array {
  const settingRows: Cell[][] = [
    ["Setting", "Your value", "Note"],
    ...sb.settings.map((st): Cell[] => [st.label, st.value === "" ? "" : { v: st.value, s: st.kind === "percent" ? S.percent : undefined }, st.note]),
  ];
  const itemRows: Cell[][] = sb.items.map((x, i): Cell[] => {
    const r = i + FIRST;
    const q = qtyFormula(x.qty);
    return [x.area, x.item, x.priority, x.card ? "Y" : "", x.card ? `#${x.card}` : "", q, "", { f: plannedFormula(r), s: S.money }, "To buy", "", typeof x.qty === "string" ? sb.qtyNote[x.qty] : ""];
  });
  const extra: Cell[][] = Array.from({ length: LAST - FIRST + 1 - sb.items.length }, (_, k): Cell[] => ["", "", "", "", "", "", "", { f: plannedFormula(sb.items.length + FIRST + k), s: S.money }]);
  const budgetRows: Cell[][] = [["Area", "Item", "Priority", "Legal or safety (Y)", "Rules Hub card", "Qty", "Unit cost £", "Planned £", "Status", "Actual £", "Notes (how Qty is worked out, supplier, link)"], ...itemRows, ...extra];

  const areaRows: Cell[][] = sb.areas.map((a, i): Cell[] => [a, { f: summary.areaPlanned(i + 2), s: S.money }, { f: summary.areaActual(i + 2), s: S.money }, { f: summary.areaItems(i + 2) }]);
  const t = sb.areas.length + 3; // first totals row
  const sumRows: Cell[][] = [
    ["Area", "Planned £", "Actual £", "Items"],
    ...areaRows,
    [],
    [{ v: "Totals", s: S.bold }],
    ["Planned total", { f: summary.planned, s: S.moneyBold }],
    ["   of which must-haves", { f: summary.must, s: S.money }],
    ["   of which nice-to-haves", { f: summary.nice, s: S.money }],
    ["   of which legal and safety", { f: summary.legal, s: S.money }],
    ["Contingency", { f: `B${t + 1}*${sb.settingCell("contingency")}`, s: S.money }],
    ["Planned total with contingency", { f: `B${t + 1}+B${t + 5}`, s: S.moneyBold }],
    ["Your budget", { f: `IF(${sb.settingCell("budget")}="","",${sb.settingCell("budget")})`, s: S.money }],
    ["Left in budget", { f: `IF(${sb.settingCell("budget")}="","",${sb.settingCell("budget")}-B${t + 6})`, s: S.moneyBold }],
    ["Actual spent so far", { f: summary.actual, s: S.money }],
    [],
    [{ v: "Shopping", s: S.bold }],
    ...sb.statuses.map((st): Cell[] => [st, { f: summary.status(st) }]),
  ];
  const howRows: Cell[][] = [
    [{ v: `${sb.title}: how to use it`, s: S.bold }],
    ...sb.howTo.map((x, i): Cell[] => [{ v: `${i + 1}. ${x}`, s: S.wrap }]),
    [""],
    [{ v: "How the numbers work", s: S.bold }],
    ...sb.numbers.map(([m, how]): Cell[] => [{ v: `${m}: ${how}.`, s: S.wrap }]),
    [""],
    [{ v: "Legal and safety items have a Rules Hub card code, for example #gas-safety. Find it at " + `${sb.site}/uk-short-let-rules.`, s: S.wrap }],
    [{ v: sb.disclaimer, s: S.wrap }],
  ];
  return makeWorkbook([
    { name: "Start here", rows: howRows, widths: [110] },
    { name: "Settings", rows: settingRows, widths: [44, 14, 100], header: true, colStyles: { 1: S.plain } },
    {
      name: "Budget",
      rows: budgetRows,
      widths: [22, 52, 14, 19, 24, 7, 12, 13, 14, 12, 40],
      header: true,
      colStyles: { 6: S.money, 7: S.money, 9: S.money },
      lists: [
        { col: 0, values: [...sb.areas], rows: LAST },
        { col: 2, values: ["Must have", "Nice to have"], rows: LAST },
        { col: 3, values: ["Y"], rows: LAST },
        { col: 8, values: sb.statuses, rows: LAST },
      ],
    },
    { name: "Summary", rows: sumRows, widths: [34, 16, 16, 10], header: true, negativeTint: [{ col: 1, rows: sumRows.length }] },
  ]);
}

export function quickStartLayout(measure: Measure, updated: string): Doc {
  return sheetQuickStart(measure, {
    title: sb.title,
    subtitle: "Plan what to buy for a new short let, and keep to your budget",
    job: "Know my numbers",
    accent: green,
    tint: greenTint,
    version: sb.version,
    updated,
    site: sb.site,
    tabs: sb.tabs,
    steps: sb.steps,
    colourKey: [],
    panel: { title: "Make it yours", text: "See how the budget works, with screenshots of every tab:", path: `/free-resources/${sb.slug}` },
    disclaimer: sb.disclaimer,
  });
}
