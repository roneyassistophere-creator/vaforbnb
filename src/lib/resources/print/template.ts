/**
 * The Free resources print template (A4): brand header and footer, section
 * headings, tick-box task rows with icons, tables, fill-in fields, panels.
 * Built on the shared print layout, so the same Doc renders to PDF and to the
 * SVG used for the preview images. Units are PDF points; y grows downwards.
 */
import { PAGE, type Doc, type Item, type Measure, type Page, type RGB } from "@/lib/tools/print-layout";

export const C = {
  ink: [20, 33, 43] as RGB,
  body: [66, 66, 69] as RGB,
  muted: [110, 110, 115] as RGB,
  line: [210, 210, 215] as RGB,
  hair: [226, 226, 230] as RGB,
  cream: [245, 245, 247] as RGB,
  coral: [240, 89, 90] as RGB,
  white: [255, 255, 255] as RGB,
};

export type IconKey = "camera" | "shield" | "star" | "calendar";

/** Stay legal labels. LAW = navy fill; SCOTLAND LICENCE = navy outline; GOOD PRACTICE = grey outline (readable in black and white). */
export type BadgeKind = "law" | "scot" | "good";
export type Badge = { k: BadgeKind; note?: string };
export const badgeText: Record<BadgeKind, string> = { law: "LAW", scot: "SCOTLAND LICENCE", good: "GOOD PRACTICE" };
export type Task = { text: string; icon?: IconKey };
export type Section = { title: string; note?: string; tasks: Task[] };

export const T = { title: 22, sub: 11, h: 12.5, body: 9.5, small: 8, tiny: 7 };
export const M = { x: 36, top: 66, bottom: 46 };
export const W = PAGE.A4.w - M.x * 2;
export const BOTTOM = PAGE.A4.h - M.bottom;

/** Thrown when content doesn't fit its page: the files are never written half-laid-out. */
export class Overflow extends Error {}

export class Sheet {
  pages: Page[] = [];
  constructor(
    public measure: Measure,
    public info: { title: string; job: string; accent: RGB; version: string; site: string; footerNote?: string; /** The small line on bare pages (default: "House rules from VA for BnB"). */ bareNote?: string },
  ) {}

  get page() {
    return this.pages[this.pages.length - 1];
  }
  add(...items: Item[]) {
    this.page.items.push(...items);
  }

  /** A new page with the brand header (or a bare page, e.g. a printable sign). Returns the y where content starts. */
  newPage(o: { bare?: boolean } = {}): number {
    if (o.bare) {
      this.pages.push({ items: [], tags: ["bare"] });
      return 40;
    }
    this.pages.push({ items: [] });
    const a = this.info.accent;
    this.add(
      { k: "rect", x: 0, y: 0, w: PAGE.A4.w, h: 6, fill: a },
      { k: "text", x: M.x, y: 32, text: "VA for BnB", font: "helvetica", style: "bold", size: 13, color: C.ink },
      { k: "rect", x: M.x + this.measure.width("VA for BnB", "helvetica", "bold", 13) + 3, y: 27.5, w: 4.5, h: 4.5, fill: C.coral, r: 2.25 },
      { k: "text", x: M.x + W, y: 31, text: `Free resource · ${this.info.job}`, font: "helvetica", style: "bold", size: T.small, color: a, align: "right" },
      { k: "line", x1: M.x, y1: 44, x2: M.x + W, y2: 44, color: C.hair, width: 0.8 },
    );
    return M.top;
  }

  /** Footers go on last, once the page count is known. */
  finish(): Doc {
    const n = this.pages.length;
    this.pages.forEach((p, i) => {
      if (p.tags?.includes("bare")) {
        // A printable sign: only a small VA for BnB line.
        p.items.push({ k: "text", x: PAGE.A4.w / 2, y: PAGE.A4.h - 22, text: `${this.info.bareNote ?? "House rules from VA for BnB"} · ${this.info.site}`, font: "helvetica", style: "normal", size: T.tiny, color: C.muted, align: "center" });
        return;
      }
      p.items.push(
        { k: "line", x1: M.x, y1: PAGE.A4.h - 32, x2: M.x + W, y2: PAGE.A4.h - 32, color: C.hair, width: 0.6 },
        { k: "text", x: M.x, y: PAGE.A4.h - 20, text: this.info.footerNote ? `${this.info.site} · ${this.info.footerNote}` : `${this.info.site} · Free to use for your own properties. Please don't resell.`, font: "helvetica", style: "normal", size: T.tiny, color: C.muted },
        { k: "text", x: M.x + W, y: PAGE.A4.h - 20, text: `${this.info.title} · v${this.info.version} · Page ${i + 1} of ${n}`, font: "helvetica", style: "normal", size: T.tiny, color: C.muted, align: "right" },
      );
    });
    return { size: PAGE.A4, pages: this.pages };
  }

  check(y: number, where: string) {
    if (y > BOTTOM + 0.5) throw new Overflow(`${where} runs past the bottom of page ${this.pages.length} (${Math.round(y)} > ${Math.round(BOTTOM)}).`);
  }

  text(x: number, y: number, w: number, text: string, o: { size?: number; bold?: boolean; color?: RGB; lh?: number; align?: "left" | "center" | "right" } = {}): number {
    const size = o.size ?? T.body;
    const lh = size * (o.lh ?? 1.32);
    const lines = this.measure.lines(text, "helvetica", o.bold ? "bold" : "normal", size, w);
    lines.forEach((l, i) => this.add({ k: "text", x: o.align === "right" ? x + w : o.align === "center" ? x + w / 2 : x, y: y + size + i * lh, text: l, font: "helvetica", style: o.bold ? "bold" : "normal", size, color: o.color ?? C.ink, align: o.align }));
    return y + lines.length * lh;
  }

  box(x: number, y: number, s = 9.5) {
    this.add({ k: "rect", x, y, w: s, h: s, stroke: C.ink, lineWidth: 0.9, r: 1.6 });
  }

  icon(name: IconKey, x: number, y: number, size = 11) {
    this.add({ k: "icon", x, y, size, name, color: name === "shield" || name === "calendar" ? C.ink : this.info.accent });
  }

  /** One label badge; returns its width. */
  badge(kind: BadgeKind, x: number, y: number, size = 6.4): number {
    const text = badgeText[kind];
    const w = this.measure.width(text, "helvetica", "bold", size) + 8;
    const h = size + 5;
    if (kind === "law") this.add({ k: "rect", x, y, w, h, fill: C.ink, r: 2 });
    else this.add({ k: "rect", x, y, w, h, stroke: kind === "scot" ? C.ink : [161, 161, 166], lineWidth: kind === "scot" ? 0.9 : 0.7, r: 2 });
    this.add({ k: "text", x: x + 4, y: y + size + 1.6, text, font: "helvetica", style: "bold", size, color: kind === "law" ? C.white : kind === "scot" ? C.ink : C.muted });
    return w;
  }

  /** Badges stacked in a right-hand column, each with its note under it. Returns the bottom y. */
  badges(list: Badge[], x: number, y: number, w: number): number {
    let yy = y;
    for (const b of list) {
      this.badge(b.k, x, yy);
      yy += 13;
      if (b.note) {
        const lines = this.measure.lines(b.note, "helvetica", "normal", T.tiny, w);
        lines.forEach((l, i) => this.add({ k: "text", x, y: yy + 5.6 + i * 8.4, text: l, font: "helvetica", style: "normal", size: T.tiny, color: C.muted }));
        yy += lines.length * 8.4 + 1.5;
      }
      yy += 1.5;
    }
    return yy;
  }

  /** A task with label badges in a right column: box · icon · text · badges. */
  labelled(x: number, y: number, w: number, t: Task & { badges: Badge[] }, col = 132): number {
    const tx = x + 30;
    const textW = w - 30 - col - 10;
    const lines = this.measure.lines(t.text, "helvetica", "normal", T.body, textW);
    this.box(x, y + 1.6);
    if (t.icon) this.icon(t.icon, x + 14.5, y + 0.8);
    lines.forEach((l, i) => this.add({ k: "text", x: tx, y: y + 9 + i * 12.4, text: l, font: "helvetica", style: "normal", size: T.body, color: C.ink }));
    const bEnd = this.badges(t.badges, x + w - col, y + 0.5, col);
    const end = Math.max(y + lines.length * 12.4 + 4.6, bEnd + 2);
    this.add({ k: "line", x1: tx, y1: end - 1.8, x2: x + w, y2: end - 1.8, color: C.hair, width: 0.5 });
    return end;
  }

  /** Section heading with an accent bar and an optional note ("Repeat for each bedroom"). */
  heading(x: number, y: number, w: number, s: Pick<Section, "title" | "note">): number {
    this.add({ k: "rect", x, y: y + 2, w: 3.5, h: 12, fill: this.info.accent, r: 1 });
    this.add({ k: "text", x: x + 9, y: y + 12.5, text: s.title, font: "helvetica", style: "bold", size: T.h, color: C.ink });
    if (s.note) this.add({ k: "text", x: x + w, y: y + 12, text: s.note, font: "helvetica", style: "bold", size: T.small, color: C.muted, align: "right" });
    return y + 21;
  }

  /** One tick-box task: box, icon slot (always reserved so the text lines up), wrapped text, hairline. */
  task(x: number, y: number, w: number, t: Task): number {
    const tx = x + 30;
    const lines = this.measure.lines(t.text, "helvetica", "normal", T.body, w - 30);
    this.box(x, y + 1.6);
    if (t.icon) this.icon(t.icon, x + 14.5, y + 0.8);
    lines.forEach((l, i) => this.add({ k: "text", x: tx, y: y + 9 + i * 12.4, text: l, font: "helvetica", style: "normal", size: T.body, color: C.ink }));
    const end = y + lines.length * 12.4 + 4.6;
    this.add({ k: "line", x1: tx, y1: end - 1.8, x2: x + w, y2: end - 1.8, color: C.hair, width: 0.5 });
    return end;
  }

  section(x: number, y: number, w: number, s: Section): number {
    let yy = this.heading(x, y, w, s);
    for (const t of s.tasks) yy = this.task(x, yy, w, t);
    return yy + 9;
  }

  /** A labelled writing line ("Property ________"). */
  field(x: number, y: number, w: number, label: string, lines = 1, gap = 17): number {
    this.add({ k: "text", x, y: y + 8, text: label, font: "helvetica", style: "bold", size: T.small, color: C.muted });
    let yy = y + 12;
    for (let i = 0; i < lines; i++) {
      yy += gap;
      this.add({ k: "line", x1: x, y1: yy, x2: x + w, y2: yy, color: C.line, width: 0.7 });
    }
    return yy + 6;
  }

  /** A simple table: header row, then rows; `ticks` columns get a centred tick box. */
  table(x: number, y: number, widths: number[], head: string[], rows: string[][], o: { ticks?: number[]; writeIn?: number[]; size?: number; minRow?: number; pad?: number; /** Left-align every column (for sentences). */ left?: boolean } = {}): number {
    const size = o.size ?? T.body;
    const total = widths.reduce((a, b) => a + b, 0);
    let cx = x;
    // Header cells wrap, so long column names never run into each other.
    const headLines = head.map((h, i) => this.measure.lines(h, "helvetica", "bold", T.small, widths[i] - 8));
    const hh = Math.max(17, Math.max(...headLines.map((l) => l.length)) * 9.6 + 7.5);
    this.add({ k: "rect", x, y, w: total, h: hh, fill: C.cream, r: 2 });
    headLines.forEach((lines, i) => {
      lines.forEach((l, j) => this.add({ k: "text", x: i === 0 || o.left ? cx + 6 : cx + widths[i] / 2, y: y + 11.5 + j * 9.6, text: l, font: "helvetica", style: "bold", size: T.small, color: C.ink, align: i === 0 || o.left ? "left" : "center" }));
      cx += widths[i];
    });
    let yy = y + hh;
    for (const r of rows) {
      const lines = this.measure.lines(r[0], "helvetica", "normal", size, widths[0] - 12);
      const most = o.left ? Math.max(lines.length, ...r.slice(1).map((c, i) => (c ? this.measure.lines(c, "helvetica", "normal", size, widths[i + 1] - 12).length : 1))) : lines.length;
      const h = Math.max(o.minRow ?? 17, most * size * 1.3 + (o.pad ?? 7));
      lines.forEach((l, i) => this.add({ k: "text", x: x + 6, y: yy + size + 3 + i * size * 1.3, text: l, font: "helvetica", style: "normal", size, color: C.ink }));
      if (o.writeIn?.includes(0) && !r[0]) this.add({ k: "line", x1: x + 6, y1: yy + h - 5, x2: x + widths[0] - 8, y2: yy + h - 5, color: C.line, width: 0.6 });
      cx = x + widths[0];
      for (let i = 1; i < widths.length; i++) {
        if (o.ticks?.includes(i)) this.box(cx + widths[i] / 2 - 4.75, yy + (h - 9.5) / 2);
        else if (o.writeIn?.includes(i)) this.add({ k: "line", x1: cx + 8, y1: yy + h - 5, x2: cx + widths[i] - 8, y2: yy + h - 5, color: C.line, width: 0.6 });
        else if (r[i] && o.left) this.measure.lines(r[i], "helvetica", "normal", size, widths[i] - 12).forEach((l, j) => this.add({ k: "text", x: cx + 6, y: yy + size + 3 + j * size * 1.3, text: l, font: "helvetica", style: "normal", size, color: C.body }));
        else if (r[i]) this.add({ k: "text", x: cx + widths[i] / 2, y: yy + size + 3, text: r[i], font: "helvetica", style: "normal", size, color: C.body, align: "center" });
        cx += widths[i];
      }
      yy += h;
      this.add({ k: "line", x1: x, y1: yy, x2: x + total, y2: yy, color: C.hair, width: 0.5 });
    }
    return yy + 10;
  }
}

/** All text on a page joined, for checks ("every task appears once"). */
export const pageWords = (p: Page) =>
  p.items
    .filter((i): i is Extract<Item, { k: "text" }> => i.k === "text")
    .map((i) => i.text)
    .join(" ")
    .replace(/\s+/g, " ");
