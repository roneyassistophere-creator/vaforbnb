/**
 * Excel (.xlsx) writer for the editable versions of free resources: several
 * sheets, formulas, a £ currency format, drop-down lists and a tint on cells
 * below 0. Plain Office Open XML in a zip; no library needed.
 */
import { makeZip } from "../zip";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const enc = (s: string) => new TextEncoder().encode(s);
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

export const colName = (i: number) => (i < 26 ? String.fromCharCode(65 + i) : String.fromCharCode(64 + Math.floor(i / 26)) + String.fromCharCode(65 + (i % 26)));

/** Cell styles: 0 plain, 1 header, 2 £ currency, 3 bold, 4 wrapped text, 5 date (1 Jun 2026), 6 percent, 7 bold £ currency, 8 time (14:30), 9 number with 2 decimals (2.58). */
export const S = { plain: 0, header: 1, money: 2, bold: 3, wrap: 4, date: 5, percent: 6, moneyBold: 7, time: 8, hours: 9 } as const;

/** A cell: text, a number, or a formula (Excel syntax, no leading "="). */
export type Cell = string | number | null | { f: string; s?: number } | { v: string | number; s?: number };

export type SheetSpec = {
  name: string;
  rows: Cell[][];
  widths: number[];
  /** Style the first row as a header, freeze it and add a filter. */
  header?: boolean;
  /** Drop-down lists on a column, from row 2 to `rows`. */
  lists?: { col: number; values: string[]; rows?: number }[];
  /** Tint cells in a column when their value is below 0 (rows 2 to `rows`). */
  negativeTint?: { col: number; rows: number }[];
  /** Tint cells in a column whose value equals a text, e.g. "Overdue" (rows 2 to `rows`). */
  textTint?: { col: number; rows: number; equals: string }[];
  /** A style for a whole column (for example £ on a cost column), so typed values pick it up. */
  colStyles?: Record<number, number>;
};

/**
 * Functions added to Excel after 2007 must be stored with the "_xlfn." prefix
 * (Excel shows them without it). Unprefixed, Excel silently drops the formula
 * when it opens the file. Formulas are written plainly and prefixed here.
 */
export const FUTURE_FUNCTIONS = ["MINIFS", "MAXIFS", "IFS", "SWITCH", "IFNA", "XLOOKUP", "TEXTJOIN", "CONCAT", "DAYS", "ISOWEEKNUM", "FILTER", "SORT", "UNIQUE", "SEQUENCE", "LET"];
const futureRe = new RegExp(`(?<![A-Za-z0-9_.])(${FUTURE_FUNCTIONS.join("|")})\\(`, "g");
export const fileFormula = (f: string) => f.replace(futureRe, "_xlfn.$1(");

function cellXml(c: Cell, r: number, col: number, header: boolean): string {
  const ref = `${colName(col)}${r}`;
  if (c === null || c === "") return "";
  if (typeof c === "string") return `<c r="${ref}" t="inlineStr"${header && r === 1 ? ` s="${S.header}"` : ""}><is><t xml:space="preserve">${esc(c)}</t></is></c>`;
  if (typeof c === "number") return `<c r="${ref}"><v>${c}</v></c>`;
  const s = c.s ? ` s="${c.s}"` : "";
  if ("f" in c) return `<c r="${ref}"${s}><f>${esc(fileFormula(c.f))}</f></c>`;
  return typeof c.v === "number" ? `<c r="${ref}"${s}><v>${c.v}</v></c>` : `<c r="${ref}" t="inlineStr"${s}><is><t xml:space="preserve">${esc(c.v)}</t></is></c>`;
}

const lastCol = (sh: SheetSpec) => colName(Math.max(...sh.rows.map((r) => r.length)) - 1);

function sheetXml(sh: SheetSpec): string {
  const rows = sh.rows.map((r, i) => `<row r="${i + 1}">${r.map((c, j) => cellXml(c, i + 1, j, !!sh.header)).join("")}</row>`).join("");
  const view = sh.header ? '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' : '<sheetViews><sheetView workbookViewId="0"/></sheetViews>';
  const cols = `<cols>${sh.widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"${sh.colStyles?.[i] ? ` style="${sh.colStyles[i]}"` : ""}/>`).join("")}</cols>`;
  const filter = sh.header ? `<autoFilter ref="A1:${lastCol(sh)}${sh.rows.length}"/>` : "";
  const neg = (sh.negativeTint ?? []).map((t) => ({ col: t.col, rows: t.rows, op: "lessThan", formula: "0" }));
  const txt = (sh.textTint ?? []).map((t) => ({ col: t.col, rows: t.rows, op: "equal", formula: esc(`"${t.equals}"`) }));
  const cf = [...neg, ...txt].map((t, k) => `<conditionalFormatting sqref="${colName(t.col)}2:${colName(t.col)}${t.rows}"><cfRule type="cellIs" dxfId="0" priority="${k + 1}" operator="${t.op}"><formula>${t.formula}</formula></cfRule></conditionalFormatting>`).join("");
  const dv = sh.lists?.length
    ? `<dataValidations count="${sh.lists.length}">${sh.lists.map((l) => `<dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="${colName(l.col)}2:${colName(l.col)}${l.rows ?? 500}"><formula1>"${l.values.join(",")}"</formula1></dataValidation>`).join("")}</dataValidations>`
    : "";
  return `${XML}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${view}${cols}<sheetData>${rows}</sheetData>${filter}${cf}${dv}</worksheet>`;
}

const STYLES = `${XML}<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="3"><numFmt numFmtId="164" formatCode="&quot;£&quot;#,##0.00"/><numFmt numFmtId="165" formatCode="d mmm yyyy"/><numFmt numFmtId="166" formatCode="hh:mm"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF5B3FA0"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="10"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="9" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="164" fontId="2" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/><xf numFmtId="166" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="2" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles><dxfs count="1"><dxf><font><b/><color rgb="FF8E2729"/></font><fill><patternFill patternType="solid"><bgColor rgb="FFFDECEC"/></patternFill></fill></dxf></dxfs></styleSheet>`;

export function makeWorkbook(sheets: SheetSpec[]): Uint8Array {
  const filterNames = sheets.map((sh, i) => (sh.header ? `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${esc(sh.name)}'!$A$1:$${lastCol(sh)}$${sh.rows.length}</definedName>` : "")).join("");
  const sheetOverrides = sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("");
  const sheetRels = sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("");
  return makeZip([
    { name: "[Content_Types].xml", data: enc(`${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheetOverrides}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`) },
    { name: "_rels/.rels", data: enc(`${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`) },
    // fullCalcOnLoad: Excel and Numbers work out every formula when the file opens.
    { name: "xl/workbook.xml", data: enc(`${XML}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((sh, i) => `<sheet name="${esc(sh.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets>${filterNames ? `<definedNames>${filterNames}</definedNames>` : ""}<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`) },
    { name: "xl/_rels/workbook.xml.rels", data: enc(`${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheetRels}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`) },
    ...sheets.map((sh, i) => ({ name: `xl/worksheets/sheet${i + 1}.xml`, data: enc(sheetXml(sh)) })),
    { name: "xl/styles.xml", data: enc(STYLES) },
  ]);
}
