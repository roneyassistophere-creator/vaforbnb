"use server";

import { updateTag } from "next/cache";
import { figures } from "@/db/schema";
import { figuresSeed } from "@/data/figures.seed";
import { requireUser } from "@/lib/server/auth";
import { readChecklistLibraryUncached } from "@/lib/server/cleaningChecklist";
import { getDb } from "@/lib/server/db";
import { audit } from "@/lib/server/events";
import { coverage, libraryKey, validateLibrary, type Library } from "@/lib/tools/cleaning-checklist";
import { londonToday } from "@/lib/tools/figures";

function changeSummary(before: Library, after: Library): string {
  const parts: string[] = [];
  const b = new Map(before.items.map((i) => [i.id, JSON.stringify(i)]));
  const a = new Map(after.items.map((i) => [i.id, JSON.stringify(i)]));
  const added = [...a.keys()].filter((k) => !b.has(k)).length;
  const removed = [...b.keys()].filter((k) => !a.has(k)).length;
  const edited = [...a.keys()].filter((k) => b.has(k) && b.get(k) !== a.get(k)).length;
  if (added) parts.push(`${added} added`);
  if (edited) parts.push(`${edited} edited`);
  if (removed) parts.push(`${removed} removed`);
  for (const l of after.languages) {
    const was = before.languages.find((x) => x.code === l.code);
    if (!was) parts.push(`language ${l.code} added`);
    else if (was.approved !== l.approved) parts.push(`${l.code} ${l.approved ? "approved" : "unapproved"} (${Math.round(coverage(after, l.code) * 100)}% translated)`);
  }
  for (const k of ["areas", "rules", "cleanTypes", "defaultRestock", "labels"] as const) if (JSON.stringify(before[k]) !== JSON.stringify(after[k])) parts.push(`${k} changed`);
  return parts.join(", ") || "no content changes";
}

/** Save the cleaning checklist library (admins and editors): validated, version bumped, logged, live straight away. */
export async function saveChecklistLibraryAction(next: Library): Promise<{ ok: boolean; message: string; errors?: string[]; version?: number }> {
  const user = await requireUser();
  const { library: before } = await readChecklistLibraryUncached();
  const errors = validateLibrary(next);
  if (errors.length) return { ok: false, message: `Not saved: fix ${errors.length} ${errors.length === 1 ? "problem" : "problems"} first.`, errors };
  const today = londonToday();
  const saved: Library = { ...next, library: { version: before.library.version + 1, versionDate: today, lastReviewed: today } };
  const seed = figuresSeed.find((f) => f.key === libraryKey)!;
  const label = `Cleaning checklist generator: library v${saved.library.version} (items, areas, clean types, minutes, translations, photo naming, pre-arrival threshold)`;
  await getDb()
    .insert(figures)
    .values({ key: libraryKey, value: { json: saved }, unit: null, label, sourceTitle: seed.sourceTitle, sourceUrl: seed.sourceUrl, lastChecked: today, verify: seed.verify })
    .onConflictDoUpdate({ target: figures.key, set: { value: { json: saved }, label, lastChecked: today, updatedAt: new Date() } });
  await audit(user.email, "edit", "cleaning-checklist", libraryKey, `Cleaning checklist v${saved.library.version}: ${changeSummary(before, saved)}`);
  updateTag("figures");
  return { ok: true, message: `Saved as version ${saved.library.version}. The free tool uses it straight away.`, version: saved.library.version };
}
