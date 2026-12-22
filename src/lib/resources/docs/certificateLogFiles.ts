/**
 * Certificate and renewal log: the 1-page PDF quick start (tab map, 5 steps,
 * status key, and a QR code to the Certificate reminders tool). The workbook
 * is the supplied file (v1.1 changes only its Start here address).
 */
import type { Doc, Measure, RGB } from "@/lib/tools/print-layout";
import { sheetQuickStart } from "../print/sheetQuickStart";
import * as cl from "./certificateLog";

/** Stay legal navy, and a light navy tint. */
export const navy: RGB = [20, 33, 43];
export const navyTint: RGB = [232, 238, 243];

export function quickStartLayout(measure: Measure, updated: string): Doc {
  return sheetQuickStart(measure, {
    title: cl.title,
    subtitle: "Every check, certificate and renewal for up to 5 UK short lets",
    job: "Stay legal",
    accent: navy,
    tint: navyTint,
    version: cl.quickStartVersion,
    updated,
    site: cl.site,
    tabs: cl.tabs,
    steps: cl.steps,
    colourKey: [],
    statusKey: cl.statusKey,
    panel: cl.makeItYours,
    disclaimer: cl.disclaimer,
  });
}
