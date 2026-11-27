"use server";

import { updateTag } from "next/cache";
import { figures } from "@/db/schema";
import { figuresSeed } from "@/data/figures.seed";
import { requireUser } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { audit } from "@/lib/server/events";
import { readMessageContentUncached } from "@/lib/server/messages";
import { londonToday } from "@/lib/tools/figures";
import { validateLibrary, type Library } from "@/lib/tools/guest-messages";

const KEY = "guestMessages.library";

/** What changed, in a line for the audit log. */
function changeSummary(before: Library, after: Library): string {
  const parts: string[] = [];
  const t = (l: Library) => l.templates.map((x) => JSON.stringify(x));
  const b = new Set(t(before));
  const a = new Set(t(after));
  const changed = [...a].filter((x) => !b.has(x)).length;
  const removed = [...b].filter((x) => !a.has(x)).length;
  if (changed) parts.push(`${changed} template${changed === 1 ? "" : "s"} added or edited`);
  if (removed && removed !== changed) parts.push(`${removed} replaced or removed`);
  for (const k of ["situations", "rules", "plan", "fields", "groups", "example"] as const) if (JSON.stringify(before[k]) !== JSON.stringify(after[k])) parts.push(`${k} changed`);
  return parts.join(", ") || "no content changes";
}

/** Save the guest message template library (admins and editors). Bumps the version and last-reviewed date. */
export async function saveMessageLibraryAction(next: Library): Promise<{ ok: boolean; message: string; errors?: string[]; version?: number }> {
  const user = await requireUser();
  const { content } = await readMessageContentUncached();
  const { discrimination, ...before } = content;
  const errors = validateLibrary(next, discrimination);
  if (errors.length) return { ok: false, message: `Not saved: fix ${errors.length} ${errors.length === 1 ? "problem" : "problems"} first.`, errors };
  const today = londonToday();
  const saved: Library = { ...next, library: { version: before.library.version + 1, versionDate: today, lastReviewed: today } };
  const seed = figuresSeed.find((f) => f.key === KEY)!;
  const label = `Guest message generator: template library v${saved.library.version} (situations, templates, safety word lists, plan timings)`;
  await getDb()
    .insert(figures)
    .values({ key: KEY, value: { json: saved }, unit: null, label, sourceTitle: seed.sourceTitle, sourceUrl: null, lastChecked: today, verify: seed.verify })
    .onConflictDoUpdate({ target: figures.key, set: { value: { json: saved }, label, lastChecked: today, updatedAt: new Date() } });
  await audit(user.email, "edit", "message-templates", KEY, `Message templates v${saved.library.version}: ${changeSummary(before, saved)}`);
  updateTag("figures");
  return { ok: true, message: `Saved as version ${saved.library.version}. The free tool uses it straight away.`, version: saved.library.version };
}
