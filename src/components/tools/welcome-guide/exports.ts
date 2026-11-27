"use client";

import { newPdfSized } from "@/lib/tools/pdf";
import { pdfMeasure, renderPdf, type Doc, type Measure } from "@/lib/tools/print-layout";
import { buildGuide, type Content, type GuideData, type Settings } from "@/lib/tools/welcome-guide";
import { layoutGuide, layoutQuickCard, layoutWifiCard } from "@/lib/tools/welcome-guide/layout";

let measure: Promise<Measure> | null = null;
/** Text measuring with the PDF's own metrics (jsPDF loads on first use). */
export function getMeasure(): Promise<Measure> {
  measure ??= newPdfSized(419.53, 595.28).then((pdf) => pdfMeasure(pdf));
  return measure;
}

export type OutputKind = "print" | "phone" | "quick" | "wifi";

export async function layoutFor(kind: OutputKind, d: GuideData, s: Settings, c: Content, photo: string | null): Promise<Doc> {
  const m = await getMeasure();
  if (kind === "quick") return layoutQuickCard(d, s, c, m);
  if (kind === "wifi") return layoutWifiCard(d, s, c, m);
  return layoutGuide(buildGuide(d, s, c, kind), d, s, c, m, { kind, photo: kind === "print" ? photo : null });
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "welcome-guide";
const NAMES: Record<OutputKind, string> = { print: "welcome-guide", phone: "welcome-guide-phone", quick: "quick-facts-card", wifi: "wifi-card" };

/** Make and save a PDF on the device. */
export async function downloadPdf(kind: OutputKind, d: GuideData, s: Settings, c: Content, photo: string | null) {
  const doc = await layoutFor(kind, d, s, c, photo);
  const pdf = await newPdfSized(doc.size.w, doc.size.h);
  pdf.setProperties({ title: `${d.cover.propertyName.trim() || "Welcome guide"}: ${NAMES[kind].replace(/-/g, " ")}`, creator: "VA for BnB Welcome guide builder" });
  renderPdf(pdf, doc);
  pdf.save(`${slug(d.cover.propertyName)}-${NAMES[kind]}${kind === "print" || kind === "quick" || kind === "wifi" ? `-${s.pageSize.toLowerCase()}` : ""}.pdf`);
}

/** Shrink and crop a photo on the device (never uploaded) to the cover's shape. */
export async function prepareCoverPhoto(file: File, aspect: number): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error("That file isn't an image we can read."));
      i.src = url;
    });
    const W = 1200;
    const H = Math.round(W / aspect);
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d")!;
    const scale = Math.max(W / img.width, H / img.height);
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}
