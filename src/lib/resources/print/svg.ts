/** A laid-out page as a standalone SVG (the same drawing as the PDF), used to make the preview images. */
import { ICONS, type Doc, type Item, type RGB } from "@/lib/tools/print-layout";
import { safePdfText } from "@/lib/tools/pdf";

const rgb = (c: RGB) => `rgb(${c[0]},${c[1]},${c[2]})`;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function shape(it: Item): string {
  switch (it.k) {
    case "link":
      return "";
    case "text":
      return `<text x="${it.x}" y="${it.y}" font-family="Helvetica, Arial, sans-serif" font-weight="${it.style.includes("bold") ? 700 : 400}" font-style="${it.style.includes("italic") ? "italic" : "normal"}" font-size="${it.size}" fill="${rgb(it.color)}" text-anchor="${it.align === "center" ? "middle" : it.align === "right" ? "end" : "start"}" xml:space="preserve">${esc(safePdfText(it.text))}</text>`;
    case "rect":
      return `<rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.r ?? 0}" fill="${it.fill ? rgb(it.fill) : "none"}" stroke="${it.stroke ? rgb(it.stroke) : "none"}" stroke-width="${it.lineWidth ?? 0.75}"/>`;
    case "line":
      return `<line x1="${it.x1}" y1="${it.y1}" x2="${it.x2}" y2="${it.y2}" stroke="${rgb(it.color)}" stroke-width="${it.width}"/>`;
    case "icon": {
      const s = it.size / 24;
      const parts = (ICONS[it.name] ?? ICONS.note).map((p) => (p[0] === "l" ? `<line x1="${p[1]}" y1="${p[2]}" x2="${p[3]}" y2="${p[4]}"/>` : p[0] === "c" ? `<circle cx="${p[1]}" cy="${p[2]}" r="${p[3]}"/>` : `<rect x="${p[1]}" y="${p[2]}" width="${p[3]}" height="${p[4]}" rx="${p[5] ?? 0}"/>`));
      return `<g transform="translate(${it.x} ${it.y}) scale(${s})" fill="none" stroke="${rgb(it.color)}" stroke-width="${Math.max(0.6, 1.6 * s) / s}" stroke-linecap="round">${parts.join("")}</g>`;
    }
    case "image":
      return `<image href="${it.src}" x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}"/>`;
    case "qr": {
      const cell = it.size / it.modules.length;
      const d = it.modules.flatMap((row, r) => row.map((on, c) => (on ? `M${it.x + c * cell} ${it.y + r * cell}h${cell}v${cell}h-${cell}z` : ""))).join("");
      return `<path d="${d}" fill="${rgb(it.color)}" shape-rendering="crispEdges"/>`;
    }
  }
}

export function pageSvg(doc: Doc, index: number, widthPx: number): string {
  const h = Math.round((widthPx * doc.size.h) / doc.size.w);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${widthPx}" height="${h}" viewBox="0 0 ${doc.size.w} ${doc.size.h}"><rect width="100%" height="100%" fill="#fff"/>${doc.pages[index].items.map(shape).join("")}</svg>`;
}
