/**
 * A pack's launch plan PDF (A4, 2 pages): page 1 is the plan as tick-box rows
 * with web addresses and a QR code to the pack page; page 2 lists what's in
 * the pack (file names and versions, coming-soon items marked) and the
 * nation notes from the Rules Hub cards, with "Checked [date]".
 */
import QRCode from "qrcode";
import type { Doc, Measure, RGB } from "@/lib/tools/print-layout";
import { BOTTOM, C, M, Overflow, Sheet, T, W } from "../print/template";
import type { Pack, PackBuildFile, Resource } from "../types";
import { allSteps, nationNote, stepLinks } from "./plan";

const qrModules = (text: string) => {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => !!q.modules.get(r, c)));
};

export type PlanPdfInput = {
  pack: Pick<Pack, "slug" | "title" | "content">;
  published: Pick<Resource, "slug" | "title">[];
  titles: Record<string, string>;
  version: string;
  /** "4 December 2026" */
  updated: string;
  rulesChecked: string;
  site: string;
  files: PackBuildFile[];
  soon: { slug: string; title: string }[];
};

export function planLayout(measure: Measure, o: PlanPdfInput): Doc {
  const plan = o.pack.content.plan;
  if (!plan) throw new Error("This pack has no launch plan.");
  const accent: RGB = C.coral;
  const s = new Sheet(measure, { title: o.pack.title, job: "Starter pack", accent, version: o.version, site: o.site, footerNote: "General guidance, not legal, tax or financial advice." });
  const x = M.x;
  const web = (path: string) => `${o.site}${path}`;
  const url = (path: string) => `https://www.${o.site}${path}`;
  const pagePath = `/free-resources/packs/${o.pack.slug}`;

  // Page 1: the plan.
  let y = s.newPage();
  s.add({ k: "qr", x: x + W - 62, y: y - 4, size: 62, modules: qrModules(url(pagePath)), color: C.ink });
  s.add({ k: "link", x: x + W - 64, y: y - 6, w: 66, h: 66, url: url(pagePath) });
  s.add({ k: "text", x, y: y + 8, text: "STARTER PACK", font: "helvetica", style: "bold", size: T.small, color: accent });
  y = s.text(x, y + 13, W - 80, `${o.pack.title}: your ${plan.stages.length}-week launch plan`, { size: 18, bold: true, lh: 1.15 });
  y = s.text(x, y + 2, W - 80, plan.intro.replace(" Your progress is saved on this device only.", ""), { size: T.body, color: C.body });
  y = s.text(x, y + 1, W - 80, `v${o.version} · Updated ${o.updated} · ${web(pagePath)}`, { size: T.small, color: C.muted }) + 8;
  const steps = allSteps(plan);
  plan.stages.forEach((st, si) => {
    y = s.heading(x, y, W, { title: st.title }) - 2;
    for (const step of steps.filter((p) => p.stage === si)) {
      const links = stepLinks(step, o.published, o.titles);
      const where = links.map((l) => (l.live && l.href ? web(l.href) : `${l.title} (coming soon)`)).join(" · ");
      const tx = x + 18;
      const tw = W - 18;
      const head = `${step.n}. ${step.title}`;
      const lines = measure.lines(step.why, "helvetica", "normal", T.small + 0.5, tw);
      s.box(x, y + 2);
      s.add({ k: "text", x: tx, y: y + 10, text: head, font: "helvetica", style: "bold", size: T.body, color: C.ink });
      let yy = y + 12;
      lines.forEach((l) => {
        yy += 10;
        s.add({ k: "text", x: tx, y: yy, text: l, font: "helvetica", style: "normal", size: T.small + 0.5, color: C.body });
      });
      yy += 10;
      s.add({ k: "text", x: tx, y: yy, text: where, font: "helvetica", style: "normal", size: T.tiny + 0.5, color: accent });
      links.forEach((l) => {
        if (l.live && l.href && links.length === 1) s.add({ k: "link", x: tx, y: yy - 8, w: measure.width(where, "helvetica", "normal", T.tiny + 0.5), h: 10, url: url(l.href) });
      });
      if (step.fallback && links.some((l) => !l.live)) {
        yy += 9.5;
        s.add({ k: "text", x: tx, y: yy, text: `${step.fallback.label}: ${web(step.fallback.href)}`, font: "helvetica", style: "normal", size: T.tiny + 0.5, color: C.muted });
      }
      y = yy + 7;
      s.add({ k: "line", x1: tx, y1: y - 3, x2: x + W, y2: y - 3, color: C.hair, width: 0.5 });
    }
    y += 6;
  });
  s.check(y, "The launch plan page");

  // Page 2: what's in the pack, and the nation notes.
  y = s.newPage();
  y = s.heading(x, y, W, { title: "What's in this pack", note: "Download all: one zip, always the latest versions" });
  const rows = o.pack.content.resources.map((slug, i) => {
    const lead = o.files.find((f) => f.slug === slug && f.root);
    const soon = o.soon.find((f) => f.slug === slug);
    const title = lead?.title ?? soon?.title ?? o.titles[slug] ?? slug;
    return [`${i + 1}. ${title}`, lead ? lead.name : "Coming soon: added once published", lead ? `v${lead.version}` : "-"];
  });
  y = s.table(x, y, [190, 263, 70], ["Resource", "File in the zip", "Version"], [["Your launch plan (this PDF)", "00-start-here-launch-plan.pdf", `v${o.version}`], ...rows], { size: T.small + 0.5, left: true, minRow: 15, pad: 5 });
  y = s.text(x, y - 4, W, "Each resource's editable files (Word, text and spreadsheets) are in the editable folder of the zip.", { size: T.small, color: C.muted }) + 12;

  y = s.heading(x, y, W, { title: "Where's your property?", note: `From the UK Rules Hub · Checked ${o.rulesChecked}` });
  const nrows = o.pack.content.nations.map((n) => {
    const note = nationNote(n);
    const diff = note.cards.map((c) => `${c.status}: ${c.line}`).join(" ");
    const extra = [...note.links.map((l) => `See also: ${l.label}`), ...note.tools.map((t) => `Free tool: ${t.label} (${web(t.href)})`)].join(" ");
    const anchors = [...note.cards.map((c) => `#${c.anchor}`), ...note.links.map((l) => l.href.slice(l.href.indexOf("#")))].join(" ");
    return [note.label, [diff, extra].filter(Boolean).join(" "), anchors];
  });
  y = s.table(x, y, [80, 313, 130], ["Nation", "What's different", "Rules Hub card"], nrows, { size: T.small, left: true, minRow: 15, pad: 5 });
  y = s.text(x, y - 4, W, `Rules Hub cards: ${web("/uk-short-let-rules")}, then the card name (for example ${web("/uk-short-let-rules#england-register")}).`, { size: T.small, color: C.muted }) + 6;
  y = s.text(x, y - 2, W, o.pack.content.disclaimer.replace("[Rules Hub date]", o.rulesChecked), { size: T.small, color: C.muted });
  if (y > BOTTOM) throw new Overflow(`The plan's page 2 runs past the bottom (${Math.round(y)}).`);
  const doc = s.finish();
  if (doc.pages.length !== 2) throw new Overflow(`The plan must be 2 pages (it's ${doc.pages.length}).`);
  return doc;
}
