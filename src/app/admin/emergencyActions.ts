"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { figures } from "@/db/schema";
import { figuresSeed } from "@/data/figures.seed";
import { EMERGENCY_KEY, nationOrder } from "@/lib/resources/emergency";
import { requireUser } from "@/lib/server/auth";
import { readEmergencyUncached } from "@/lib/server/emergency";
import { getDb } from "@/lib/server/db";
import { audit } from "@/lib/server/events";
import { isIsoDate } from "@/lib/tools/figures";
import type { Emergency } from "@/lib/tools/welcome-guide/content";

const clean = (v: FormDataEntryValue | null, max = 160) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

/**
 * Save the emergency numbers and "If you smell gas" steps (admins only). One
 * figure feeds the Welcome guide builder and the Welcome book template, so
 * both change straight away; the template's admin record then shows
 * "Linked content has changed" until new files are uploaded.
 */
export async function saveEmergencyAction(form: FormData) {
  const user = await requireUser("admin");
  const before = await readEmergencyUncached();
  const next: Emergency = structuredClone(before);
  const errors: string[] = [];
  next.all = before.all.map((a) => ({ ...a, number: clean(form.get(`all.${a.id}`)) }));
  for (const n of nationOrder) {
    const power = clean(form.get(`${n.id}.power`));
    const prev = before.nations[n.id].power;
    next.nations[n.id] = {
      medical: { ...before.nations[n.id].medical, number: clean(form.get(`${n.id}.medical`), 200) },
      gas: { ...before.nations[n.id].gas, number: clean(form.get(`${n.id}.gas`)) },
      // Blank: the nation uses the all-UK power cut number.
      ...(power ? { power: { label: prev?.label ?? "Power cut", source: prev?.source ?? "", number: power } } : {}),
    };
  }
  next.gasSteps = String(form.get("gasSteps") ?? "")
    .split("\n")
    .map((l) => l.replace(/^\s*\d+[.)]\s*/, "").trim())
    .filter(Boolean)
    .slice(0, 8);
  const checked = clean(form.get("checked"), 10);
  next.checked = checked;
  if (!isIsoDate(checked)) errors.push("the checked date");
  if (next.all.some((a) => !a.number) || nationOrder.some((n) => !next.nations[n.id].medical.number || !next.nations[n.id].gas.number)) errors.push("every number");
  if (next.gasSteps.length < 2) errors.push("at least 2 gas steps");
  if (errors.length) redirect(`/admin/emergency-numbers?error=${encodeURIComponent(`Not saved: fill in ${errors.join(", ")}.`)}`);
  const changed = [
    ...next.all.filter((a, i) => a.number !== before.all[i].number).map((a) => `${a.id} ${before.all.find((b) => b.id === a.id)?.number} → ${a.number}`),
    ...nationOrder.flatMap((n) => (["medical", "gas"] as const).filter((k) => next.nations[n.id][k].number !== before.nations[n.id][k].number).map((k) => `${n.label} ${k} ${before.nations[n.id][k].number} → ${next.nations[n.id][k].number}`)),
    ...nationOrder.filter((n) => (next.nations[n.id].power?.number ?? "") !== (before.nations[n.id].power?.number ?? "")).map((n) => `${n.label} power ${before.nations[n.id].power?.number ?? "(all-UK)"} → ${next.nations[n.id].power?.number ?? "(all-UK)"}`),
    ...(JSON.stringify(next.gasSteps) !== JSON.stringify(before.gasSteps) ? ["gas steps"] : []),
    ...(next.checked !== before.checked ? [`checked ${next.checked}`] : []),
  ];
  const seed = figuresSeed.find((f) => f.key === EMERGENCY_KEY)!;
  await getDb()
    .insert(figures)
    .values({ key: EMERGENCY_KEY, value: { json: next }, unit: null, label: seed.label, sourceTitle: seed.sourceTitle, sourceUrl: seed.sourceUrl, lastChecked: next.checked, verify: seed.verify })
    .onConflictDoUpdate({ target: figures.key, set: { value: { json: next }, lastChecked: next.checked, updatedAt: new Date() } });
  await audit(user.email, "edit", "figure", EMERGENCY_KEY, `Emergency numbers: ${changed.join("; ") || "no changes"}`);
  updateTag("figures");
  redirect("/admin/emergency-numbers?saved=1");
}
