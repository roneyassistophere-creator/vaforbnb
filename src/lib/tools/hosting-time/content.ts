import type { example, model, quick, tasks, tips, wording } from "@/data/hostingTime";
import { jsonFigure, type Figures } from "@/lib/tools/figures";

export type Model = typeof model;
export type TaskDef = (typeof tasks)[number];
export type QuickDefs = typeof quick;
export type Tip = (typeof tips)[number] & { tool?: string; href?: string; linkLabel?: string };
export type Content = { model: Model; tasks: TaskDef[]; quick: QuickDefs; tips: Tip[]; wording: typeof wording; example: typeof example; wage: { rate: number; from: string } };

export const figureKeys = ["hostingTime.content", "wage.nationalLivingWage"];

export function readContent(figures: Figures): Content {
  const c = jsonFigure<Omit<Content, "wage">>(figures, "hostingTime.content");
  if (!c.model || !Array.isArray(c.tasks) || !c.quick || !Array.isArray(c.tips) || !c.wording) throw new Error("Hosting time figures: hostingTime.content is missing or malformed.");
  const wage = jsonFigure<{ rate: number; from: string }>(figures, "wage.nationalLivingWage");
  return { ...c, wage };
}
