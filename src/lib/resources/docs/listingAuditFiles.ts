/** The Listing audit checklist's editable versions: Word (same areas and checks) and a one-sheet spreadsheet with Yes/To fix lists. */
import { makeDocx, type Block } from "../print/office";
import { makeWorkbook } from "../print/workbook";
import * as la from "./listingAudit";

const ACCENT = "14212B";
const empty = (n: number) => Array.from({ length: n }, () => "");

export function auditDocx(): Uint8Array {
  const blocks: Block[] = [
    { k: "p", style: "Title", runs: [{ text: la.title }] },
    { k: "p", style: "Subtitle", runs: [{ text: la.subtitle }] },
    { k: "table", widths: [3200, 2000, 2664, 2000], head: la.fields, rows: [empty(la.fields.length)] },
    { k: "p", runs: [{ text: la.listingIntro }] },
    { k: "p", runs: [{ text: la.how, bold: true }] },
    ...la.areas.slice(0, 3).flatMap(areaBlocks),
    { k: "p", style: "Heading1", runs: [{ text: "Who it's for" }] },
    { k: "p", style: "Small", runs: [{ text: la.whoIntro }] },
    { k: "table", widths: [2300, 5164, 1200, 1200], head: la.whoHead, rows: la.whoRows },
    ...la.areas.slice(3).flatMap(areaBlocks),
    { k: "p", style: "Heading1", runs: [{ text: "My top 3 fixes" }] },
    { k: "p", style: "Small", runs: [{ text: la.fixIntro }] },
    { k: "table", widths: [6264, 2400, 1200], head: la.fixHead, rows: [empty(3), empty(3), empty(3)] },
    { k: "table", widths: [4932, 4932], head: la.resultFields, rows: [empty(2)] },
    { k: "p", style: "Heading1", runs: [{ text: "Score your listing for free" }] },
    { k: "p", runs: [{ text: `Get a score out of 100 and your top 3 fixes, made on your device: ${la.site}${la.toolPath}` }] },
    { k: "p", style: "Heading1", runs: [{ text: "How search works" }] },
    { k: "p", runs: [{ text: la.search.text }] },
    { k: "p", style: "Small", runs: [{ text: `Source: ${la.search.label}, ${la.search.href}` }] },
    { k: "p", style: "Small", runs: [{ text: la.disclaimer }] },
  ];
  return makeDocx({ title: la.title, header: "Free resource · Get more bookings", footer: `${la.site} · ${la.title} · v${la.version} · Free to use for your own properties. Please don't resell.`, blocks, accent: ACCENT });
}

function areaBlocks(a: la.Area): Block[] {
  return [
    { k: "p", style: "Heading1", runs: [{ text: a.title }] },
    ...(a.note ? [{ k: "p", style: "Small", runs: [{ text: a.note }] } as Block] : []),
    { k: "table", widths: [7464, 1200, 1200], head: la.resultHead, rows: a.checks.map((c) => [c, "", ""]) },
  ];
}

export const resultValues = ["Yes", "To fix"];

export function auditXlsx(): Uint8Array {
  const checks = la.allChecks();
  const head = ["Area", "Check", "Result", "Fix to make", "Done"];
  return makeWorkbook([
    {
      name: "Listing audit",
      rows: [head, ...checks.map((c) => [c.area, c.text, "", "", ""])],
      widths: [26, 90, 12, 40, 10],
      header: true,
      lists: [
        { col: 2, values: resultValues },
        { col: 4, values: ["Y", "N"] },
      ],
    },
    {
      name: "Who it's for",
      rows: [la.whoHead, ...la.whoRows],
      widths: [32, 60, 10, 10],
      header: true,
      lists: [
        { col: 2, values: ["Y", "N"] },
        { col: 3, values: ["Y", "N"] },
      ],
    },
  ]);
}
