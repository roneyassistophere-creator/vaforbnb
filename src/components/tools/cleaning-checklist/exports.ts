"use client";

import { newPdfSized, type Pdf } from "@/lib/tools/pdf";
import { needsUnicode, PAGE, pdfMeasure, registerFont, renderPdf, type Doc, type FontAlias } from "@/lib/tools/print-layout";
import type { Checklist, HostEdits, Library, Setup } from "@/lib/tools/cleaning-checklist";
import { layoutChecklist, type PrintOptions } from "@/lib/tools/cleaning-checklist/layout";

let fonts: Promise<[string, string]> | null = null;
const toB64 = async (url: string) => {
  const buf = new Uint8Array(await (await fetch(url)).arrayBuffer());
  let s = "";
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(s);
};
/** Noto Sans (from this site) for languages the standard PDF fonts can't draw. */
const loadFonts = () => (fonts ??= Promise.all([toB64("/fonts/NotoSans-Regular.ttf"), toB64("/fonts/NotoSans-Bold.ttf")]));

const textOf = (list: Checklist, setup: Setup, edits: HostEdits) => [setup.propertyName, edits.quirks, ...setup.restock.map((r) => r.name), ...list.sections.flatMap((s) => [s.title, ...s.items.map((i) => i.text)])].join(" ");

/** A PDF document ready for this checklist (with the Unicode font when needed). */
async function pdfFor(list: Checklist, setup: Setup, edits: HostEdits): Promise<{ pdf: Pdf; alias: FontAlias }> {
  const pdf = await newPdfSized(PAGE.A4.w, PAGE.A4.h);
  if (!needsUnicode(textOf(list, setup, edits))) return { pdf, alias: {} };
  const [regular, bold] = await loadFonts();
  registerFont(pdf, "NotoSans", regular, bold);
  return { pdf, alias: { helvetica: "NotoSans" } };
}

export async function layoutPdf(list: Checklist, setup: Setup, edits: HostEdits, lib: Library, o: PrintOptions): Promise<Doc> {
  const { pdf, alias } = await pdfFor(list, setup, edits);
  return layoutChecklist(list, setup, edits, lib, pdfMeasure(pdf, alias), o);
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "cleaning";

/** Make and save the printable checklist on the device. */
export async function downloadChecklistPdf(list: Checklist, setup: Setup, edits: HostEdits, lib: Library, o: PrintOptions) {
  const { pdf, alias } = await pdfFor(list, setup, edits);
  const doc = layoutChecklist(list, setup, edits, lib, pdfMeasure(pdf, alias), o);
  pdf.setProperties({ title: `${setup.propertyName.trim() || "Cleaning"} checklist`, creator: "VA for BnB Cleaning checklist generator" });
  renderPdf(pdf, doc, alias);
  pdf.save(`${slug(setup.propertyName)}-${setup.cleanType}-checklist${setup.language !== "en" ? `-${setup.language}` : ""}.pdf`);
}
