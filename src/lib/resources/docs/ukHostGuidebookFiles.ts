/**
 * UK host guidebook: the PDF guidebook (cover, contents with clickable page
 * numbers, one chapter per page or two, a last page with the next steps and
 * the launch plan) and the editable "My launch plan" (Word). Rules come from
 * their Rules Hub cards; tool and resource addresses print only when live.
 */
import QRCode from "qrcode";
import { PAGE, type Doc, type Measure, type RGB } from "@/lib/tools/print-layout";
import { serviceById, serviceHref } from "@/content/services";
import { linksFor, summaryLine } from "../guide";
import { makeDocx } from "../print/office";
import { BOTTOM, C, M, Sheet, T, W } from "../print/template";
import { findCard } from "../rulesLink";
import type { GuideItem } from "../types";
import * as hg from "./ukHostGuidebook";

const coral: RGB = C.coral;
const TINT: RGB = [253, 236, 236];
const violet: RGB = [91, 63, 160];
/** Body text size for chapters (11pt reads comfortably in print). */
const BODY = 11;
const BLH = BODY * 1.34;

const qrModules = (text: string) => {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => !!q.modules.get(r, c)));
};
const web = (path: string) => `${hg.site}${path}`;
const url = (path: string) => `https://www.${hg.site}${path}`;

export type BuildInfo = { published: ReadonlySet<string>; updated: string };

/** The PDF and where each chapter starts (1-based page numbers). */
export function layoutWithPages(measure: Measure, info: BuildInfo): { doc: Doc; starts: number[] } {
  const s = new Sheet(measure, { title: "UK host guidebook", job: "Get more bookings", accent: coral, version: hg.version, site: hg.site, footerNote: "General guidance, not legal, tax or financial advice.", bareNote: "UK host guidebook from VA for BnB" });
  const x = M.x;
  let y = 0;
  let chapterTitle = "";

  /** Start a new page if `h` won't fit, with a "(continued)" label. */
  const ensure = (h: number) => {
    if (y + h <= BOTTOM) return;
    y = s.newPage();
    s.add({ k: "text", x, y: y + 9, text: `${chapterTitle} (continued)`, font: "helvetica", style: "bold", size: T.small, color: C.muted });
    y += 18;
  };
  const para = (t: string, o: { size?: number; bold?: boolean; color?: RGB; gap?: number; indent?: number } = {}) => {
    const size = o.size ?? BODY;
    const lines = measure.lines(t, "helvetica", o.bold ? "bold" : "normal", size, W - (o.indent ?? 0));
    ensure(lines.length * size * 1.34 + 2);
    y = s.text(x + (o.indent ?? 0), y, W - (o.indent ?? 0), t, { size, bold: o.bold, color: o.color }) + (o.gap ?? 8);
  };
  const steps = (items: string[]) => {
    items.forEach((t, i) => {
      const lines = measure.lines(t, "helvetica", "normal", BODY, W - 22);
      ensure(lines.length * BLH + 4);
      s.add({ k: "rect", x, y: y + 0.5, w: 15, h: 15, fill: coral, r: 7.5 });
      s.add({ k: "text", x: x + 7.5, y: y + 11, text: String(i + 1), font: "helvetica", style: "bold", size: T.small, color: C.white, align: "center" });
      y = s.text(x + 22, y + 1, W - 22, t, { size: BODY }) + 5;
    });
    y += 6;
  };
  const bullets = (items: string[], mark: "dot" | "tick" | "cross" = "dot", cx = x, cw = W) => {
    let yy = y;
    for (const t of items) {
      const lines = measure.lines(t, "helvetica", "normal", BODY, cw - 14);
      if (mark === "dot") s.add({ k: "rect", x: cx + 2, y: yy + 5, w: 4, h: 4, fill: coral, r: 2 });
      if (mark === "tick") s.add({ k: "line", x1: cx + 1, y1: yy + 6, x2: cx + 3.5, y2: yy + 8.5, color: C.ink, width: 1.2 }, { k: "line", x1: cx + 3.5, y1: yy + 8.5, x2: cx + 8, y2: yy + 3, color: C.ink, width: 1.2 });
      if (mark === "cross") s.add({ k: "line", x1: cx + 1.5, y1: yy + 3, x2: cx + 7, y2: yy + 8.5, color: coral, width: 1.2 }, { k: "line", x1: cx + 7, y1: yy + 3, x2: cx + 1.5, y2: yy + 8.5, color: coral, width: 1.2 });
      yy = s.text(cx + 14, yy, cw - 14, t, { size: BODY }) + 4;
      void lines;
    }
    return yy;
  };
  const height = (items: string[], cw: number) => items.reduce((a, t) => a + measure.lines(t, "helvetica", "normal", BODY, cw - 14).length * BLH + 4, 0);

  const ruleCard = (anchor: string) => {
    const c = findCard(anchor);
    if (!c) throw new Error(`No Rules Hub card #${anchor}.`);
    const line = summaryLine(c);
    const ql = measure.lines(c.q, "helvetica", "bold", T.body, W - 20);
    const sl = measure.lines(line, "helvetica", "normal", T.small + 0.5, W - 20);
    const h = 14 + ql.length * 12 + sl.length * 10.6 + 14;
    ensure(h + 4);
    s.add({ k: "rect", x, y, w: W, h, stroke: C.line, lineWidth: 0.7, r: 5 });
    s.add({ k: "text", x: x + 10, y: y + 11, text: `${c.status} · ${c.where}`, font: "helvetica", style: "bold", size: T.tiny + 0.5, color: violet });
    let yy = y + 14;
    ql.forEach((l) => (s.add({ k: "text", x: x + 10, y: yy + 9, text: l, font: "helvetica", style: "bold", size: T.body, color: C.ink }), (yy += 12)));
    sl.forEach((l) => (s.add({ k: "text", x: x + 10, y: yy + 8, text: l, font: "helvetica", style: "normal", size: T.small + 0.5, color: C.body }), (yy += 10.6)));
    const addr = web(`/uk-short-let-rules#${c.anchor}`);
    s.add({ k: "text", x: x + 10, y: yy + 9, text: `Checked ${hg.rulesChecked} · ${addr}`, font: "helvetica", style: "normal", size: T.tiny + 0.5, color: C.muted });
    s.add({ k: "link", x: x + 10, y: yy, w: W - 20, h: 11, url: url(`/uk-short-let-rules#${c.anchor}`) });
    y += h + 4;
  };

  const toolsBox = (item: GuideItem) => {
    const links = linksFor(item, info.published);
    const rows = links.map((l) => ({ label: l.label, addr: l.href ? web(l.href) : "(coming soon)", href: l.href }));
    const main = links.find((l) => l.href && l.kind === "tool") ?? links.find((l) => l.href);
    const tx = main ? x + 70 : x + 12;
    const h = Math.max(main ? 66 : 0, 24 + rows.length * 13 + 6);
    ensure(h + 8);
    s.add({ k: "rect", x, y, w: W, h, fill: C.cream, r: 8 });
    if (main?.href) {
      s.add({ k: "rect", x: x + 8, y: y + 8, w: 50, h: 50, fill: C.white, r: 3 });
      s.add({ k: "qr", x: x + 10, y: y + 10, size: 46, modules: qrModules(url(main.href)), color: C.ink });
      s.add({ k: "link", x: x + 8, y: y + 8, w: 50, h: 50, url: url(main.href) });
    }
    s.add({ k: "text", x: tx, y: y + 16, text: item.title || "Your tools for this step", font: "helvetica", style: "bold", size: T.body + 0.5, color: C.ink });
    rows.forEach((r, i) => {
      const ry = y + 30 + i * 13;
      s.add({ k: "text", x: tx, y: ry, text: r.label, font: "helvetica", style: "bold", size: T.small + 0.5, color: C.ink });
      const lw = measure.width(r.label, "helvetica", "bold", T.small + 0.5);
      s.add({ k: "text", x: tx + lw + 6, y: ry, text: r.addr, font: "helvetica", style: "normal", size: T.small + 0.5, color: r.href ? violet : C.muted });
      if (r.href) s.add({ k: "link", x: tx + lw + 6, y: ry - 8, w: measure.width(r.addr, "helvetica", "normal", T.small + 0.5), h: 10, url: url(r.href) });
    });
    y += h + 8;
  };

  const block = (item: GuideItem) => {
    switch (item.k) {
      case "text":
        return para(item.text);
      case "steps":
        return steps(item.items);
      case "list": {
        ensure(30);
        s.add({ k: "text", x, y: y + 11, text: item.title, font: "helvetica", style: "bold", size: T.h - 1.5, color: C.ink });
        y += 17;
        ensure(height(item.items, W));
        y = bullets(item.items) + 7;
        return;
      }
      case "dodont": {
        const cw = (W - 14) / 2;
        const h = Math.max(height(item.items, cw), height(item.extra, cw)) + 18;
        ensure(h);
        const top = y;
        s.add({ k: "text", x, y: top + 10, text: "Do", font: "helvetica", style: "bold", size: T.body + 0.5, color: C.ink });
        s.add({ k: "text", x: x + cw + 14, y: top + 10, text: "Don't", font: "helvetica", style: "bold", size: T.body + 0.5, color: coral });
        y = top + 16;
        const a = bullets(item.items, "tick", x, cw);
        y = top + 16;
        const b = bullets(item.extra, "cross", x + cw + 14, cw);
        y = Math.max(a, b) + 8;
        return;
      }
      case "compare":
      case "problems": {
        const n = item.columns.length;
        const first = n === 3 ? 130 : 110;
        const widths = [first, ...Array(n - 1).fill((W - first) / (n - 1))];
        const est = item.rows.reduce((a, r) => a + Math.max(...r.map((c, i) => measure.lines(c, "helvetica", "normal", T.small + 0.5, widths[i] - 12).length)) * 11 + 6, 22);
        ensure(est);
        y = s.table(x, y, widths, item.columns, item.rows, { size: T.small + 0.5, minRow: 14, pad: 5, left: true }) + 2;
        return;
      }
      case "callout": {
        if (item.items.length) return; // "Your next 3 steps" goes on the last page
        const lines = measure.lines(item.text, "helvetica", "bold", T.body, W - 24);
        const h = lines.length * 12.6 + (item.href ? 26 : 14);
        ensure(h + 8);
        s.add({ k: "rect", x, y, w: W, h, fill: TINT, r: 6 });
        lines.forEach((l, i) => s.add({ k: "text", x: x + 12, y: y + 15 + i * 12.6, text: l, font: "helvetica", style: "bold", size: T.body, color: C.ink }));
        if (item.href) {
          const ly = y + 15 + lines.length * 12.6 + 2;
          s.add({ k: "text", x: x + 12, y: ly, text: `${item.label}: ${item.href.replace(/^https:\/\//, "")}`, font: "helvetica", style: "normal", size: T.small, color: violet });
          s.add({ k: "link", x: x + 12, y: ly - 8, w: W - 24, h: 10, url: item.href });
        }
        y += h + 10;
        return;
      }
      case "links":
        return toolsBox(item);
      case "plan": {
        const cols = 2;
        const cw = (W - 24 - 16) / cols;
        const rows = Math.ceil(item.items.length / cols);
        const h = 20 + rows * 34 + 4;
        ensure(h + 10);
        s.add({ k: "rect", x, y, w: W, h, stroke: C.line, lineWidth: 0.9, r: 6 });
        s.add({ k: "text", x: x + 12, y: y + 15, text: "Plan it", font: "helvetica", style: "bold", size: T.body + 1, color: coral });
        item.items.forEach((f, i) => s.field(x + 12 + (i % cols) * (cw + 16), y + 18 + Math.floor(i / cols) * 34, cw, f));
        y += h + 10;
        return;
      }
      case "rules":
      case "rulecards": {
        ensure(40);
        if (item.k === "rules") {
          s.add({ k: "text", x, y: y + 10, text: item.title || "Rules to check", font: "helvetica", style: "bold", size: T.body + 0.5, color: C.ink });
          y += 15;
        }
        for (const a of item.refs) ruleCard(a);
        y += 6;
        return;
      }
      case "service": {
        const names = item.refs.map((id) => serviceById(id)).filter((sv): sv is NonNullable<typeof sv> => !!sv);
        const t = `Done for you: ${names.map((sv) => `${sv.name} (${web(serviceHref(sv.id))})`).join(" · ")}`;
        para(t, { size: T.small + 0.5, color: C.muted, gap: 10 });
        return;
      }
      default:
        return;
    }
  };

  /* Cover (no site header): cream panel and a coral rule, so it prints well */
  s.newPage({ bare: true });
  s.add({ k: "rect", x: 36, y: 36, w: PAGE.A4.w - 72, h: PAGE.A4.h - 110, fill: C.cream, r: 14 });
  s.add({ k: "text", x: 70, y: 100, text: "VA for BnB", font: "helvetica", style: "bold", size: 20, color: C.ink });
  s.add({ k: "rect", x: 70 + measure.width("VA for BnB", "helvetica", "bold", 20) + 4, y: 92, w: 7, h: 7, fill: coral, r: 3.5 });
  s.add({ k: "rect", x: 70, y: 128, w: 128, h: 22, fill: TINT, r: 11 });
  s.add({ k: "text", x: 134, y: 143, text: "Get more bookings", font: "helvetica", style: "bold", size: T.small + 0.5, color: coral, align: "center" });
  let cy = 300;
  for (const l of measure.lines(hg.title, "helvetica", "bold", 40, PAGE.A4.w - 140)) {
    s.add({ k: "text", x: 70, y: cy, text: l, font: "helvetica", style: "bold", size: 40, color: C.ink });
    cy += 46;
  }
  s.add({ k: "rect", x: 70, y: cy - 18, w: 90, h: 4, fill: coral, r: 2 });
  cy += 14;
  for (const l of measure.lines(hg.subtitle, "helvetica", "normal", 17, PAGE.A4.w - 140)) {
    s.add({ k: "text", x: 70, y: cy, text: l, font: "helvetica", style: "normal", size: 17, color: C.body });
    cy += 23;
  }
  s.add({ k: "text", x: 70, y: PAGE.A4.h - 110, text: `Version ${hg.version} · Updated ${info.updated}`, font: "helvetica", style: "bold", size: T.body + 0.5, color: C.ink });
  s.add({ k: "text", x: 70, y: PAGE.A4.h - 95, text: `Free resource · ${hg.site}/free-resources/${hg.slug}`, font: "helvetica", style: "normal", size: T.small + 0.5, color: C.muted });

  /* Page 2: contents (filled in once the chapter pages are known), key takeaways, how to use */
  y = s.newPage();
  const contentsPage = s.pages.length - 1;
  s.add({ k: "text", x, y: y + T.title - 2, text: "Contents", font: "helvetica", style: "bold", size: T.title - 2, color: C.ink });
  y += T.title + 8;
  const contentsTop = y;
  y += hg.chapters.length * 20 + 14;
  const tl = hg.takeaways.map((t) => measure.lines(t, "helvetica", "normal", T.body + 0.5, W - 34));
  const th = 26 + tl.reduce((a, l) => a + l.length * 13 + 4, 0) + 4;
  s.add({ k: "rect", x, y, w: W, h: th, fill: TINT, r: 8 });
  s.add({ k: "text", x: x + 12, y: y + 17, text: "Key takeaways", font: "helvetica", style: "bold", size: T.h, color: C.ink });
  let ty = y + 26;
  tl.forEach((lines) => {
    s.add({ k: "rect", x: x + 13, y: ty + 4.5, w: 4, h: 4, fill: coral, r: 2 });
    lines.forEach((l, i) => s.add({ k: "text", x: x + 24, y: ty + 9.5 + i * 13, text: l, font: "helvetica", style: "normal", size: T.body + 0.5, color: C.ink }));
    ty += lines.length * 13 + 4;
  });
  y += th + 16;
  y = s.heading(x, y, W, { title: "How to use this guide" });
  steps(hg.howToUse);
  s.check(y, "Contents page");

  /* Chapters: each starts on a new page */
  const starts: number[] = [];
  hg.chapters.forEach((ch, i) => {
    y = s.newPage();
    starts.push(s.pages.length);
    chapterTitle = `Chapter ${i + 1}: ${ch.title}`;
    s.add({ k: "text", x, y: y + 10, text: `CHAPTER ${i + 1}`, font: "helvetica", style: "bold", size: T.small + 0.5, color: coral });
    y += 16;
    y = s.text(x, y, W, ch.title, { size: 20, bold: true, lh: 1.2 }) + 4;
    y = s.text(x, y, W, `What you'll do: ${ch.lead}`, { size: T.body + 1, color: C.body }) + 4;
    s.add({ k: "rect", x, y: y + 2, w: 60, h: 3, fill: coral, r: 1.5 });
    y += 16;
    // Text and blocks, then the tools box, rules and the "Done for you" line, as on the page.
    for (const item of ch.items) block(item);
  });

  /* Contents, now the chapter pages are known */
  const cp = s.pages[contentsPage];
  hg.chapters.forEach((ch, i) => {
    const ry = contentsTop + i * 20;
    cp.items.push(
      { k: "text", x, y: ry + 12, text: `${i + 1}.`, font: "helvetica", style: "bold", size: T.body + 1, color: coral },
      { k: "text", x: x + 22, y: ry + 12, text: ch.title, font: "helvetica", style: "bold", size: T.body + 1, color: C.ink },
      { k: "text", x: x + W, y: ry + 12, text: String(starts[i]), font: "helvetica", style: "bold", size: T.body + 1, color: C.ink, align: "right" },
      { k: "line", x1: x + 22 + measure.width(ch.title, "helvetica", "bold", T.body + 1) + 8, y1: ry + 11, x2: x + W - 20, y2: ry + 11, color: C.hair, width: 0.6 },
      { k: "link", x, y: ry, w: W, h: 18, page: starts[i] },
    );
  });

  /* Last page: next 3 steps, the launch plan checklist, disclaimer */
  y = s.newPage();
  chapterTitle = "Your launch plan";
  const ns = hg.nextSteps;
  const nh = 30 + ns.length * 22;
  s.add({ k: "rect", x, y, w: W, h: nh, fill: TINT, r: 8 });
  s.add({ k: "text", x: x + 14, y: y + 20, text: "Your next 3 steps", font: "helvetica", style: "bold", size: T.h + 1, color: C.ink });
  ns.forEach((t, i) => {
    s.add({ k: "rect", x: x + 14, y: y + 30 + i * 22, w: 16, h: 16, fill: coral, r: 8 });
    s.add({ k: "text", x: x + 22, y: y + 41.5 + i * 22, text: String(i + 1), font: "helvetica", style: "bold", size: T.small + 0.5, color: C.white, align: "center" });
    s.add({ k: "text", x: x + 38, y: y + 42 + i * 22, text: t, font: "helvetica", style: "bold", size: T.body + 0.5, color: C.ink });
  });
  y += nh + 16;
  y = s.heading(x, y, W, { title: "My launch plan", note: "Also as an editable checklist" });
  y = s.table(x, y, [W - 150, 60, 45, 45], ["Step", "Chapter", "Done", "Date"], hg.launchPlan.map((r) => [r[0], r[1], "", ""]), { size: T.small + 0.5, minRow: 17, pad: 5, ticks: [2], writeIn: [3] });
  y = s.text(x, y + 2, W, hg.disclaimer, { size: T.small, color: C.muted });
  s.check(y, "Last page");

  return { doc: s.finish(), starts };
}

export const layout = (measure: Measure, info: BuildInfo) => layoutWithPages(measure, info).doc;

/* ---- The editable "My launch plan" ------------------------------------------------------- */

export function launchPlanDocx(): Uint8Array {
  return makeDocx({
    title: "My launch plan",
    header: "Free resource · Get more bookings",
    footer: `${hg.site} · UK host guidebook · v${hg.version} · General guidance, not legal, tax or financial advice.`,
    accent: "B8383A",
    blocks: [
      { k: "p", style: "Title", runs: [{ text: "My launch plan" }] },
      { k: "p", style: "Small", runs: [{ text: `From our UK host guidebook: ${hg.site}/free-resources/${hg.slug}` }] },
      { k: "table", widths: [3900, 900, 3064, 1000, 1000], head: ["Step", "Chapter", "Tool or resource", "Done (Y/N)", "Date"], rows: hg.launchPlan.map((r) => [r[0], r[1], r[2], "", ""]) },
    ],
  });
}
