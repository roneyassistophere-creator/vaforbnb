/** The UK safety checklist's editable versions: Word (same sections, labels and dates log) and a one-sheet spreadsheet. */
import { badgeText, type Badge } from "../print/template";
import { makeDocx, makeXlsx, type Block, type Run } from "../print/office";
import * as us from "./ukSafetyChecklist";

const NAVY = "14212B";
const box: Run = { text: "☐  ", font: "Segoe UI Symbol", size: 12 };
const iconTag: Record<string, string> = { shield: "TURNOVER CHECK", calendar: "DUE DATE" };

/** "LAW (if you have gas)", "GOOD PRACTICE · SCOTLAND LICENCE (in Scotland)". */
export const labelText = (badges: Badge[]) => badges.map((b) => `${badgeText[b.k]}${b.note ? ` (${b.note})` : ""}`).join(" · ");

const itemLine = (it: us.Item): Block => ({
  k: "p",
  spacingAfter: 50,
  runs: [box, ...(it.icon ? [{ text: `${iconTag[it.icon]}  `, bold: true, color: "6E6E73", size: 7 }] : []), { text: it.text }, { text: `   ${labelText(it.badges)}`, bold: true, color: NAVY, size: 7.5 }],
});
const section = (sec: us.Sec, note?: string): Block[] => [{ k: "p", style: "Heading1", runs: [{ text: sec.title }, ...(note ? [{ text: `   ${note}`, color: "6E6E73", size: 9 }] : [])] }, ...sec.items.map(itemLine)];

export function safetyDocx(): Uint8Array {
  const blocks: Block[] = [
    { k: "p", style: "Title", runs: [{ text: us.title }] },
    { k: "p", style: "Subtitle", runs: [{ text: us.subtitle }] },
    { k: "table", widths: [1900, 3100, 1300, 1800, 1700], head: us.fields, rows: [us.fields.map(() => "")] },
    { k: "p", style: "Small", runs: [{ text: "Labels:  ", bold: true }, { text: "LAW", bold: true, color: NAVY }, { text: " = a legal requirement    " }, { text: "SCOTLAND LICENCE", bold: true, color: NAVY }, { text: " = a condition of Scotland’s short-term let licence    " }, { text: "GOOD PRACTICE", bold: true, color: NAVY }, { text: " = recommended, not a legal requirement" }] },
    { k: "p", style: "Small", runs: [{ text: "TURNOVER CHECK", bold: true }, { text: " = check at every turnover    " }, { text: "DUE DATE", bold: true }, { text: " = has a due date (record it in the dates log)" }] },
    { k: "p", runs: [{ text: us.warning, bold: true, color: "14212B" }] },
    ...section(us.fire),
    ...section(us.gas),
    ...section(us.electrical),
    ...section(us.water),
    ...section(us.inside),
    ...section(us.outside),
    ...section(us.guestInfo, us.guestInfoNote),
    { k: "p", style: "Small", runs: [{ text: `Tip: ${us.guestTip}` }] },
    { k: "p", style: "Heading1", runs: [{ text: us.logTitle }] },
    { k: "table", widths: [2900, 2300, 1300, 1300, 2000], head: us.logColumns, rows: us.logRows.map(([c, l]) => [c, l, "", "", ""]) },
    { k: "p", style: "Heading1", runs: [{ text: us.actionsTitle }] },
    ...us.actionFields.flatMap((f): Block[] => [{ k: "p", style: "Heading2", runs: [{ text: f }] }, { k: "p", runs: [{ text: "_".repeat(86), color: "A1A1A6" }] }]),
    { k: "p", style: "Heading1", runs: [{ text: us.signOffTitle }] },
    { k: "table", widths: [2450, 2450, 2450, 2450], head: us.signOffFields, rows: [us.signOffFields.map(() => "")] },
    { k: "p", style: "Heading1", runs: [{ text: us.makeItYours.title }] },
    ...us.makeItYours.lines.map((l): Block => ({ k: "p", runs: [{ text: l }] })),
    { k: "p", style: "Small", runs: [{ text: us.disclaimer }] },
    { k: "p", style: "Small", runs: [{ text: us.sourcesLine }] },
  ];
  return makeDocx({ title: us.title, header: "Free resource · Stay legal", footer: `${us.site} · ${us.title} · v${us.version} · Not legal advice. Free to use for your own properties. Please don't resell.`, blocks, accent: NAVY });
}

export function safetyXlsx(): Uint8Array {
  return makeXlsx({
    sheet: "UK safety checklist",
    head: ["Section", "Item", "Label", "Turnover check (Y/N)", "Has due date (Y/N)", "Last done", "Next due", "Done"],
    rows: us.allItems().map((it) => [it.section, it.text, labelText(it.badges), it.icon === "shield" ? "Y" : "N", it.icon === "calendar" ? "Y" : "N", "", "", ""]),
    widths: [28, 100, 46, 20, 18, 14, 14, 10],
    ynColumns: [3, 4, 7],
  });
}
