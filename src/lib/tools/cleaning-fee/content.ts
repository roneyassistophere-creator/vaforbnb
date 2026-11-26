import type { defaults, example, model, notes, wording } from "@/data/cleaningFee";
import { jsonFigure, numberFigure, type Figures } from "@/lib/tools/figures";

export type Model = typeof model;
export type Content = {
  model: Model;
  defaults: typeof defaults;
  example: typeof example;
  notes: typeof notes;
  wording: typeof wording;
  fees: { hostOnly: number; split: number; direct: number };
  vatRate: number;
  feesLastChecked: string;
};

export const figureKeys = ["cleaningFee.content", "fees.airbnbHostOnlyPercent", "fees.airbnbSplitHostPercent", "fees.directCardPercent", "vat.standardRate", "feesLastChecked"];

export function readContent(figures: Figures): Content {
  const c = jsonFigure<{ model: Model; defaults: typeof defaults; example: typeof example; notes: typeof notes; wording: typeof wording }>(figures, "cleaningFee.content");
  if (!c.model || !Array.isArray(c.model.roundingOptions) || !c.defaults || !c.example || !c.wording) throw new Error("Cleaning fee figures: cleaningFee.content is missing or malformed.");
  const lc = figures.feesLastChecked?.value;
  return {
    ...c,
    fees: { hostOnly: numberFigure(figures, "fees.airbnbHostOnlyPercent") / 100, split: numberFigure(figures, "fees.airbnbSplitHostPercent") / 100, direct: numberFigure(figures, "fees.directCardPercent") / 100 },
    vatRate: numberFigure(figures, "vat.standardRate") / 100,
    feesLastChecked: typeof lc === "string" ? lc : "",
  };
}
