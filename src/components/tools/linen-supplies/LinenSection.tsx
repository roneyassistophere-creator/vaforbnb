import { getFigures } from "@/lib/server/figures";
import { pickFigures } from "@/lib/tools/figures";
import { figureKeys } from "@/lib/tools/linen-supplies";
import { LinenTool } from "./LinenTool";

/** Server side: reads the stored figures (cached) and hands the browser only what it needs. */
export async function LinenSection() {
  const figures = await getFigures();
  return <LinenTool figures={pickFigures(figures, figureKeys)} />;
}
