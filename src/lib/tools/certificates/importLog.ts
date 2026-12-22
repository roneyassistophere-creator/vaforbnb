/**
 * "Import from your log": read the Certificate and renewal log's Certificates
 * tab (saved as CSV, or rows copied and pasted) and turn each row into a
 * reminder. Everything runs on the device; nothing is uploaded.
 *
 * Columns are found by header name (case-insensitive, "(optional)" ignored):
 * Property, Item, Last done or issued, Due date on document, Interval used
 * (months), Next due. Due date = Next due if it's a date; otherwise Due date
 * on document; otherwise Last done or issued + Interval used (months). Rows
 * with none of these are listed as "Needs a date".
 */
import { addMonths, isValidDate } from "../dates";
import { blankProperty, newId } from "./store";
import type { ItemKey, PropertyData, Store } from "./types";

export const MAX_IMPORT_ROWS = 500;

const COLS = {
  property: "property",
  item: "item",
  last: "last done or issued",
  document: "due date on document",
  interval: "interval used (months)",
  next: "next due",
} as const;
type Col = keyof typeof COLS;
const DATE_COLS: Col[] = ["next", "document", "last"];
export const columnLabels: Record<Col, string> = { property: "Property", item: "Item", last: "Last done or issued", document: "Due date on document", interval: "Interval used (months)", next: "Next due" };

export type ImportedRow = { row: number; property: string; item: string; due: string; from: "next" | "document" | "interval"; last: string | null; title: string };
export type ImportResult = {
  rows: ImportedRow[];
  /** "Needs a date: [Item], [Property]". */
  needsDate: { row: number; item: string; property: string; text: string }[];
  /** Rows rejected for a date we can't read, each naming the row. */
  errors: { row: number; text: string }[];
  /** Set when the text can't be read as the log at all. */
  problem: string | null;
};

const norm = (h: string) => h.toLowerCase().replace(/\(optional\)/g, "").replace(/\s+/g, " ").trim();

/** Split CSV or tab-separated text into rows of cells (handles quoted cells, "" inside quotes and CRLF). */
export function splitTable(text: string, sep: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const endCell = () => {
    row.push(cell);
    cell = "";
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"' && cell === "") quoted = true;
    else if (ch === sep) endCell();
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      endCell();
      rows.push(row);
      row = [];
    } else cell += ch;
  }
  if (cell !== "" || row.length) {
    endCell();
    rows.push(row);
  }
  return rows;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const FULL_MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const iso = (y: number, m: number, d: number) => {
  const s = `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return isValidDate(s) ? s : null;
};

/**
 * A date cell: "" → null; a UK date (dd/mm/yyyy), an ISO date (yyyy-mm-dd) or the
 * workbook's own display style ("20 Dec 2025") → YYYY-MM-DD; anything else → "invalid".
 */
export function parseLogDate(raw: string): string | null | "invalid" {
  const s = raw.trim();
  if (!s) return null;
  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (m) return iso(+m[1], +m[2], +m[3]) ?? "invalid";
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
  if (m) return iso(+m[3], +m[2], +m[1]) ?? "invalid";
  m = /^(\d{1,2}) ([A-Za-z]+) (\d{4})$/.exec(s);
  if (m) {
    const word = m[2].toLowerCase();
    const i = MONTHS.indexOf(word) >= 0 ? MONTHS.indexOf(word) : FULL_MONTHS.indexOf(word) >= 0 ? FULL_MONTHS.indexOf(word) : word === "sept" ? 8 : -1;
    if (i >= 0) return iso(+m[3], i + 1, +m[1]) ?? "invalid";
  }
  return "invalid";
}

function findHeader(rows: string[][]): { at: number; cols: Partial<Record<Col, number>> } | null {
  for (let r = 0; r < Math.min(rows.length, 30); r++) {
    const cells = rows[r].map(norm);
    const cols: Partial<Record<Col, number>> = {};
    for (const k of Object.keys(COLS) as Col[]) {
      const i = cells.indexOf(COLS[k]);
      if (i >= 0) cols[k] = i;
    }
    if (cols.property !== undefined && cols.item !== undefined) return { at: r, cols };
  }
  return null;
}

/** Read the pasted or uploaded text. */
export function parseLog(text: string): ImportResult {
  const out: ImportResult = { rows: [], needsDate: [], errors: [], problem: null };
  const clean = text.replace(/^\uFEFF/, "");
  if (!clean.trim()) return { ...out, problem: "There's nothing to import yet. Choose your CSV file or paste your rows." };
  const firstLines = clean.split(/\r?\n/, 30).join("\n");
  const seps = ["\t", ",", ";"].sort((a, b) => firstLines.split(b).length - firstLines.split(a).length);
  let table: string[][] = [];
  let header: ReturnType<typeof findHeader> = null;
  for (const sep of seps) {
    table = splitTable(clean, sep);
    header = findHeader(table);
    if (header) break;
  }
  if (!header) return { ...out, problem: "We couldn't find the Property and Item columns. Include the header row from your Certificates tab (Property, Item, Last done or issued, Next due…)." };
  const { at, cols } = header;
  if (cols.next === undefined && cols.document === undefined && (cols.last === undefined || cols.interval === undefined))
    return { ...out, problem: "We couldn't find the date columns. Include “Next due”, or “Last done or issued” and “Interval used (months)”, from your Certificates tab." };

  const data = table.slice(at + 1);
  if (data.length > MAX_IMPORT_ROWS) return { ...out, problem: `That's more than ${MAX_IMPORT_ROWS} rows. Import fewer rows at a time.` };
  data.forEach((cells, k) => {
    const row = at + k + 2; // the row number in the spreadsheet (header row + 1, counted from 1)
    const get = (c: Col) => (cols[c] === undefined ? "" : (cells[cols[c]!] ?? "").trim());
    const item = get("item").slice(0, 80);
    const property = get("property").slice(0, 60) || "My property";
    if (!item) return; // empty rows (the log's unused formula rows)
    const dates: Partial<Record<Col, string | null>> = {};
    for (const c of DATE_COLS) {
      const raw = get(c);
      const d = parseLogDate(raw);
      if (d === "invalid") {
        out.errors.push({ row, text: `Row ${row} (${item}, ${property}): “${raw}” in “${columnLabels[c]}” isn't a date we can read. Use dd/mm/yyyy or yyyy-mm-dd, then import again.` });
        return;
      }
      dates[c] = d;
    }
    const n = Number(get("interval"));
    const interval = get("interval") !== "" && Number.isInteger(n) && n >= 1 && n <= 600 ? n : null;
    const due = dates.next ?? dates.document ?? (dates.last && interval ? addMonths(dates.last, interval) : null);
    const from = dates.next ? "next" : dates.document ? "document" : "interval";
    if (!due) {
      out.needsDate.push({ row, item, property, text: `Needs a date: ${item}, ${property}` });
      return;
    }
    out.rows.push({ row, property, item, due, from, last: dates.last ?? null, title: `${item} · ${property}` });
  });
  return out;
}

/** Log items that are one of the tool's own checks (the imported due date fills that check's card). */
export const builtInForItem: Record<string, ItemKey> = {
  "gas safety record": "gas",
  "electrical installation report (eicr)": "eicr",
  "portable appliance testing (pat)": "pat",
  "fire risk assessment review": "fra",
  "legionella risk assessment review": "legionella",
  "holiday let insurance": "insurance",
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item";

/**
 * Add imported rows to the store: each property is matched by name (or added),
 * built-in checks get the log's due date (and last done date), and other items
 * become the host's own fixed-date reminders (re-importing updates them).
 */
export function importIntoStore(s: Store, rows: ImportedRow[], today: string): Store {
  let properties = [...s.properties];
  let firstId: string | null = null;
  for (const r of rows) {
    const key = r.property.toLowerCase();
    let p = properties.find((x) => !x.example && x.name.trim().toLowerCase() === key);
    if (!p) {
      p = { ...blankProperty(newId("p"), r.property), hasGas: false };
      properties = [...properties.filter((x) => !(x.id === "my-property" && !x.example && isBlank(x))), p];
    }
    const id = p.id;
    firstId ??= id;
    const builtIn = builtInForItem[r.item.toLowerCase()];
    const next: PropertyData = { ...p, dates: { ...p.dates }, logDue: { ...p.logDue }, custom: [...p.custom] };
    if (builtIn) {
      next.logDue![builtIn] = r.due;
      if (builtIn === "insurance") next.dates.insurance = r.due;
      else if (r.last && r.last <= today) next.dates[builtIn] = r.last;
      if (builtIn === "gas") next.hasGas = true;
    } else {
      const cid = `log-${slug(r.item)}`;
      const c = { id: cid, name: r.item, mode: "fixed" as const, due: r.due };
      const at = next.custom.findIndex((x) => x.id === cid || x.name.toLowerCase() === r.item.toLowerCase());
      if (at >= 0) next.custom[at] = { ...c, id: next.custom[at].id };
      else next.custom.push(c);
    }
    properties = properties.map((x) => (x.id === id ? next : x));
  }
  const multiple = properties.filter((p) => !p.example).length > 1;
  return { ...s, properties, activePropertyId: firstId ?? s.activePropertyId, settings: { ...s.settings, ...(multiple ? { scope: "all" as const } : {}) } };
}

/** The untouched starting property ("My property" with nothing entered). */
const isBlank = (p: PropertyData) => !Object.keys(p.dates).length && !p.custom.length && !p.eicrNext && !p.gasPrevDue && !Object.keys(p.logDue ?? {}).length;
