/** Welcome guide builder: page layout for the guide, Quick facts card and Wi-Fi card (shared by the preview and the PDFs). */
import QRCode from "qrcode";
import { cutMarks, Flow, hexToRgb, mix, PAGE, WHITE, type Doc, type Font, type Item, type Measure, type Page, type PageSize, type RGB } from "@/lib/tools/print-layout";
import type { Content } from "./content";
import type { GuideData, Settings } from "./data";
import { ensureContrast, qrType, quickFacts, wifiQrString, type Block, type GuideSection } from "./logic";

const INK: RGB = [20, 33, 43];
const MUTED: RGB = [90, 100, 110];
const DANGER: RGB = [168, 40, 42];
const LINE: RGB = [220, 224, 228];

type Type = { body: number; h2: number; h3: number; small: number; title: number; margin: number };
const TYPE: Record<string, Type> = {
  A5: { body: 10, h2: 17, h3: 11.5, small: 8, title: 26, margin: 34 },
  A4: { body: 11, h2: 20, h3: 13, small: 8.5, title: 32, margin: 48 },
  PHONE: { body: 12, h2: 18, h3: 14, small: 10, title: 22, margin: 20 },
};

export type LayoutOptions = { kind: "print" | "phone"; photo: string | null };

/** The theme and accent the guide uses (accent darkened to AA when needed). */
export function guideLook(s: Settings, c: Content) {
  const theme = c.themes.find((t) => t.id === s.style) ?? c.themes[0];
  const accent = ensureContrast(s.accent);
  return { theme, accent: hexToRgb(accent.color), accentHex: accent.color, note: accent.note };
}

/** Lines of [Wi-Fi] modules for the QR code (made on the device). */
export function qrModules(text: string): boolean[][] {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, col) => !!q.modules.get(r, col)));
}

function blockOut(f: Flow, b: Block, t: Type, font: Font, accent: RGB) {
  const gap = t.body * 0.55;
  switch (b.t) {
    case "p":
      f.text(b.text, { font, size: b.small ? t.small : t.body, color: b.small ? MUTED : INK });
      f.space(gap);
      return;
    case "h3":
      f.space(t.body * 0.3);
      f.ensure(t.h3 * 1.4 + t.body * 2.8);
      f.text(b.text, { font, style: "bold", size: t.h3, color: INK, keep: 1 });
      f.space(t.body * 0.15);
      return;
    case "ul":
    case "ol": {
      const ind = t.body * 1.3;
      b.items.forEach((item, i) => {
        const lines = f.measure.lines(item, font, "normal", t.body, f.width - ind);
        f.ensure(t.body * 1.4 * Math.min(2, lines.length));
        f.add({ k: "text", x: f.margin.left, y: f.y + t.body, text: b.t === "ul" ? "•" : `${i + 1}.`, font, style: b.t === "ol" ? "bold" : "normal", size: t.body, color: b.t === "ol" ? accent : INK });
        f.text(item, { font, size: t.body, color: INK, indent: ind });
        f.space(t.body * 0.2);
      });
      f.space(gap);
      return;
    }
    case "kv": {
      const narrow = f.width < 260;
      const lw = narrow ? f.width : f.width * 0.34;
      for (const [k, v] of b.rows) {
        if (narrow) {
          f.ensure(t.body * 2.8);
          f.text(k, { font, style: "bold", size: t.small + 1, color: MUTED, keep: 1 });
          f.text(v, { font, size: t.body, color: INK });
          f.space(t.body * 0.35);
          continue;
        }
        const kl = f.measure.lines(k, font, "bold", t.body, lw - 8);
        const vl = f.measure.lines(v, font, "normal", t.body, f.width - lw);
        const lh = t.body * 1.4;
        const rows = Math.max(kl.length, vl.length);
        f.ensure(lh * Math.min(rows, 3));
        const top = f.y;
        kl.forEach((l, i) => f.add({ k: "text", x: f.margin.left, y: top + t.body + i * lh, text: l, font, style: "bold", size: t.body, color: INK }));
        f.y = top;
        f.text(v, { font, size: t.body, color: INK, indent: lw });
        f.y = Math.max(f.y, top + kl.length * lh);
        f.add({ k: "line", x1: f.margin.left, y1: f.y + 1, x2: f.margin.left + f.width, y2: f.y + 1, color: LINE, width: 0.5 });
        f.space(t.body * 0.45);
      }
      f.space(gap);
      return;
    }
    case "numbers": {
      const pad = t.body * 0.8;
      const lh = t.body * 1.35;
      const numW = f.width * 0.42;
      const rows = b.rows.map(([k, v]) => ({ k, v, kl: f.measure.lines(k, font, "normal", t.body, f.width - numW - pad * 3), vl: f.measure.lines(v, font, "bold", t.body + 1, numW) }));
      const h = rows.reduce((a, r) => a + Math.max(r.kl.length, r.vl.length) * lh + t.body * 0.5, pad * 2);
      f.ensure(h);
      f.add({ k: "rect", x: f.margin.left, y: f.y, w: f.width, h, fill: mix(DANGER, WHITE, 0.92), stroke: DANGER, r: 4, lineWidth: 0.8 });
      let y = f.y + pad;
      for (const r of rows) {
        r.kl.forEach((l, i) => f.add({ k: "text", x: f.margin.left + pad, y: y + t.body + i * lh, text: l, font, style: "normal", size: t.body, color: INK }));
        r.vl.forEach((l, i) => f.add({ k: "text", x: f.margin.left + f.width - pad, y: y + t.body + i * lh, text: l, font, style: "bold", size: t.body + 1, color: DANGER, align: "right" }));
        y += Math.max(r.kl.length, r.vl.length) * lh + t.body * 0.5;
      }
      f.y += h + gap * 1.5;
      return;
    }
    case "callout": {
      const pad = t.body * 0.8;
      const lines = f.measure.lines(b.text, font, "bold", t.body, f.width - pad * 2);
      const h = lines.length * t.body * 1.4 + pad * 2;
      f.ensure(h);
      f.add({ k: "rect", x: f.margin.left, y: f.y, w: f.width, h, fill: mix(accent, WHITE, 0.9), r: 4 });
      lines.forEach((l, i) => f.add({ k: "text", x: f.margin.left + pad, y: f.y + pad + t.body + i * t.body * 1.4, text: l, font, style: "bold", size: t.body, color: INK }));
      f.y += h + gap * 1.5;
      return;
    }
  }
}

function heading(f: Flow, s: GuideSection, t: Type, look: ReturnType<typeof guideLook>) {
  const hf = look.theme.headingFont as Font;
  const icon = t.h2 * 1.05;
  f.ensure(t.h2 * 2.6 + t.body * 3);
  if (s.emergency) {
    f.add({ k: "rect", x: 0, y: f.y - t.body * 0.5, w: f.size.w, h: t.small * 2.4, fill: DANGER });
    f.add({ k: "text", x: f.margin.left, y: f.y - t.body * 0.5 + t.small * 1.6, text: "EMERGENCIES · KEEP THIS PAGE", font: "helvetica", style: "bold", size: t.small, color: WHITE });
    f.space(t.small * 2.4 + t.body * 0.4);
  }
  if (look.theme.headingStyle === "band") {
    const h = t.h2 * 1.9;
    f.add({ k: "rect", x: f.margin.left, y: f.y, w: f.width, h, fill: look.accent, r: 4 });
    f.add({ k: "icon", x: f.margin.left + t.h2 * 0.45, y: f.y + (h - icon) / 2, size: icon, name: s.icon, color: WHITE });
    f.add({ k: "text", x: f.margin.left + icon + t.h2 * 0.9, y: f.y + h / 2 + t.h2 * 0.35, text: s.title, font: hf, style: "bold", size: t.h2, color: WHITE });
    f.y += h + t.body;
    return;
  }
  f.add({ k: "icon", x: f.margin.left, y: f.y + t.h2 * 0.05, size: icon, name: s.icon, color: look.accent });
  const lines = f.measure.lines(s.title, hf, "bold", t.h2, f.width - icon - t.h2 * 0.5);
  lines.forEach((l, i) => f.add({ k: "text", x: f.margin.left + icon + t.h2 * 0.5, y: f.y + t.h2 * 0.95 + i * t.h2 * 1.2, text: l, font: hf, style: "bold", size: t.h2, color: look.theme.headingStyle === "rule" ? look.accent : INK }));
  f.y += Math.max(icon, lines.length * t.h2 * 1.2) + t.body * 0.4;
  if (look.theme.headingStyle === "rule") {
    f.add({ k: "line", x1: f.margin.left, y1: f.y, x2: f.margin.left + f.width, y2: f.y, color: look.accent, width: 1.2 });
  }
  f.y += t.body * 0.9;
}

function footers(doc: Doc, s: Settings, c: Content, t: Type, skipFirst: boolean) {
  const n = doc.pages.length;
  doc.pages.forEach((p, i) => {
    if (skipFirst && i === 0) return;
    const y = doc.size.h - t.margin * 0.5;
    p.items.push({ k: "text", x: doc.size.w - t.margin, y, text: `${i + 1} of ${n}`, font: "helvetica", style: "normal", size: t.small, color: MUTED, align: "right" });
    if (s.footer) p.items.push({ k: "text", x: t.margin, y, text: c.wording.footer, font: "helvetica", style: "normal", size: t.small, color: MUTED });
  });
}

/** The printable guide (cover, contents, sections) or the phone-friendly one (single column, Quick facts first). */
export function layoutGuide(sections: GuideSection[], d: GuideData, s: Settings, c: Content, measure: Measure, o: LayoutOptions): Doc {
  const size: PageSize = o.kind === "phone" ? PAGE.PHONE : s.pageSize === "A4" ? PAGE.A4 : PAGE.A5;
  const t = TYPE[o.kind === "phone" ? "PHONE" : s.pageSize];
  const look = guideLook(s, c);
  const font = look.theme.bodyFont as Font;
  const margin = { top: t.margin, right: t.margin, bottom: t.margin * 1.15, left: t.margin };
  const body = sections.filter((x) => x.id !== "cover");
  const cover = sections.find((x) => x.id === "cover");

  // Sections, each recording the page it starts on.
  const f = new Flow(size, margin, measure);
  const starts: number[] = [];
  if (o.kind === "phone") {
    f.text(d.cover.propertyName.trim() || "Welcome guide", { font: look.theme.headingFont as Font, style: "bold", size: t.title, color: look.accent, keep: 1 });
    f.text("Welcome guide", { font, size: t.body, color: MUTED });
    f.space(t.body);
  }
  body.forEach((sec, i) => {
    const fresh = f.page.items.length === 0;
    if (o.kind === "print" && i > 0 && (s.newPage || sec.emergency) && !fresh) f.newPage();
    else if (i > 0 && !fresh) f.space(t.body * 1.4);
    if (sec.emergency) f.page.tags = [...(f.page.tags ?? []), "emergency"];
    starts.push(f.pages.length - 1);
    heading(f, sec, t, look);
    for (const b of sec.blocks) blockOut(f, b, t, font, look.accent);
    if (!sec.blocks.length) f.text("Nothing added yet.", { font, size: t.small, color: MUTED });
  });
  let pages: Page[] = f.pages;
  let offset = 0;

  if (o.kind === "print") {
    // Cover.
    const cv: Page = { items: [], tags: ["cover"] };
    const photoOn = !!(o.photo && s.coverPhoto && d.cover.photo);
    const bandH = size.h * (photoOn ? 0.52 : 0.4);
    if (photoOn) cv.items.push({ k: "image", x: 0, y: 0, w: size.w, h: bandH, src: o.photo! });
    else {
      cv.items.push({ k: "rect", x: 0, y: 0, w: size.w, h: bandH, fill: look.accent });
      cv.items.push({ k: "icon", x: t.margin, y: bandH - t.margin - t.title * 1.4, size: t.title * 1.3, name: "home", color: WHITE });
    }
    const cf = new Flow(size, { ...margin, top: bandH + t.margin * 0.8 }, measure);
    cf.pages[0] = cv;
    cf.text("Welcome to", { font, size: t.h3, color: MUTED, keep: 1 });
    cf.text(d.cover.propertyName.trim() || "your stay", { font: look.theme.headingFont as Font, style: "bold", size: t.title, color: look.accent, lineHeight: 1.15, keep: 1 });
    cf.space(t.body);
    for (const b of cover?.blocks ?? []) if (b.t === "p") cf.text(b.text, { font, size: t.body + 1, color: INK, keep: 3 });
    // Contents.
    const ct: Page = { items: [], tags: ["contents"] };
    const cflow = new Flow(size, margin, measure);
    cflow.pages[0] = ct;
    cflow.text(c.wording.contents, { font: look.theme.headingFont as Font, style: "bold", size: t.h2, color: look.accent, keep: 1 });
    cflow.space(t.body * 0.6);
    offset = cf.pages.length + 1;
    body.forEach((sec, i) => {
      const y = cflow.y + t.body;
      const pg = String(starts[i] + offset + 1);
      cflow.add({ k: "text", x: margin.left, y, text: sec.title, font, style: sec.emergency ? "bold" : "normal", size: t.body + 0.5, color: sec.emergency ? DANGER : INK });
      cflow.add({ k: "text", x: size.w - margin.right, y, text: pg, font, style: "bold", size: t.body + 0.5, color: INK, align: "right" });
      cflow.add({ k: "line", x1: margin.left, y1: y + t.body * 0.55, x2: size.w - margin.right, y2: y + t.body * 0.55, color: LINE, width: 0.4 });
      cflow.space(t.body * 1.9);
    });
    pages = [...cf.pages, ...cflow.pages.slice(0, 1), ...pages];
  }
  const doc: Doc = { size, pages };
  footers(doc, s, c, t, o.kind === "print");
  return doc;
}

/** Where each section starts in a laid-out guide (for "Page 3 of 9" and Go to). */
export function sectionPages(doc: Doc, sections: GuideSection[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const sec of sections) {
    const i = doc.pages.findIndex((p) => p.items.some((it) => it.k === "text" && it.text === sec.title && it.size >= 14));
    if (i >= 0) out[sec.id] = i;
  }
  return out;
}

function card(items: Item[], x: number, y: number, w: number, h: number, d: GuideData, c: Content, measure: Measure, look: ReturnType<typeof guideLook>, kind: "quick" | "wifi", modules?: boolean[][]) {
  const pad = Math.max(14, w * 0.07);
  const size = w < 320 ? { h: 15, body: 8.6, small: 7, big: 11 } : { h: 20, body: 10.5, small: 8.5, big: 14 };
  const f = new Flow({ w, h, name: "card" }, { top: pad, right: pad, bottom: pad, left: pad }, measure);
  const font: Font = "helvetica";
  f.add({ k: "rect", x: 0, y: 0, w, h: size.h * 2.3, fill: look.accent });
  f.add({ k: "icon", x: pad, y: size.h * 0.6, size: size.h * 1.1, name: kind === "quick" ? "star" : "wifi", color: WHITE });
  f.add({ k: "text", x: pad + size.h * 1.5, y: size.h * 1.5, text: kind === "quick" ? "Quick facts" : "Wi-Fi", font: look.theme.headingFont as Font, style: "bold", size: size.h, color: WHITE });
  f.y = size.h * 2.3 + pad * 0.8;
  if (kind === "quick") {
    for (const [k, label, value] of quickFacts(d, c)) {
      if (k === "emergency") continue;
      f.text(label, { font, style: "bold", size: size.small, color: MUTED, keep: 1, lineHeight: 1.25 });
      f.text(value, { font, size: size.body, color: INK, lineHeight: 1.3 });
      f.space(size.body * 0.35);
    }
    const bh = size.big * 2.2;
    f.add({ k: "rect", x: pad, y: h - pad - bh, w: w - pad * 2, h: bh, fill: DANGER, r: 4 });
    f.add({ k: "text", x: w / 2, y: h - pad - bh / 2 + size.big * 0.35, text: c.emergency.callLine, font, style: "bold", size: size.big, color: WHITE, align: "center" });
  } else {
    f.text("Network", { font, style: "bold", size: size.small, color: MUTED, keep: 1 });
    f.text(d.wifi.name || "[Wi-Fi name]", { font, style: "bold", size: size.big, color: INK });
    f.space(size.body * 0.4);
    if (qrType(d.wifi.security) !== "nopass") {
      f.text("Password", { font, style: "bold", size: size.small, color: MUTED, keep: 1 });
      f.text(d.wifi.password || "[password]", { font, style: "bold", size: size.big, color: INK });
    }
    if (modules) {
      const q = Math.min(w - pad * 2, h - f.y - pad - size.body * 3);
      f.add({ k: "qr", x: (w - q) / 2, y: f.y + size.body * 0.6, size: q, modules, color: INK });
      f.add({ k: "text", x: w / 2, y: f.y + q + size.body * 2.1, text: c.wording.scanToJoin, font, style: "bold", size: size.body, color: look.accent, align: "center" });
    }
  }
  for (const it of f.page.items) items.push(shift(it, x, y));
  items.push({ k: "rect", x, y, w, h, stroke: LINE, lineWidth: 0.6 });
}

function shift(it: Item, dx: number, dy: number): Item {
  switch (it.k) {
    case "line":
      return { ...it, x1: it.x1 + dx, y1: it.y1 + dy, x2: it.x2 + dx, y2: it.y2 + dy };
    default:
      return { ...it, x: it.x + dx, y: it.y + dy };
  }
}

/** Quick facts card: one A5 page, or four A6 cards on A4 with cut marks. */
export function layoutQuickCard(d: GuideData, s: Settings, c: Content, measure: Measure): Doc {
  return cards(d, s, c, measure, "quick");
}
/** Wi-Fi card with a QR code: A5, or four A6 cards on A4 with cut marks. */
export function layoutWifiCard(d: GuideData, s: Settings, c: Content, measure: Measure): Doc {
  const type = qrType(d.wifi.security);
  return cards(d, s, c, measure, "wifi", d.wifi.name.trim() ? qrModules(wifiQrString(d.wifi.name.trim(), d.wifi.password, type, d.wifi.hidden)) : undefined);
}
function cards(d: GuideData, s: Settings, c: Content, measure: Measure, kind: "quick" | "wifi", modules?: boolean[][]): Doc {
  const look = guideLook(s, c);
  const items: Item[] = [];
  if (s.pageSize === "A5") {
    card(items, 0, 0, PAGE.A5.w, PAGE.A5.h, d, c, measure, look, kind, modules);
    return { size: PAGE.A5, pages: [{ items }] };
  }
  const g = 24;
  const w = PAGE.A6.w - g;
  const h = PAGE.A6.h - g;
  for (const [cx, cy] of [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ]) {
    const x = cx * PAGE.A6.w + g / 2;
    const y = cy * PAGE.A6.h + g / 2;
    card(items, x, y, w, h, d, c, measure, look, kind, modules);
    items.push(...cutMarks(x, y, w, h));
  }
  return { size: PAGE.A4, pages: [{ items }] };
}
