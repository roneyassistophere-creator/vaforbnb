/** The New listing launch checklist's editable versions: Word (same sections and tasks) and a one-sheet spreadsheet. */
import { makeDocx, makeXlsx, type Block, type Run } from "../print/office";
import * as nl from "./newListingLaunch";

const ACCENT = "B8383A";
const tag: Record<string, string> = { shield: "LEGAL OR SAFETY", camera: "PHOTOS", calendar: "CALENDAR" };
const box: Run = { text: "☐  ", font: "Segoe UI Symbol", size: 12 };
const taskLine = (t: { text: string; icon?: string }): Block => ({ k: "p", spacingAfter: 40, runs: [box, ...(t.icon ? [{ text: `${tag[t.icon]}  `, bold: true, color: ACCENT, size: 7 }] : []), { text: t.text }] });
const section = (s: { title: string; tasks: { text: string; icon?: string }[] }): Block[] => [{ k: "p", style: "Heading1", runs: [{ text: s.title }] }, ...s.tasks.map(taskLine)];

export function launchDocx(): Uint8Array {
  const blocks: Block[] = [
    { k: "p", style: "Title", runs: [{ text: nl.title }] },
    { k: "p", style: "Subtitle", runs: [{ text: nl.subtitle }] },
    { k: "table", widths: [4000, 2900, 2964], head: nl.fields, rows: [nl.fields.map(() => "")] },
    { k: "p", style: "Small", runs: [{ text: `${nl.how} ` }, { text: "Key:  ", bold: true }, ...nl.legend.flatMap((l) => [{ text: tag[l.icon], bold: true, color: ACCENT }, { text: ` = ${l.label.toLowerCase()}    ` }])] },
    ...[nl.property, nl.listing, nl.pricing, nl.launchDay, nl.firstBookings].flatMap(section),
    { k: "p", runs: [{ text: nl.never, bold: true }] },
    ...section(nl.firstMonth),
    { k: "p", style: "Heading1", runs: [{ text: "Part of the New host starter pack" }] },
    { k: "p", runs: [{ text: `A 4-week launch plan with every checklist, template and tool in order: ${nl.site}${nl.packPath}` }] },
    { k: "p", style: "Small", runs: [{ text: nl.disclaimer }] },
  ];
  return makeDocx({ title: nl.title, header: "Free resource · Get more bookings", footer: `${nl.site} · ${nl.title} · v${nl.version} · Free to use for your own properties. Please don't resell.`, blocks, accent: ACCENT });
}

export function launchXlsx(): Uint8Array {
  return makeXlsx({
    sheet: "Launch checklist",
    head: ["Section", "Task", "Done"],
    rows: nl.allTasks().map((t) => [t.area, t.text, ""]),
    widths: [34, 110, 10],
    ynColumns: [2],
  });
}
