import "server-only";
import { eq } from "drizzle-orm";
import { figures } from "@/db/schema";
import { figuresSeed } from "@/data/figures.seed";
import { checkLibrary, libraryKey, type Library } from "@/lib/tools/cleaning-checklist";
import { getDb } from "./db";

/** The checklist library straight from the database (admin), or the seed if it isn't stored yet. */
export async function readChecklistLibraryUncached(): Promise<{ library: Library; seeded: boolean }> {
  const rows = await getDb().select().from(figures).where(eq(figures.key, libraryKey));
  const v = rows[0]?.value;
  if (v && typeof v === "object" && "json" in v) return { library: checkLibrary(v.json), seeded: true };
  const seed = figuresSeed.find((f) => f.key === libraryKey)!;
  return { library: checkLibrary((seed.value as { json: unknown }).json), seeded: false };
}
