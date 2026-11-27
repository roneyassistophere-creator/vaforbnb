"use client";

import { toCsv } from "@/lib/tools/csv";
import { downloadText } from "@/lib/tools/download";
import { newPdfSized } from "@/lib/tools/pdf";
import { PAGE, pdfMeasure, renderPdf } from "@/lib/tools/print-layout";
import { RESTOCK_HEAD, restockIcs, restockRows, SHOPPING_HEAD, shoppingRows, type LinenLine, type Setup, type SupplyRow } from "@/lib/tools/linen-supplies";
import { layoutLists } from "@/lib/tools/linen-supplies/layout";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "linen-and-supplies";

export function downloadCsv(which: "shopping" | "restock" | "both", s: Setup, lines: LinenLine[], rows: SupplyRow[]) {
  const parts: string[] = [];
  if (which !== "restock") parts.push(toCsv(SHOPPING_HEAD, shoppingRows(lines, s), { bom: true }));
  if (which !== "shopping") parts.push(toCsv(RESTOCK_HEAD, restockRows(rows), { bom: which === "restock" }));
  downloadText(`${slug(s.propertyName)}-${which === "both" ? "shopping-and-restock" : which}-list.csv`, parts.join("\r\n"), "text/csv");
}

export async function downloadPdf(s: Setup, par: { par: number; reason: string }, lines: LinenLine[], rows: SupplyRow[]) {
  const pdf = await newPdfSized(PAGE.A4.w, PAGE.A4.h);
  const doc = layoutLists(s, par, lines, rows, pdfMeasure(pdf));
  pdf.setProperties({ title: `${s.propertyName.trim() || "Linen and supplies"}: lists`, creator: "VA for BnB Linen and supplies calculator" });
  renderPdf(pdf, doc);
  pdf.save(`${slug(s.propertyName)}-linen-and-supplies.pdf`);
}

/** Restock reminders for the next 3 months, from today (device clock, in an event handler). */
export function downloadReminders(s: Setup, rows: SupplyRow[]) {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  downloadText(`${slug(s.propertyName)}-restock-reminders.ics`, restockIcs(s, rows, today, now), "text/calendar");
}
