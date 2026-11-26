import { money } from "@/lib/tools/format";
import { newPdf, PDF_INK as INK, PDF_MUTED as MUTED, PDF_VIOLET as VIOLET, safePdfText as safe } from "@/lib/tools/pdf";
import { calcTime, formatHm, tipsFor, type Content, type Inputs } from "@/lib/tools/hosting-time";

/** The PDF report, made on the visitor's device. */
export async function downloadHostingPdf(inp: Inputs, c: Content, disclaimer: string, fileName: string, date: string) {
  const r = calcTime(inp, c);
  const doc = await newPdf();
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 46;
  let y = M;
  const text = (s: string, size: number, opt: { bold?: boolean; color?: [number, number, number] } = {}) => {
    doc.setFont("helvetica", opt.bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...(opt.color ?? INK));
    for (const line of doc.splitTextToSize(safe(s), W - M * 2)) {
      if (y + size > H - M) {
        doc.addPage();
        y = M;
      }
      doc.text(line, M, y + size);
      y += size + 4;
    }
  };
  const bar = (label: string, frac: number, value: string) => {
    if (y + 18 > H - M) {
      doc.addPage();
      y = M;
    }
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...INK);
    doc.text(safe(label), M, y + 10);
    const w = Math.max(2, frac * (W - M * 2 - 230));
    doc.setFillColor(...VIOLET);
    doc.rect(M + 130, y + 2, w, 10, "F");
    doc.text(safe(value), M + 136 + w, y + 10);
    y += 16;
  };
  text("VA for BnB", 10, { bold: true, color: VIOLET });
  text("Hosting time report", 22, { bold: true });
  text(`${date} · from your figures and our starting assumptions`, 10, { color: MUTED });
  y += 6;
  text(`${formatHm(r.totalMinutes)} a month · ${Math.round(r.hoursYear)} hours a year · ${r.workingDays.toFixed(1)} working days`, 15, { bold: true });
  if (r.perBooking !== null) text(`${formatHm(r.perBooking)} per booking`, 11);
  if (r.effectiveHourly !== null) text(`Your hosting pays you ${money(r.effectiveHourly)} an hour.`, 11);
  y += 8;
  text("Where the time goes (a month)", 14, { bold: true });
  const max = Math.max(1, ...r.categories.map((x) => x.minutes));
  for (const x of r.categories) bar(x.category, x.minutes / max, `${formatHm(x.minutes)} (${(x.share * 100).toFixed(1)}%)`);
  y += 8;
  text("Hand it over", 14, { bold: true });
  text(`About ${formatHm(r.delegable)} a month could be handed over · ${formatHm(r.keep)} stays with you.`, 10.5);
  text(c.model.serviceHours, 9.5, { color: MUTED });
  y += 8;
  text("Time-saving tips", 14, { bold: true });
  for (const t of tipsFor(r, c)) text(`- ${t.text}`, 10);
  y += 10;
  text(disclaimer, 9, { color: MUTED });
  doc.save(fileName);
}
