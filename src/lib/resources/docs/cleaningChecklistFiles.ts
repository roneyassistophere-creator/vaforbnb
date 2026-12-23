/** The cleaning checklist's editable versions: Word (same sections and tasks) and a one-sheet spreadsheet. */
import { makeDocx, makeXlsx, type Block, type Run } from "../print/office";
import * as cc from "./cleaningChecklist";

const ACCENT = "14212B";
const tag: Record<string, string> = { camera: "PHOTO", shield: "SAFETY", star: "GUESTS NOTICE" };
const box: Run = { text: "☐  ", font: "Segoe UI Symbol", size: 12 };

const taskLine = (t: { text: string; icon?: string }): Block => ({ k: "p", spacingAfter: 40, runs: [box, ...(t.icon ? [{ text: `${tag[t.icon]}  `, bold: true, color: ACCENT, size: 7 }] : []), { text: t.text }] });
const heading = (title: string, note?: string): Block => ({ k: "p", style: "Heading1", runs: [{ text: title }, ...(note ? [{ text: `   ${note}`, bold: false, color: "6E6E73", size: 9 }] : [])] });
const section = (s: { title: string; note?: string; tasks: { text: string; icon?: string }[] }): Block[] => [heading(s.title, s.note), ...s.tasks.map(taskLine)];
const writeLine = (label: string): Block[] => [
  { k: "p", style: "Heading2", runs: [{ text: label }] },
  { k: "p", runs: [{ text: "_".repeat(86), color: "A1A1A6" }] },
];

export function checklistDocx(): Uint8Array {
  const blocks: Block[] = [
    { k: "p", style: "Title", runs: [{ text: cc.title }] },
    { k: "p", style: "Subtitle", runs: [{ text: cc.subtitle }] },
    { k: "table", widths: [3000, 1500, 2300, 1500, 1500], head: cc.fields, rows: [cc.fields.map(() => "")] },
    { k: "p", style: "Small", runs: [{ text: "Key:  ", bold: true }, ...cc.legend.flatMap((l) => [{ text: tag[l.icon], bold: true, color: ACCENT }, { text: ` = ${l.label.toLowerCase()}    ` }]), { text: "Tick each task when done. Add or remove tasks to fit your property." }] },
    ...cc.page1.flatMap(section),
    ...cc.page2Left.flatMap(section),
    ...section(cc.safety),
    heading(cc.restockTitle),
    { k: "table", widths: [5200, 2300, 2300], head: cc.restockColumns, rows: cc.restock.map((r) => [r, "☐", "☐"]) },
    ...section(cc.finalWalk),
    heading(cc.deepTitle),
    { k: "p", runs: [{ text: cc.deepIntro }] },
    { k: "table", widths: [4800, 1500, 2000, 1500], head: cc.deepColumns, rows: [...cc.deepMonthly.map((d) => [d, "Monthly", "", ""]), ...cc.deepQuarterly.map((d) => [d, "Quarterly", "", ""])] },
    heading(cc.reportTitle),
    ...cc.reportFields.flatMap(writeLine),
    heading(cc.signOffTitle),
    { k: "p", runs: [box, { text: "Clean completed to standard", bold: true }] },
    { k: "p", runs: [{ text: "Cleaner signature  ____________________    Date  ____________    Time finished  ________" }] },
    { k: "p", runs: [{ text: "Photos sent to host   ", bold: true }, box, { text: "Yes    " }, box, { text: "No       " }, { text: "Number of photos  ______", bold: true }] },
    heading(cc.makeItYours.title),
    { k: "p", runs: [{ text: cc.makeItYours.text }] },
    { k: "p", style: "Small", runs: [{ text: cc.disclaimer }] },
  ];
  return makeDocx({ title: cc.title, header: "Free resource · Save time", footer: `${cc.site} · ${cc.title} · v${cc.version} · Free to use for your own properties. Please don't resell.`, blocks, accent: ACCENT });
}

export function checklistXlsx(): Uint8Array {
  return makeXlsx({
    sheet: "Cleaning checklist",
    head: ["Area", "Task", "Photo point (Y/N)", "Safety (Y/N)", "Done"],
    rows: cc.allTasks().map((t) => [t.area, t.text, t.icon === "camera" ? "Y" : "N", t.icon === "shield" ? "Y" : "N", ""]),
    widths: [26, 110, 18, 14, 10],
    ynColumns: [2, 3, 4],
  });
}
