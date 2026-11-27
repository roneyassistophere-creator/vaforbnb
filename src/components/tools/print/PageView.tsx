"use client";

import { ICONS, pageText, type Doc, type Item, type Page, type RGB } from "@/lib/tools/print-layout";

const rgb = (c: RGB) => `rgb(${c[0]},${c[1]},${c[2]})`;
const FAMILY: Record<string, string> = { helvetica: "Helvetica, Arial, sans-serif", times: "'Times New Roman', Times, serif" };

function Shape({ it }: { it: Item }) {
  switch (it.k) {
    case "text":
      return (
        <text x={it.x} y={it.y} fontFamily={FAMILY[it.font]} fontWeight={it.style === "bold" ? 700 : 400} fontSize={it.size} fill={rgb(it.color)} textAnchor={it.align === "center" ? "middle" : it.align === "right" ? "end" : "start"} xmlSpace="preserve">
          {it.text}
        </text>
      );
    case "rect":
      return <rect x={it.x} y={it.y} width={it.w} height={it.h} rx={it.r ?? 0} fill={it.fill ? rgb(it.fill) : "none"} stroke={it.stroke ? rgb(it.stroke) : "none"} strokeWidth={it.lineWidth ?? 0.75} />;
    case "line":
      return <line x1={it.x1} y1={it.y1} x2={it.x2} y2={it.y2} stroke={rgb(it.color)} strokeWidth={it.width} />;
    case "icon": {
      const s = it.size / 24;
      return (
        <g transform={`translate(${it.x} ${it.y}) scale(${s})`} fill="none" stroke={rgb(it.color)} strokeWidth={1.6} strokeLinecap="round">
          {(ICONS[it.name] ?? ICONS.note).map((p, i) => (p[0] === "l" ? <line key={i} x1={p[1]} y1={p[2]} x2={p[3]} y2={p[4]} /> : p[0] === "c" ? <circle key={i} cx={p[1]} cy={p[2]} r={p[3]} /> : <rect key={i} x={p[1]} y={p[2]} width={p[3]} height={p[4]} rx={p[5] ?? 0} />))}
        </g>
      );
    }
    case "image":
      return <image href={it.src} x={it.x} y={it.y} width={it.w} height={it.h} preserveAspectRatio="xMidYMid slice" />;
    case "qr": {
      const n = it.modules.length;
      const cell = it.size / n;
      const d = it.modules.flatMap((row, r) => row.map((on, c) => (on ? `M${it.x + c * cell} ${it.y + r * cell}h${cell}v${cell}h-${cell}z` : ""))).join("");
      return <path d={d} fill={rgb(it.color)} shapeRendering="crispEdges" />;
    }
  }
}

/** One page at true proportions (SVG in PDF points), scaled to `width` pixels. Hidden from screen readers: the text mode is the accessible version. */
export function PageView({ doc, page, width, label }: { doc: Doc; page: Page; width: number; label: string }) {
  return (
    <svg viewBox={`0 0 ${doc.size.w} ${doc.size.h}`} width={width} height={(width * doc.size.h) / doc.size.w} className="block bg-white shadow-[0_2px_10px_rgba(20,33,43,0.15)]" role="img" aria-label={label} data-page>
      {page.items.map((it, i) => (
        <Shape key={i} it={it} />
      ))}
    </svg>
  );
}

/** The text mode: every page's text, in reading order. */
export function PagesText({ doc }: { doc: Doc }) {
  return (
    <div className="grid gap-4" data-text-mode>
      {doc.pages.map((p, i) => (
        <section key={i} aria-label={`Page ${i + 1} of ${doc.pages.length}`} className="rounded-[12px] border border-line bg-white p-4">
          <p className="m-0 mb-2 text-[12px] font-bold text-muted">
            Page {i + 1} of {doc.pages.length}
          </p>
          <p className="m-0 text-sm whitespace-pre-wrap">{pageText(p)}</p>
        </section>
      ))}
    </div>
  );
}
