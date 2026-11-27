import type * as ls from "@/data/linenSupplies";
import { jsonFigure, type Figures } from "@/lib/tools/figures";

export type { Unit } from "@/data/linenSupplies";
export type Content = {
  model: typeof ls.model;
  bedSizes: typeof ls.bedSizes;
  figures: typeof ls.figures;
  units: typeof ls.units;
  supplies: typeof ls.supplies;
  wording: typeof ls.wording;
  example: typeof ls.example;
};
export type SupplyDef = Content["supplies"][number];

export const figureKeys = ["linenSupplies.content"];

export function readContent(figures: Figures): Content {
  const c = jsonFigure<Content>(figures, "linenSupplies.content");
  if (!c.figures || !Array.isArray(c.supplies) || !Array.isArray(c.bedSizes)) throw new Error("Linen and supplies figures: linenSupplies.content is missing or malformed.");
  return c;
}
