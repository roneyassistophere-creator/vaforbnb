import "server-only";
import { eq } from "drizzle-orm";
import { figures } from "@/db/schema";
import { figuresSeed } from "@/data/figures.seed";
import { EMERGENCY_KEY } from "@/lib/resources/emergency";
import type { Emergency } from "@/lib/tools/welcome-guide/content";
import { getDb } from "./db";

/** The stored emergency numbers (database copy, or the seed if it isn't there yet). */
export async function readEmergencyUncached(): Promise<Emergency> {
  const [row] = await getDb().select().from(figures).where(eq(figures.key, EMERGENCY_KEY));
  const v = (row?.value ?? figuresSeed.find((f) => f.key === EMERGENCY_KEY)!.value) as { json: Emergency };
  return v.json;
}

