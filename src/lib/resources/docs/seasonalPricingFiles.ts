/**
 * Seasonal pricing and events planner files: the workbook (Start here,
 * Settings, Seasons, Events, Bank holidays, Calendar, Summary) and the 1-page
 * PDF quick start. Every night's price = base × (1 + season, weekend, bank
 * holiday and event changes, one after another), never below the lowest price.
 */
import type { Doc, Measure, RGB } from "@/lib/tools/print-layout";
import { sheetQuickStart } from "../print/sheetQuickStart";
import { C } from "../print/template";
import { makeWorkbook, S, type Cell } from "../print/workbook";
import * as sp from "./seasonalPricing";

const coralTint: RGB = [253, 236, 236];

/** Row ranges. */
export const EV_LAST = 61; // Events rows 2–61
export const BH_LAST = 200; // Bank holidays rows 2–200
export const CAL_LAST = 367; // Calendar rows 2–367 (366 nights; the last is blank outside leap years)
const BH = "'Bank holidays'";
const ev = (col: string) => `Events!$${col}$2:$${col}$${EV_LAST}`;
const bh = (col: string) => `${BH}!$${col}$2:$${col}$${BH_LAST}`;
const cal = (col: string) => `Calendar!$${col}$2:$${col}$${CAL_LAST}`;
const season = (col: string) => `INDEX(Seasons!$${col}$2:$${col}$13,MONTH(A{r}))`;
const eventValue = (col: string) => `IF(G{r}="",0,N(INDEX(${ev(col)},MATCH(G{r},${ev("A")},0))))`;
const set = sp.settingCell;
/** The Events row of the last event covering the night in A{r} (0 if none). Works without array entry in every Excel version. */
const eventRow = `SUMPRODUCT(MAX((${ev("B")}<=A{r})*(${ev("C")}>=A{r})*(${ev("A")}<>"")*ROW(${ev("A")})))`;

/** Excel's date number for a yyyy-mm-dd date. */
export const serial = (iso: string) => Math.round((Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) - Date.UTC(1899, 11, 30)) / 86400000);

/** Calendar formulas, columns A to L (row r). */
export const calendar: Record<string, string> = {
  date: `IF(YEAR(DATE(${set("year")},1,1)+{n})=${set("year")},DATE(${set("year")},1,1)+{n},"")`,
  day: `IF(A{r}="","",CHOOSE(WEEKDAY(A{r},2),${sp.days.map((d) => `"${d}"`).join(",")}))`,
  month: `IF(A{r}="","",INDEX(Seasons!$A$2:$A$13,MONTH(A{r})))`,
  season: `IF(A{r}="","",IF(${season("B")}="","",${season("B")}))`,
  weekend: `IF(A{r}="","",IF(AND(WEEKDAY(A{r},2)>=5,WEEKDAY(A{r},2)<=6),"Y",""))`,
  holiday: `IF(A{r}="","",IF(SUMPRODUCT((${bh("A")}=A{r}+1)*(${BH}!$C$2:$E$${BH_LAST}="Y")*(${BH}!$C$1:$E$1=${set("nation")}))>0,IFERROR(INDEX(${bh("B")},MATCH(A{r}+1,${bh("A")},0)),""),""))`,
  event: `IF(A{r}="","",IF(${eventRow}=0,"",INDEX(Events!$A:$A,${eventRow})))`,
  change: `IF(A{r}="","",(1+N(${season("C")}))*(1+IF(E{r}="Y",N(${set("weekend")}),0))*(1+IF(F{r}<>"",N(${set("holiday")}),0))*(1+${eventValue("F")})-1)`,
  suggested: `IF(OR(A{r}="",N(${set("base")})=0),"",MAX(N(${set("floor")}),ROUND(${set("base")}*(1+H{r}),0)))`,
  minStay: `IF(A{r}="","",IF(MAX(N(${set("minStay")}),N(${season("D")}),${eventValue("G")})=0,"",MAX(N(${set("minStay")}),N(${season("D")}),${eventValue("G")})))`,
  use: `IF(K{r}<>"",K{r},I{r})`,
};
export const calFormula = (key: keyof typeof calendar, r: number) => calendar[key].replace(/\{r\}/g, String(r)).replace(/\{n\}/g, String(r - 2));
export const calendarHead = ["Night of", "Day", "Month", "Season", "Weekend night", "Bank holiday night", "Event", "Price change", "Suggested price £", "Minimum stay", "Your price £ (optional)", "Price to use £", "Notes"];

/** Summary formulas for the month in A{r}. */
export const summary: Record<string, string> = {
  season: `IF(INDEX(Seasons!$B$2:$B$13,{m})="","",INDEX(Seasons!$B$2:$B$13,{m}))`,
  nights: `COUNTIF(${cal("C")},A{r})`,
  lowest: `IF(COUNTIFS(${cal("C")},A{r},${cal("L")},">0")=0,"",MINIFS(${cal("L")},${cal("C")},A{r},${cal("L")},">0"))`,
  highest: `IF(COUNTIFS(${cal("C")},A{r},${cal("L")},">0")=0,"",MAXIFS(${cal("L")},${cal("C")},A{r}))`,
  weekend: `COUNTIFS(${cal("C")},A{r},${cal("E")},"Y")`,
  holiday: `SUMPRODUCT((${cal("C")}=A{r})*(LEN(${cal("F")})>0))`,
  event: `SUMPRODUCT((${cal("C")}=A{r})*(LEN(${cal("G")})>0))`,
  minStay: `IF(MAXIFS(${cal("J")},${cal("C")},A{r})=0,"",MAXIFS(${cal("J")},${cal("C")},A{r}))`,
};
const sumFormula = (key: string, r: number) => summary[key].replace(/\{r\}/g, String(r)).replace(/\{m\}/g, String(r - 1));
export const summaryHead = ["Month", "Season", "Nights", "Lowest price £", "Highest price £", "Weekend nights", "Bank holiday nights", "Event nights", "Longest minimum stay"];

const styleFor = (kind?: string) => (kind === "money" ? S.money : kind === "percent" ? S.percent : undefined);

export function plannerWorkbook(): Uint8Array {
  const settingRows: Cell[][] = [["Setting", "Your value", "Note"], ...sp.settings.map((st): Cell[] => [st.label, st.value === "" ? (styleFor(st.kind) ? { v: "", s: styleFor(st.kind) } : "") : { v: st.value, s: styleFor(st.kind) }, st.note])];
  const seasonRows: Cell[][] = [["Month", "Season", "Price change", "Minimum stay (nights)", "Notes"], ...sp.months.map((m): Cell[] => [m, "", "", "", ""])];
  const eventRows: Cell[][] = [["Event", "First night", "Last night", "Where", "Type", "Price change", "Minimum stay (nights)", "Where you checked the dates (link)", "Checked on", "Notes"], ...Array.from({ length: EV_LAST - 1 }, (): Cell[] => [""])];
  const holidayRows: Cell[][] = [
    ["Date", "Bank holiday", ...sp.nations.map((n) => n.label), "Source"],
    ...sp.holidays.map((h): Cell[] => [{ v: serial(h.date), s: S.date }, h.name, ...sp.nations.map((n) => (h.nations.includes(n.key) ? "Y" : "")), sp.holidaySource]),
  ];
  const calRows: Cell[][] = [
    calendarHead,
    ...Array.from({ length: CAL_LAST - 1 }, (_, i): Cell[] => {
      const r = i + 2;
      const f = (k: keyof typeof calendar, s?: number): Cell => ({ f: calFormula(k, r), ...(s ? { s } : {}) });
      return [f("date", S.date), f("day"), f("month"), f("season"), f("weekend"), f("holiday"), f("event"), f("change", S.percent), f("suggested", S.money), f("minStay"), "", f("use", S.moneyBold), ""];
    }),
  ];
  const sumRows: Cell[][] = [
    summaryHead,
    ...sp.months.map((m, i): Cell[] => {
      const r = i + 2;
      const f = (k: string, s?: number): Cell => ({ f: sumFormula(k, r), ...(s ? { s } : {}) });
      return [m, f("season"), f("nights"), f("lowest", S.money), f("highest", S.money), f("weekend"), f("holiday"), f("event"), f("minStay")];
    }),
  ];
  const how: Cell[][] = [
    [{ v: `${sp.title}: how to use it`, s: S.bold }],
    ...sp.steps.map((x, i): Cell[] => [{ v: `${i + 1}. ${x}`, s: S.wrap }]),
    [""],
    [{ v: "How each night's price is worked out", s: S.bold }],
    ...sp.numbers.map(([m, how]): Cell[] => [{ v: `${m}: ${how}.`, s: S.wrap }]),
    [""],
    [{ v: "Pricing levers", s: S.bold }],
    ...sp.levers.rows.map(([lever, when, watch]): Cell[] => [{ v: `${lever}. Use it when: ${when.charAt(0).toLowerCase()}${when.slice(1)}. Watch out for: ${watch.charAt(0).toLowerCase()}${watch.slice(1)}.`, s: S.wrap }]),
    [""],
    [{ v: "A tip for each type of event", s: S.bold }],
    ...sp.eventTips.map(([name, tip]): Cell[] => [{ v: `${name}: ${tip}`, s: S.wrap }]),
    [""],
    [{ v: `Find local events, with their official sources, in our free UK event calendar: ${sp.site}${sp.eventToolPath}`, s: S.wrap }],
    [{ v: `Bank holidays for ${sp.holidayYears.join(" and ")} are from GOV.UK (${sp.holidaySource}). For later years, add them on the Bank holidays tab.`, s: S.wrap }],
    [{ v: sp.disclaimer, s: S.wrap }],
  ];
  return makeWorkbook([
    { name: "Start here", rows: how, widths: [120] },
    { name: "Settings", rows: settingRows, widths: [50, 20, 100], header: true, lists: [{ col: 1, values: sp.nations.map((n) => n.label), rows: 2 }] },
    { name: "Seasons", rows: seasonRows, widths: [14, 12, 14, 22, 60], header: true, colStyles: { 2: S.percent }, lists: [{ col: 1, values: sp.seasons, rows: 13 }] },
    { name: "Events", rows: eventRows, widths: [34, 13, 13, 20, 26, 13, 22, 40, 13, 30], header: true, colStyles: { 1: S.date, 2: S.date, 5: S.percent, 8: S.date }, lists: [{ col: 4, values: sp.eventTypes, rows: EV_LAST }] },
    { name: "Bank holidays", rows: holidayRows, widths: [14, 40, 20, 12, 18, 34], header: true, colStyles: { 0: S.date }, lists: sp.nations.map((_, i) => ({ col: i + 2, values: ["Y"], rows: BH_LAST })) },
    { name: "Calendar", rows: calRows, widths: [13, 6, 11, 9, 10, 26, 26, 11, 13, 10, 14, 13, 30], header: true, colStyles: { 10: S.money } },
    { name: "Summary", rows: sumRows, widths: [12, 9, 8, 15, 15, 15, 19, 13, 21], header: true },
  ]);
}

export function quickStartLayout(measure: Measure, updated: string): Doc {
  return sheetQuickStart(measure, {
    title: sp.title,
    subtitle: "A price and minimum stay for every night of the year",
    job: "Get more bookings",
    accent: C.coral,
    tint: coralTint,
    version: sp.version,
    updated,
    site: sp.site,
    tabs: sp.tabs,
    steps: sp.steps,
    colourKey: [],
    panel: { title: "Find events near you", text: "Local events with their official sources, and a reminder before each one:", path: sp.eventToolPath },
    disclaimer: sp.disclaimer,
  });
}
