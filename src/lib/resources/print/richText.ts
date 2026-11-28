/**
 * The print template's "message box": wraps message text with placeholders in
 * bold navy on a tint highlight (bold as well as colour, so they still stand
 * out in black and white). Line breaks in the text are kept.
 */
import type { Item, Measure, RGB } from "@/lib/tools/print-layout";
import { splitPlaceholders } from "../templates";

type Tok = { text: string; ph: boolean };
export type RichLine = { toks: (Tok & { x: number; w: number })[] };

/** Blank lines (between paragraphs) take half a line, so messages stay compact. */
export const lineHeight = (l: RichLine, lh: number) => (l.toks.length ? lh : lh * 0.5);
export const richHeight = (lines: RichLine[], lh: number) => lines.reduce((a, l) => a + lineHeight(l, lh), 0);

export function richLines(measure: Measure, text: string, size: number, width: number): RichLine[] {
  const out: RichLine[] = [];
  const space = measure.width(" ", "helvetica", "normal", size);
  // Placeholders first (one can span several lines, e.g. "{Choose one: …}"), then split into lines.
  const paras: Tok[][] = [[]];
  for (const part of splitPlaceholders(text)) {
    part.text.split("\n").forEach((seg, i) => {
      if (i > 0) paras.push([]);
      if (seg) paras[paras.length - 1].push({ text: seg, ph: part.placeholder });
    });
  }
  for (const para of paras) {
    if (!para.some((t) => t.text.trim())) {
      out.push({ toks: [] });
      continue;
    }
    const words: Tok[] = para.flatMap((p) => p.text.split(/(?<= )/).filter(Boolean).map((w) => ({ text: w, ph: p.ph })));
    let line: RichLine = { toks: [] };
    let x = 0;
    for (const w of words) {
      const word = w.text.replace(/ $/, "");
      const ww = measure.width(word, "helvetica", w.ph ? "bold" : "normal", size);
      if (x > 0 && x + ww > width) {
        out.push(line);
        line = { toks: [] };
        x = 0;
      }
      line.toks.push({ text: word, ph: w.ph, x, w: ww });
      x += ww + (w.text.endsWith(" ") ? space : 0);
    }
    out.push(line);
  }
  return out;
}

export function drawRich(lines: RichLine[], x: number, y: number, size: number, lh: number, o: { ink: RGB; tint: RGB }): Item[] {
  const items: Item[] = [];
  let by = y;
  lines.forEach((l) => {
    l.toks.forEach((t, k) => {
      if (t.ph) {
        // Join the highlight with the next placeholder word on the same line.
        const next = l.toks[k + 1];
        const right = next?.ph ? next.x : t.x + t.w;
        items.push({ k: "rect", x: x + t.x - 1.2, y: by + 1.2, w: right - t.x + 2.4, h: size + 2.6, fill: o.tint, r: 1.5 });
      }
    });
    for (const t of l.toks) items.push({ k: "text", x: x + t.x, y: by + size + 0.6, text: t.text, font: "helvetica", style: t.ph ? "bold" : "normal", size, color: o.ink });
    by += lineHeight(l, lh);
  });
  return items;
}
