import { getFigures } from "@/lib/server/figures";
import { pickFigures } from "@/lib/tools/figures";
import { figureKeys } from "@/lib/tools/guest-messages";
import { MessagesTool } from "./MessagesTool";

/** Server side: reads the stored template library (cached) and hands the browser only what it needs. */
export async function MessagesSection() {
  const figures = await getFigures();
  return <MessagesTool figures={pickFigures(figures, figureKeys)} />;
}
