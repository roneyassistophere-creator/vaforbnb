/**
 * A small evaluator for the formulas the free-resource workbooks use (IF, OR,
 * SUM, SUMIF, COUNTIF, EDATE, TODAY, comparisons, + - * /, other-sheet and $ references), so tests can check the
 * exact formulas written into the files. Dates are Excel serial numbers.
 */
export type V = number | string;

/** Excel serial number for a date (days since 30 December 1899). */
export const serial = (iso: string) => Math.round((Date.parse(`${iso}T00:00:00Z`) - Date.UTC(1899, 11, 30)) / 86_400_000);
export const isoFromSerial = (n: number) => new Date(Date.UTC(1899, 11, 30) + n * 86_400_000).toISOString().slice(0, 10);

/** Excel's EDATE: the same day n months later (clamped to the month's last day). */
function edate(start: number, months: number): number {
  const d = new Date(Date.UTC(1899, 11, 30) + start * 86_400_000);
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + months;
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const out = Date.UTC(y, m, Math.min(d.getUTCDate(), last));
  return Math.round((out - Date.UTC(1899, 11, 30)) / 86_400_000);
}

export function evaluate(formula: string, cells: Record<string, V>, today = 0): V {
  // Sheet-qualified references ("Settings!$B$4") and absolute ($) references are read as plain ones ("Settings!B4").
  const clean = formula.replace(/\$/g, "");
  const toks = clean.match(/"[^"]*"|(?:[A-Za-z]+!)?[A-Z]+\d+:[A-Z]+\d+|(?:[A-Za-z]+!)?[A-Z]+\d+|[A-Z]+(?=\()|\d+(?:\.\d+)?|<=|>=|<>|[-+*/(),=<>]/g)!;
  let i = 0;
  const peek = () => toks[i];
  const take = () => toks[i++];
  const cell = (ref: string): V => cells[ref] ?? "";
  const num = (v: V) => (v === "" ? 0 : Number(v));
  const range = (r: string): V[] => {
    const [a0, b] = r.split(":");
    const sheet = a0.includes("!") ? a0.slice(0, a0.indexOf("!") + 1) : "";
    const a = a0.slice(sheet.length);
    const col = sheet + a.replace(/\d+/g, "");
    const from = Number(a.replace(/\D+/g, ""));
    const to = Number(b.replace(/\D+/g, ""));
    return Array.from({ length: to - from + 1 }, (_, k) => cell(`${col}${from + k}`));
  };
  function primary(): V | V[] {
    const t = take();
    if (t.startsWith('"')) return t.slice(1, -1);
    if (/^\d/.test(t)) return Number(t);
    if (t.includes(":")) return range(t);
    if (/^(?:[A-Za-z]+!)?[A-Z]+\d+$/.test(t)) return cell(t);
    if (t === "(") {
      const v = compare();
      take();
      return v;
    }
    if (t === "-") return -num(primary() as V);
    take(); // (
    const args: (V | V[])[] = [];
    while (peek() !== ")") {
      args.push(compare());
      if (peek() === ",") take();
    }
    take(); // )
    switch (t) {
      case "IF":
        return (args[0] ? args[1] : (args[2] ?? 0)) as V;
      case "OR":
        return args.some(Boolean) ? 1 : 0;
      case "SUM":
        return (args.flat() as V[]).reduce<number>((a, b) => a + (typeof b === "number" ? b : 0), 0);
      case "SUMIF": {
        const crit = args[0] as V[];
        const vals = args[2] as V[];
        return crit.reduce<number>((a, c, k) => a + (c === args[1] && typeof vals[k] === "number" ? (vals[k] as number) : 0), 0);
      }
      case "COUNTIF":
        return (args[0] as V[]).filter((c) => c === args[1]).length;
      case "EDATE":
        return edate(num(args[0] as V), num(args[1] as V));
      case "TODAY":
        return today;
      default:
        throw new Error(`Unknown function ${t}`);
    }
  }
  function term(): V | V[] {
    let v = primary();
    while (peek() === "*" || peek() === "/") {
      const op = take();
      const r = primary();
      v = op === "*" ? num(v as V) * num(r as V) : num(v as V) / num(r as V);
    }
    return v;
  }
  function additive(): V | V[] {
    let v = term();
    while (peek() === "+" || peek() === "-") {
      const op = take();
      const r = term();
      v = op === "+" ? num(v as V) + num(r as V) : num(v as V) - num(r as V);
    }
    return v;
  }
  function compare(): V | V[] {
    const l = additive();
    const op = peek();
    if (op === "=" || op === "<" || op === ">" || op === "<>" || op === "<=" || op === ">=") {
      take();
      const r = additive() as V;
      const a = l as V;
      if (op === "=") return a === r ? 1 : 0;
      if (op === "<>") return a !== r ? 1 : 0;
      const [x, y] = [num(a), num(r)];
      return (op === "<" ? x < y : op === ">" ? x > y : op === "<=" ? x <= y : x >= y) ? 1 : 0;
    }
    return l;
  }
  return compare() as V;
}
