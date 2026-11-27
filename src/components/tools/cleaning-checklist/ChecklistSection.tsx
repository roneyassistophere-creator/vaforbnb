import { getFigures } from "@/lib/server/figures";
import { pickFigures } from "@/lib/tools/figures";
import { figureKeys } from "@/lib/tools/cleaning-checklist";
import { ChecklistTool } from "./ChecklistTool";

/** Server side: reads the stored library (cached) and hands the browser only what it needs. */
export async function ChecklistSection() {
  const figures = await getFigures();
  return <ChecklistTool figures={pickFigures(figures, figureKeys)} />;
}
