import { getFigures } from "@/lib/server/figures";
import { pickFigures } from "@/lib/tools/figures";
import { figureKeys } from "@/lib/tools/cleaning-fee";
import { CleaningTool } from "./CleaningTool";

/** Server side: reads the stored figures (cached) and hands the browser only what it needs. */
export async function CleaningSection() {
  const figures = await getFigures();
  return <CleaningTool figures={pickFigures(figures, figureKeys)} />;
}
