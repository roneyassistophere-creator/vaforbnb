import { getFigures } from "@/lib/server/figures";
import { pickFigures } from "@/lib/tools/figures";
import { figureKeys } from "@/lib/tools/welcome-guide";
import { GuideTool } from "./GuideTool";

/** Server side: reads the stored content (cached) and hands the browser only what it needs. */
export async function GuideSection() {
  const figures = await getFigures();
  return <GuideTool figures={pickFigures(figures, figureKeys)} />;
}
