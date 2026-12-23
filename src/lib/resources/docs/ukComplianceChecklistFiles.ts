/** The UK compliance checklist's editable versions: Word (same sections, items, statuses, codes, action plan and key dates) and a one-sheet spreadsheet. */
import { makeDocx, makeXlsx, type Block, type Run } from "../print/office";
import * as uc from "./ukComplianceChecklist";

const NAVY = "14212B";
const box: Run = { text: "☐  ", font: "Segoe UI Symbol", size: 12 };

/** "MUST DO (if you have gas)" */
export const statusLabel = (i: uc.Line) => `${uc.statusText[i.status]}${i.note ? ` (${i.note})` : ""}`;
export const codeLabel = (i: uc.Line) => i.codes.map((c) => `#${c}`).join(" / ");
export const hubLink = (code: string) => `${uc.site}/uk-short-let-rules#${code}`;

export function complianceDocx(): Uint8Array {
  const blocks: Block[] = [
    { k: "p", style: "Title", runs: [{ text: uc.title }] },
    { k: "p", style: "Subtitle", runs: [{ text: uc.subtitle }] },
    { k: "table", widths: [2600, 1400, 2000, 2000, 1800], head: uc.fields, rows: [uc.fields.map(() => "")] },
    { k: "p", runs: [{ text: "Nation (tick one):  ", bold: true }, ...uc.nations.flatMap((n): Run[] => [box, { text: `${n}    ` }])] },
    { k: "p", style: "Heading2", runs: [{ text: "Status labels" }] },
    { k: "p", runs: [{ text: "MUST DO", bold: true, color: NAVY }, { text: " = law now · " }, { text: "CHECK YOUR CONTRACT", bold: true, color: NAVY }, { text: " = depends on your mortgage, lease or agreement · " }, { text: "COMING", bold: true, color: NAVY }, { text: " = announced, not in force yet (with its date) · " }, { text: "IF IT APPLIES", bold: true, color: NAVY }, { text: " = only for some properties · " }, { text: "ADVISED", bold: true, color: NAVY }, { text: " = strongly recommended, not law" }] },
    { k: "p", runs: [{ text: uc.codeNote }] },
    { k: "p", runs: [{ text: `Rules last checked: ${uc.rulesChecked}`, bold: true }] },
    { k: "p", runs: [{ text: uc.warning, bold: true, color: "14212B" }] },
    ...uc.sections.flatMap((sec): Block[] => [
      ...(sec === uc.england ? [{ k: "p" as const, runs: [{ text: uc.nationIntro, bold: true }] }] : []),
      { k: "p", style: "Heading1", runs: [{ text: sec.title }] },
      { k: "table", widths: [4700, 2200, 1700, 1200], head: ["Item", "Status", "Rules Hub code", "Done or date"], rows: sec.items.map((i) => [`☐ ${i.text}`, statusLabel(i), codeLabel(i), ""]) },
      ...(sec.tip ? [{ k: "p" as const, style: "Small" as const, runs: [{ text: sec.tip }] }] : []),
    ]),
    { k: "p", style: "Heading1", runs: [{ text: "What’s changing" }] },
    { k: "table", widths: [1900, 5800, 2100], head: ["When", "What changes", "Where"], rows: uc.futureTimeline().map((t) => [t.d, t.t, t.w]) },
    { k: "p", style: "Small", runs: [{ text: `Full, current timeline: ${uc.site}/uk-short-let-rules` }] },
    { k: "p", style: "Heading1", runs: [{ text: "Action plan" }] },
    { k: "table", widths: [3200, 1600, 1800, 1500, 1700], head: uc.actionColumns, rows: Array.from({ length: 8 }, () => uc.actionColumns.map(() => "")) },
    { k: "p", style: "Heading1", runs: [{ text: "Key dates" }] },
    { k: "table", widths: [3200, 2200, 2200, 2200], head: uc.keyDatesColumns, rows: uc.keyDatesRows.map((r) => [r, "", "", ""]) },
    { k: "p", style: "Heading1", runs: [{ text: "Sign-off" }] },
    { k: "table", widths: [2450, 2450, 2450, 2450], head: uc.signOffFields, rows: [["", "", "", ""]] },
    { k: "p", style: "Heading1", runs: [{ text: uc.makeItYours.title }] },
    { k: "p", runs: [{ text: uc.makeItYours.text }] },
    { k: "p", style: "Small", runs: [{ text: uc.disclaimer }] },
    { k: "p", style: "Small", runs: [{ text: uc.sourcesLine }] },
  ];
  return makeDocx({ title: uc.title, header: "Free resource · Stay legal", footer: `${uc.site} · ${uc.title} · v${uc.version} · Rules last checked: ${uc.rulesChecked} · Not legal or tax advice`, blocks, accent: NAVY });
}

export function complianceXlsx(): Uint8Array {
  return makeXlsx({
    sheet: "UK compliance checklist",
    head: ["Section", "Nation", "Item", "Status", "Rules Hub code", "Rules Hub link", "Applies to me (Y/N)", "Done (Y/N)", "Due date", "Notes"],
    rows: uc.allLines().map((i) => [i.section, i.nation, i.text, statusLabel(i), codeLabel(i), i.codes.map(hubLink).join(" "), "", "", "", ""]),
    widths: [24, 18, 70, 30, 34, 52, 16, 10, 12, 30],
    ynColumns: [6, 7],
  });
}
