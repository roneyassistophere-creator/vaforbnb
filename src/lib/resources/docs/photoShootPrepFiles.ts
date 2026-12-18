/** The photo shoot prep checklist's editable versions: Word (same sections and tasks) and a one-sheet spreadsheet. */
import { makeDocx, makeXlsx, type Block, type Run } from "../print/office";
import * as pp from "./photoShootPrep";

const ACCENT = "B8383A";
const tag: Record<string, string> = { star: "EVERY PHOTO", camera: "CAMERA", calendar: "BOOK IT" };
const box: Run = { text: "☐  ", font: "Segoe UI Symbol", size: 12 };
const taskLine = (t: { text: string; icon?: string }): Block => ({ k: "p", spacingAfter: 40, runs: [box, ...(t.icon ? [{ text: `${tag[t.icon]}  `, bold: true, color: ACCENT, size: 7 }] : []), { text: t.text }] });
const section = (s: { title: string; tasks: { text: string; icon?: string }[] }): Block[] => [{ k: "p", style: "Heading1", runs: [{ text: s.title }] }, ...s.tasks.map(taskLine)];

export function prepDocx(): Uint8Array {
  const blocks: Block[] = [
    { k: "p", style: "Title", runs: [{ text: pp.title }] },
    { k: "p", style: "Subtitle", runs: [{ text: pp.subtitle }] },
    { k: "table", widths: [4000, 2900, 2964], head: pp.fields, rows: [pp.fields.map(() => "")] },
    { k: "p", style: "Small", runs: [{ text: "Key:  ", bold: true }, ...pp.legend.flatMap((l) => [{ text: tag[l.icon], bold: true, color: ACCENT }, { text: ` = ${l.label.toLowerCase()}    ` }]), { text: "Tick each task when done. Remove any rooms you don't have." }] },
    ...[pp.weekBefore, pp.dayBefore, pp.onTheDay].flatMap(section),
    { k: "p", style: "Heading1", runs: [{ text: "Room by room" }] },
    ...pp.roomSections.flatMap((s): Block[] => [{ k: "p", style: "Heading2", runs: [{ text: s.title }] }, ...s.tasks.map(taskLine)]),
    ...[pp.camera, pp.shotsToGet, pp.after].flatMap(section),
    { k: "p", style: "Heading1", runs: [{ text: "Make it yours" }] },
    { k: "p", runs: [{ text: `Build a shot list for your exact rooms, with captions and a brief for your photographer: ${pp.site}${pp.toolPath}` }] },
    { k: "p", style: "Small", runs: [{ text: pp.disclaimer }] },
  ];
  return makeDocx({ title: pp.title, header: "Free resource · Get more bookings", footer: `${pp.site} · ${pp.title} · v${pp.version} · Free to use for your own properties. Please don't resell.`, blocks, accent: ACCENT });
}

export function prepXlsx(): Uint8Array {
  return makeXlsx({
    sheet: "Photo shoot prep",
    head: ["Section", "Task", "Done"],
    rows: pp.allTasks().map((t) => [t.area, t.text, ""]),
    widths: [30, 110, 10],
    ynColumns: [2],
  });
}
