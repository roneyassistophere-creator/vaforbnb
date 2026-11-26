import { getFigures } from "@/lib/server/figures";
import { pickFigures } from "@/lib/tools/figures";
import { figureKeys } from "@/lib/tools/hosting-time";
import { HostingTool } from "./HostingTool";

/** Server side: reads the stored figures (cached) and hands the browser only what it needs. */
export async function HostingSection() {
  const figures = await getFigures();
  return <HostingTool figures={pickFigures(figures, figureKeys)} />;
}
