import "server-only";
import { inArray } from "drizzle-orm";
import { figures } from "@/db/schema";
import { figuresSeed } from "@/data/figures.seed";
import { readContent, type Content } from "@/lib/tools/guest-messages";
import type { Figures } from "@/lib/tools/figures";
import { getDb } from "./db";

const KEYS = ["guestMessages.library", "houseRules.checker"];

/** The template library straight from the database (admin), with the seed filling any missing row. */
export async function readMessageContentUncached(): Promise<{ content: Content; seeded: boolean }> {
  const seed: Figures = Object.fromEntries(figuresSeed.filter((f) => KEYS.includes(f.key)).map((f) => [f.key, f]));
  const rows = await getDb().select().from(figures).where(inArray(figures.key, KEYS));
  const map: Figures = { ...seed };
  for (const r of rows) map[r.key] = { key: r.key, value: r.value, unit: r.unit, label: r.label, sourceTitle: r.sourceTitle, sourceUrl: r.sourceUrl, lastChecked: r.lastChecked, verify: r.verify };
  return { content: readContent(map), seeded: rows.some((r) => r.key === "guestMessages.library") };
}
