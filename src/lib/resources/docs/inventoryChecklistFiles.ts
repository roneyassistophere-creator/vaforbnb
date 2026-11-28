/** The inventory checklist's editable versions: Word (same sections, items, columns, text icons, condition key) and a 4-sheet workbook. */
import { makeDocx, type Block, type Run } from "../print/office";
import { makeWorkbook, S, type Cell } from "../print/workbook";
import * as inv from "./inventoryChecklist";

const ACCENT = "5B3FA0";
const marker: Record<string, string> = { star: "TURNOVER CHECK", camera: "PHOTO", shield: "SAFETY" };
const box: Run = { text: "☐  ", font: "Segoe UI Symbol", size: 12 };

export const howToSteps = [
  "Setting up? Work through it room by room as a shopping list, and fill in “Qty set” for each item.",
  "Once the property is ready, do a full inventory: count everything, mark its condition and take dated photos of each room and any valuable items.",
  "Give a copy to your cleaner. After each stay they check the items guests most often break, lose or take (marked “Turnover check”), and fill in “Qty found”.",
  "Report anything missing or damaged on the “Missing and damaged” sheet straight away, with photos. You’ll need it quickly if you make a damage claim.",
  "Redo the full inventory at least once a year, and after any refurbishment. Use the Linen and supplies calculator to set your linen and stock levels.",
];

export function inventoryDocx(): Uint8Array {
  const itemCell = (it: { text: string; icon?: string } | null) => `☐ ${it?.icon ? `[${marker[it.icon]}] ` : ""}${it ? it.text : inv.OTHER}`;
  const blocks: Block[] = [
    { k: "p", style: "Title", runs: [{ text: inv.title }] },
    { k: "p", style: "Subtitle", runs: [{ text: inv.subtitle }] },
    { k: "table", widths: [3200, 1400, 1800, 1800], head: inv.fields, rows: [inv.fields.map(() => "")] },
    { k: "p", runs: [{ text: `${inv.typeLabel}  `, bold: true }, ...inv.types.flatMap((t): Run[] => [box, { text: `${t}    ` }])] },
    { k: "p", style: "Heading2", runs: [{ text: "Condition key" }] },
    { k: "p", runs: inv.conditionKey.flatMap(([k, v]): Run[] => [{ text: k, bold: true }, { text: ` = ${v}    ` }]) },
    { k: "p", style: "Heading2", runs: [{ text: "Icons" }] },
    { k: "p", runs: [{ text: "[TURNOVER CHECK]", bold: true, color: ACCENT }, { text: " = check at every turnover    " }, { text: "[PHOTO]", bold: true, color: ACCENT }, { text: " = photograph it    " }, { text: "[SAFETY]", bold: true, color: ACCENT }, { text: " = safety item" }] },
    { k: "p", style: "Small", runs: [{ text: inv.photoRule }] },
    ...inv.sections.flatMap((sec): Block[] => [
      { k: "p", style: "Heading1", runs: [{ text: sec.title }, ...(sec.note ? [{ text: `   ${sec.note}`, color: "5F6B75", size: 9 }] : [])] },
      { k: "table", widths: [4300, 950, 1050, 1100, 850, 1650], head: ["Item", ...inv.columns], rows: [...sec.items, null, null].map((it) => [itemCell(it), "", "", "", "", ""]) },
      ...(sec.after ? [{ k: "p" as const, style: "Small" as const, runs: [{ text: sec.after }] }] : []),
    ]),
    { k: "p", style: "Heading1", runs: [{ text: inv.stockTitle }] },
    { k: "p", runs: [{ text: inv.stockIntro }] },
    { k: "table", widths: [4600, 1700, 1700, 1700], head: inv.stockColumns, rows: inv.stockRows.map((r) => [r, "", "", ""]) },
    { k: "p", style: "Heading1", runs: [{ text: inv.reportTitle }] },
    { k: "table", widths: [1000, 1000, 1400, 1100, 900, 1300, 1100, 1000, 900], head: inv.reportColumns, rows: Array.from({ length: inv.reportRowsCount }, () => inv.reportColumns.map(() => "")) },
    { k: "p", style: "Small", runs: [{ text: inv.reportTip }] },
    { k: "p", style: "Heading1", runs: [{ text: inv.signOffTitle }] },
    { k: "table", widths: [3266, 3266, 3268], head: inv.signOffFields.slice(0, 3), rows: [["", "", ""]] },
    { k: "table", widths: [3266, 3266, 3268], head: inv.signOffFields.slice(3), rows: [["", "", ""]] },
    { k: "p", style: "Heading1", runs: [{ text: inv.makeItYours.title }] },
    { k: "p", runs: [{ text: inv.makeItYours.text }] },
    { k: "p", style: "Small", runs: [{ text: inv.disclaimer }] },
  ];
  return makeDocx({ title: inv.title, header: "Free resource · Save time", footer: `${inv.site} · ${inv.title} · v${inv.version} · Free to use for your own properties. Please don't resell.`, blocks, accent: ACCENT });
}

/* ---- Workbook ------------------------------------------------------------------------- */

/** Blank rows (with their formulas) after the items, for hosts to add their own. */
export const EXTRA_ROWS = 20;
export const REPORT_ROWS = 20;
const yn = (b: boolean) => (b ? "Y" : "N");

/** Difference = Qty found − Qty set (blank until both are filled in). */
export const differenceFormula = (r: number) => `IF(OR(G${r}="",H${r}=""),"",H${r}-G${r})`;
/** Order? = "Y" when In stock is below Keep at least. */
export const orderFormula = (r: number) => `IF(OR(B${r}="",C${r}=""),"",IF(C${r}<B${r},"Y",""))`;
export const costTotalFormula = `SUM(I2:I${REPORT_ROWS + 1})`;

export function inventoryWorkbook(): Uint8Array {
  const items = inv.allItems();
  const invRows: Cell[][] = [
    ["Room", "Section", "Item", "Turnover check (Y/N)", "Photo (Y/N)", "Safety (Y/N)", "Qty set", "Qty found", "Difference", "Condition", "Photo taken (Y/N)", "Serial number", "Purchase date", "Replacement cost £", "Notes"],
    ...items.map((it, i): Cell[] => [it.room, it.section, it.text, yn(it.icon === "star"), yn(it.icon === "camera"), yn(it.icon === "shield"), "", "", { f: differenceFormula(i + 2) }, "", "", "", "", "", ""]),
    ...Array.from({ length: EXTRA_ROWS }, (_, k): Cell[] => ["", "", "", "", "", "", "", "", { f: differenceFormula(items.length + 2 + k) }]),
  ];
  const invLast = invRows.length;
  const stockItems = inv.stockRows.filter((r) => r !== inv.OTHER);
  const stockRows: Cell[][] = [
    ["Item", "Keep at least", "In stock", "Order?"],
    ...[...stockItems, "", ""].map((name, i): Cell[] => [name, "", "", { f: orderFormula(i + 2) }]),
  ];
  const reportRows: Cell[][] = [
    inv.reportColumns,
    ...Array.from({ length: REPORT_ROWS }, (): Cell[] => []),
    ["", "", "", "", "", "", "", { v: "Total", s: S.bold }, { f: costTotalFormula, s: S.money }],
  ];
  const howRows: Cell[][] = [
    [{ v: `How to use the ${inv.title.toLowerCase()}`, s: S.bold }],
    ...howToSteps.map((t, i): Cell[] => [{ v: `${i + 1}. ${t}`, s: S.wrap }]),
    [""],
    [{ v: "Condition key", s: S.bold }],
    ...inv.conditionKey.map(([k, v]): Cell[] => [`${k} = ${v}`]),
    [""],
    [{ v: "Difference = Qty found − Qty set. It turns red when items are missing (below 0). Order? shows Y when In stock is below Keep at least.", s: S.wrap }],
    [{ v: inv.disclaimer, s: S.wrap }],
  ];
  return makeWorkbook([
    {
      name: "Inventory",
      rows: invRows,
      widths: [22, 28, 44, 12, 10, 10, 9, 10, 11, 11, 12, 18, 14, 16, 30],
      header: true,
      lists: [
        { col: 3, values: ["Y", "N"], rows: invLast },
        { col: 4, values: ["Y", "N"], rows: invLast },
        { col: 5, values: ["Y", "N"], rows: invLast },
        { col: 9, values: ["N", "G", "F", "P", "M"], rows: invLast },
        { col: 10, values: ["Y", "N"], rows: invLast },
      ],
      negativeTint: [{ col: 8, rows: invLast }],
      colStyles: { 13: S.money },
    },
    { name: "Spare stock", rows: stockRows, widths: [32, 14, 12, 10], header: true },
    { name: "Missing and damaged", rows: reportRows, widths: [12, 16, 26, 18, 14, 22, 18, 14, 12], header: true, colStyles: { 8: S.money }, lists: [{ col: 4, values: ["Y", "N"], rows: REPORT_ROWS + 1 }, { col: 3, values: ["Missing", "Damaged"], rows: REPORT_ROWS + 1 }] },
    { name: "How to use", rows: howRows, widths: [110] },
  ]);
}
