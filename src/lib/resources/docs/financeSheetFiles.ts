/**
 * Monthly finance sheet: the 1-page PDF quick start (shared spreadsheet quick
 * start layout). The workbook is the supplied file (v1.1 changes only its Start here address).
 */
import type { Doc, Measure, RGB } from "@/lib/tools/print-layout";
import { sheetQuickStart } from "../print/sheetQuickStart";
import * as fs from "./financeSheet";

export const green: RGB = [31, 107, 69];
export const greenTint: RGB = [227, 243, 234];

export function layout(measure: Measure, updated: string): Doc {
  return sheetQuickStart(measure, {
    title: fs.title,
    subtitle: "Track income, costs and profit for up to 5 UK short lets",
    job: "Know my numbers",
    accent: green,
    tint: greenTint,
    version: fs.quickStartVersion,
    updated,
    site: fs.site,
    tabs: fs.tabs,
    steps: fs.steps,
    colourKey: fs.colourKey,
    panel: fs.makeItYours,
    disclaimer: fs.disclaimer,
  });
}
