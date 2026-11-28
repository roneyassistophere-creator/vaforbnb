/** The maintenance checklist's editable versions: Word (same sections, tasks, Who and LAW badges as text, icon markers) and a 4-sheet workbook. */
import { makeDocx, type Block } from "../print/office";
import { makeWorkbook, S, type Cell } from "../print/workbook";
import * as mc from "./maintenanceChecklist";

const ACCENT = "5B3FA0";
const marker: Record<string, string> = { shield: "SAFETY", calendar: "DUE DATE", camera: "PHOTO" };

export const howToSteps = [
  "Download the PDF, or use this editable version and remove any tasks that don’t apply to your property.",
  "Give the turnover checks to your cleaner, so small problems are reported before the next guest arrives.",
  "Put the monthly, quarterly and yearly tasks in your calendar, and mark the date each one is done.",
  "Log every issue on the “Repairs log” sheet, with who fixed it and when. It builds a history of your property and helps you spot repeat problems.",
  "Set reminders for your certificates with our free Certificate reminders tool, and check your legal duties with the UK safety checklist.",
];

const taskCell = (t: mc.MTask) => `☐ ${t.icons.map((i) => `[${marker[i]}] `).join("")}${t.text}`;
const whoCell = (t: mc.MTask) => `${mc.whoLabel(t.who)}${t.law ? " · LAW" : ""}`;

export function maintenanceDocx(): Uint8Array {
  const blocks: Block[] = [
    { k: "p", style: "Title", runs: [{ text: mc.title }] },
    { k: "p", style: "Subtitle", runs: [{ text: mc.subtitle }] },
    { k: "table", widths: [3000, 1200, 2600, 3000], head: mc.fields, rows: [mc.fields.map(() => "")] },
    { k: "p", style: "Heading2", runs: [{ text: "Key" }] },
    { k: "p", runs: [{ text: "Who: ", bold: true }, { text: "HOST", bold: true, color: ACCENT }, { text: " = the host or manager · " }, { text: "CLEANER", bold: true, color: ACCENT }, { text: " = can be done at turnover · " }, { text: "PRO", bold: true, color: ACCENT }, { text: " = qualified tradesperson" }] },
    { k: "p", runs: [{ text: "LAW", bold: true, color: "14212B" }, { text: " = legal duty (see our UK safety checklist for what’s required)" }] },
    { k: "p", runs: [{ text: "Icons: ", bold: true }, { text: "[SAFETY]", bold: true, color: ACCENT }, { text: " = safety item · " }, { text: "[DUE DATE]", bold: true, color: ACCENT }, { text: " = has a due date (record it in the yearly planner) · " }, { text: "[PHOTO]", bold: true, color: ACCENT }, { text: " = photograph the issue" }] },
    { k: "p", style: "Small", runs: [{ text: mc.tip }] },
    ...mc.sections.flatMap((sec): Block[] => [
      { k: "p", style: "Heading1", runs: [{ text: sec.title }] },
      { k: "table", widths: [5400, 1900, 1200, 1300], head: ["Task", "Who", "Done (date)", "Notes"], rows: sec.tasks.map((t) => [taskCell(t), whoCell(t), "", ""]) },
    ]),
    { k: "p", style: "Heading1", runs: [{ text: mc.logTitle }] },
    { k: "table", widths: [950, 950, 850, 1650, 700, 750, 1050, 850, 750, 900], head: mc.logColumns, rows: Array.from({ length: mc.logRows }, () => mc.logColumns.map(() => "")) },
    { k: "p", style: "Heading1", runs: [{ text: mc.plannerTitle }] },
    { k: "table", widths: [4100, 1500, 1400, 1400, 1400], head: mc.plannerColumns, rows: mc.plannerRows.map(([t, w]) => [t, w, "", "", ""]) },
    { k: "p", style: "Heading1", runs: [{ text: mc.contactsTitle }] },
    { k: "table", widths: [2400, 2100, 1500, 1900, 1900], head: mc.contactsColumns, rows: mc.contactsRows.map((r) => [r, "", "", "", ""]) },
    { k: "p", style: "Heading2", runs: [{ text: "Where things are" }] },
    ...mc.whereThings.map((w): Block => ({ k: "p", runs: [{ text: `${w}  ` }, { text: "_".repeat(50), color: "B9C1C8" }] })),
    { k: "p", style: "Heading1", runs: [{ text: "Sign-off" }] },
    { k: "table", widths: [3266, 3266, 3268], head: mc.signOffFields, rows: [["", "", ""]] },
    { k: "p", style: "Heading1", runs: [{ text: mc.makeItYours.title }] },
    { k: "p", runs: [{ text: mc.makeItYours.text }] },
    { k: "p", style: "Small", runs: [{ text: mc.disclaimer }] },
  ];
  return makeDocx({ title: mc.title, header: "Free resource · Save time", footer: `${mc.site} · ${mc.title} · v${mc.version} · Free to use for your own properties. Please don't resell.`, blocks, accent: ACCENT });
}

/* ---- Workbook ------------------------------------------------------------------------- */

export const EXTRA_ROWS = 15;
export const LOG_ROWS = 25;
const yn = (b: boolean) => (b ? "Y" : "N");

/** Next due = Last done + the frequency (blank for turnover and seasonal tasks, or until Last done is filled in). */
export const nextDueFormula = (r: number) => `IF(G${r}="","",IF(A${r}="Monthly",EDATE(G${r},1),IF(A${r}="Quarterly",EDATE(G${r},3),IF(A${r}="Every six months",EDATE(G${r},6),IF(A${r}="Every year",EDATE(G${r},12),"")))))`;
/** Status = "Overdue" before today, "Due soon" within 30 days, otherwise blank. */
export const statusFormula = (r: number) => `IF(H${r}="","",IF(H${r}<TODAY(),"Overdue",IF(H${r}-TODAY()<=30,"Due soon","")))`;
export const costTotalFormula = `SUM(I2:I${LOG_ROWS + 1})`;
export const guestTotalFormula = `SUMIF(J2:J${LOG_ROWS + 1},"Y",I2:I${LOG_ROWS + 1})`;

export function maintenanceWorkbook(): Uint8Array {
  const tasks = mc.allTasks();
  const taskRows: Cell[][] = [
    ["Frequency", "Task", "Who", "Law (Y/N)", "Safety (Y/N)", "Has due date (Y/N)", "Last done", "Next due", "Status"],
    ...tasks.map((t, i): Cell[] => [t.frequency, t.text, mc.whoLabel(t.who), yn(!!t.law), yn(t.icons.includes("shield")), yn(t.icons.includes("calendar")), "", { f: nextDueFormula(i + 2), s: S.date }, { f: statusFormula(i + 2) }]),
    ...Array.from({ length: EXTRA_ROWS }, (_, k): Cell[] => ["", "", "", "", "", "", "", { f: nextDueFormula(tasks.length + 2 + k), s: S.date }, { f: statusFormula(tasks.length + 2 + k) }]),
  ];
  const last = taskRows.length;
  const freqs = [...new Set(mc.sections.map((s) => s.frequency))];
  const logRows: Cell[][] = [
    mc.logColumns,
    ...Array.from({ length: LOG_ROWS }, (): Cell[] => []),
    ["", "", "", "", "", "", "", { v: "Total", s: S.bold }, { f: costTotalFormula, s: S.money }],
    ["", "", "", "", "", "", "", { v: "Guest caused total", s: S.bold }, { f: guestTotalFormula, s: S.money }],
  ];
  const contactRows: Cell[][] = [mc.contactsColumns, ...mc.contactsRows.map((r): Cell[] => [r])];
  const howRows: Cell[][] = [
    [{ v: `How to use the ${mc.title.toLowerCase()}`, s: S.bold }],
    ...howToSteps.map((t, i): Cell[] => [{ v: `${i + 1}. ${t}`, s: S.wrap }]),
    [""],
    [{ v: "Key", s: S.bold }],
    ["HOST = the host or manager · CLEANER = can be done at turnover · PRO = qualified tradesperson"],
    ["LAW = legal duty (see our UK safety checklist for what’s required)"],
    [""],
    [{ v: "Next due is worked out from Last done: Monthly +1 month, Quarterly +3 months, Every six months +6 months, Every year +12 months. Status shows Overdue (highlighted) when Next due has passed, and Due soon within 30 days.", s: S.wrap }],
    [{ v: mc.disclaimer, s: S.wrap }],
  ];
  return makeWorkbook([
    {
      name: "Tasks",
      rows: taskRows,
      widths: [18, 62, 18, 10, 12, 16, 13, 13, 11],
      header: true,
      colStyles: { 6: S.date, 7: S.date },
      lists: [
        { col: 0, values: freqs, rows: last },
        { col: 3, values: ["Y", "N"], rows: last },
        { col: 4, values: ["Y", "N"], rows: last },
        { col: 5, values: ["Y", "N"], rows: last },
      ],
      textTint: [{ col: 8, rows: last, equals: "Overdue" }],
    },
    {
      name: "Repairs log",
      rows: logRows,
      widths: [14, 14, 14, 34, 11, 12, 18, 12, 11, 16],
      header: true,
      colStyles: { 0: S.date, 7: S.date, 8: S.money },
      lists: [4, 5, 9].map((col) => ({ col, values: ["Y", "N"], rows: LOG_ROWS + 1 })),
    },
    { name: "Contacts", rows: contactRows, widths: [32, 26, 16, 26, 40], header: true },
    { name: "How to use", rows: howRows, widths: [110] },
  ]);
}
