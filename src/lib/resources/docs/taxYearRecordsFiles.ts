/** The Tax year records checklist's editable versions: Word (same sections, tasks and Rules Hub lines) and a one-sheet spreadsheet. */
import { makeDocx, makeXlsx, type Block, type Run } from "../print/office";
import * as tx from "./taxYearRecords";

const ACCENT = "14212B";
const tag: Record<string, string> = { calendar: "DATE" };
const box: Run = { text: "☐  ", font: "Segoe UI Symbol", size: 12 };
const taskLine = (t: { text: string; icon?: string }): Block => ({ k: "p", spacingAfter: 40, runs: [box, ...(t.icon ? [{ text: `${tag[t.icon]}  `, bold: true, color: ACCENT, size: 7 }] : []), { text: t.text }] });
const section = (s: { title: string; tasks: { text: string; icon?: string }[] }): Block[] => [{ k: "p", style: "Heading1", runs: [{ text: s.title }] }, ...s.tasks.map(taskLine)];

export function taxYearDocx(): Uint8Array {
  const blocks: Block[] = [
    { k: "p", style: "Title", runs: [{ text: tx.title }] },
    { k: "p", style: "Subtitle", runs: [{ text: tx.subtitle }] },
    { k: "table", widths: [4000, 2900, 2964], head: tx.fields, rows: [tx.fields.map(() => "")] },
    { k: "p", style: "Small", runs: [{ text: `${tx.how} ` }, { text: "Key:  ", bold: true }, ...tx.legend.flatMap((l) => [{ text: tag[l.icon], bold: true, color: ACCENT }, { text: ` = ${l.label.toLowerCase()}` }])] },
    ...tx.sections.flatMap(section),
    { k: "p", style: "Heading1", runs: [{ text: tx.rulesTitle }] },
    { k: "p", runs: [{ text: tx.rulesLead.replace(" In the PDF, tap a line to open it.", "") }] },
    { k: "table", widths: [6900, 2964], head: ["Rules Hub card", "Status"], rows: tx.rulesLines().map((l) => [l.q, l.status]) },
    { k: "p", style: "Small", runs: [{ text: `Dates: ${tx.sources.slice(0, 4).map((s) => s.title).join("; ")}.` }] },
    { k: "p", style: "Small", runs: [{ text: tx.disclaimer }] },
  ];
  return makeDocx({ title: tx.title, header: "Free resource · Know my numbers", footer: `${tx.site} · ${tx.title} · v${tx.version} · Free to use for your own properties. Please don't resell.`, blocks, accent: ACCENT });
}

export function taxYearXlsx(): Uint8Array {
  return makeXlsx({
    sheet: "Tax year checklist",
    head: ["Section", "Task", "Done"],
    rows: tx.allTasks().map((t) => [t.area, t.text, ""]),
    widths: [34, 110, 10],
    ynColumns: [2],
  });
}
