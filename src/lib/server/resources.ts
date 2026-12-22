import "server-only";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { complianceRules, figures, resourceFiles, resourcePacks, resourceRequests, resources } from "@/db/schema";
import { changedAnchors, type CheckerRule } from "@/lib/resources/rulesLink";
import { defaultSettings, settingsKey } from "@/data/resources.seed";
import { buildMenu, cleanContent, cleanPackContent, cleanSettings, isPublic, publicPack, publicResource, type MenuData } from "@/lib/resources/logic";
import { formatOrder, jobOrder, type FormatKey, type JobKey, type MenuColumn, type Pack, type Resource, type HeaderResources, type ResourceRequest, type ResourceSettings, type Upcoming } from "@/lib/resources/types";
import { formatDate, londonToday } from "@/lib/tools/figures";
import type { Emergency } from "@/lib/tools/welcome-guide/content";
import { EMERGENCY_KEY, emergencyHash, LINKED_CONTENT_NOTICE } from "@/lib/resources/emergency";
import { isLive, toolBySlug, toolLink, tools, jobs as toolJobs } from "@/content/tools/catalog";
import { getDb } from "./db";
import { getFigures } from "./figures";
import { intervalHash, intervalKeys, intervalRows, INTERVALS_KEY, INTERVALS_LABEL, type IntervalRow } from "@/lib/tools/certificates/intervals";
import { currentUser } from "./auth";

/** Saving anything in Admin › Resources refreshes this tag (menu, hub and pages update straight away). */
export const resourcesTag = "resources";

import { fileFromRow, packFromRow, resourceFromRow } from "@/lib/resources/rows";

export { fileFromRow, packFromRow, resourceFromRow };
const iso = (d: Date | string | null) => (d === null ? null : typeof d === "string" ? d : d.toISOString());
const col = (v: string | null): MenuColumn | null => (v === "checklists" || v === "templates" || v === "sheets" ? v : null);

/* ---- Settings ------------------------------------------------------------------------- */

export async function readResourceSettingsUncached(): Promise<ResourceSettings> {
  const rows = await getDb().select().from(figures).where(eq(figures.key, settingsKey));
  const v = rows[0]?.value;
  return cleanSettings(v && typeof v === "object" && "json" in v ? v.json : null, defaultSettings);
}

/* ---- Public data (cached; admin saves refresh it straight away) ---------------------- */

export type PublicResourceData = {
  today: string;
  settings: ResourceSettings;
  resources: Resource[];
  packs: Pack[];
  menu: MenuData;
  rulesLastChecked: string | null;
  /** The stored emergency numbers (Welcome guide builder figure), for template resources that link to them. */
  emergency: Emergency | null;
  /** Drafts shown as "Coming soon" (empty when the setting is off). Name, job, format and menu place only. */
  upcoming: Upcoming[];
  /** The usual intervals, from the stored figures (the certificate log's page; shared with the reminders tool). */
  intervals: IntervalRow[];
};

/** The stored emergency figure's content, if it's well formed. */
function validEmergency(v: unknown): Emergency | null {
  const e = v && typeof v === "object" && "json" in v ? (v as { json: Emergency }).json : null;
  return e && e.nations && Array.isArray(e.all) && Array.isArray(e.gasSteps) ? e : null;
}

export async function getPublicResourceData(): Promise<PublicResourceData> {
  "use cache";
  cacheLife("minutes");
  cacheTag(resourcesTag);
  cacheTag("figures");
  const today = londonToday();
  const fig = await getFigures();
  const rl = fig.rulesLastChecked?.value;
  const rulesLastChecked = typeof rl === "string" ? rl : null;
  const emergency = validEmergency(fig[EMERGENCY_KEY]?.value);
  const intervals = intervalRows(fig);
  const fallback: PublicResourceData = { today, settings: defaultSettings, resources: [], packs: [], menu: buildMenu([], [], defaultSettings, today), rulesLastChecked, emergency, upcoming: [], intervals };
  if (process.env.NEXT_PHASE === "phase-production-build") return fallback;
  try {
    const db = getDb();
    const [settings, rows, fileRows, packRows, draftRows, draftPacks] = await Promise.all([
      readResourceSettingsUncached(),
      db.select().from(resources).where(eq(resources.status, "published")).orderBy(asc(resources.title)),
      db.select().from(resourceFiles).where(eq(resourceFiles.archived, false)).orderBy(asc(resourceFiles.sortOrder)),
      db.select().from(resourcePacks).where(eq(resourcePacks.status, "published")).orderBy(asc(resourcePacks.title)),
      db.select({ slug: resources.slug, title: resources.title, job: resources.job, format: resources.format, menuColumn: resources.menuColumn, menuOrder: resources.menuOrder, content: resources.content }).from(resources).where(eq(resources.status, "draft")).orderBy(asc(resources.title)),
      db.select({ slug: resourcePacks.slug, title: resourcePacks.title, menuColumn: resourcePacks.menuColumn, menuOrder: resourcePacks.menuOrder, content: resourcePacks.content }).from(resourcePacks).where(eq(resourcePacks.status, "draft")).orderBy(asc(resourcePacks.title)),
    ]);
    const list = rows.map((r) => resourceFromRow(r, fileRows.filter((f) => f.resourceId === r.id).map(fileFromRow))).filter(isPublic).map(publicResource);
    const packs = packRows.map(packFromRow).filter(isPublic).map(publicPack);
    const upcoming: Upcoming[] = settings.showComingSoon
      ? [
          ...draftRows.map((r) => ({ kind: "resource" as const, slug: r.slug, title: r.title, forLine: cleanContent(r.content).forLine, job: (jobOrder.includes(r.job as JobKey) ? r.job : "time") as JobKey, format: (formatOrder.includes(r.format as FormatKey) ? r.format : "pdf") as FormatKey, menuColumn: col(r.menuColumn), menuOrder: r.menuOrder })),
          ...draftPacks.map((p) => {
            const c = cleanPackContent(p.content);
            return { kind: "pack" as const, slug: p.slug, title: p.title, forLine: c.forLine || c.description, job: null, format: "pack" as const, menuColumn: col(p.menuColumn), menuOrder: p.menuOrder, resources: c.resources };
          }),
        ]
      : [];
    const menuUpcoming = upcoming.map((u) => (u.kind === "pack" ? { ...u, title: cleanPackContent(draftPacks.find((p) => p.slug === u.slug)?.content).menuLabel || u.title } : u));
    return { today, settings, resources: list, packs, menu: buildMenu(list, packs, settings, today, menuUpcoming), rulesLastChecked, emergency, upcoming, intervals };
  } catch (error) {
    console.error("[resources] Using fallback data, database read failed:", error);
    return fallback;
  }
}

/* ---- Admin reads (never cached) -------------------------------------------------------- */

export async function adminResources(): Promise<Resource[]> {
  const db = getDb();
  const [rows, fileRows] = await Promise.all([db.select().from(resources).orderBy(asc(resources.title)), db.select().from(resourceFiles).orderBy(desc(resourceFiles.uploadedAt))]);
  return rows.map((r) => resourceFromRow(r, fileRows.filter((f) => f.resourceId === r.id).map(fileFromRow)));
}

export async function adminResource(id: string): Promise<Resource | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const db = getDb();
  const [rows, fileRows] = await Promise.all([db.select().from(resources).where(eq(resources.id, id)), db.select().from(resourceFiles).where(eq(resourceFiles.resourceId, id)).orderBy(desc(resourceFiles.uploadedAt))]);
  return rows[0] ? resourceFromRow(rows[0], fileRows.map(fileFromRow)) : null;
}

export async function adminPacks(): Promise<Pack[]> {
  return (await getDb().select().from(resourcePacks).orderBy(asc(resourcePacks.title))).map(packFromRow);
}

export async function adminRequests(): Promise<ResourceRequest[]> {
  const rows = await getDb().select().from(resourceRequests).orderBy(desc(resourceRequests.createdAt));
  return rows.map((r) => ({ id: r.id, idea: r.idea, email: r.email, message: r.message, status: r.status, note: r.note, createdAt: iso(r.createdAt)!, closedAt: iso(r.closedAt) }));
}

/** The mega menu's data, or null while the section isn't live. */
export async function getHeaderResources(): Promise<HeaderResources | null> {
  const d = await getPublicResourceData();
  // Live, and at least one published resource or pack in the menu: never an empty menu.
  if (!d.settings.sectionLive || !d.menu.columns.some((c) => c.items.length)) return null;
  const popular = d.settings.popularTools
    .map((s) => toolBySlug(s))
    .filter((t) => t && isLive(t))
    .map((t) => ({ name: t!.name, href: toolLink(t!), icon: toolJobs[t!.job].icon }));
  return {
    columns: d.menu.columns,
    newTab: d.settings.menuNewTab,
    bandLeft: d.settings.bandLeft,
    bandRight: d.settings.bandRight,
    rulesLastChecked: d.rulesLastChecked ? formatDate(d.rulesLastChecked) : null,
    popular,
    toolsCount: tools.filter((t) => isLive(t)).length,
  };
}

/* ---- Downloads (never cached) ---------------------------------------------------------- */

/** A published resource with its current files (storage keys included, server only). */
export async function publishedResource(slug: string): Promise<Resource | null> {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const db = getDb();
  const [row] = await db.select().from(resources).where(and(eq(resources.slug, slug), eq(resources.status, "published")));
  if (!row) return null;
  const files = await db.select().from(resourceFiles).where(and(eq(resourceFiles.resourceId, row.id), eq(resourceFiles.archived, false)));
  return resourceFromRow(row, files.map(fileFromRow));
}

export async function publishedPack(slug: string): Promise<Pack | null> {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const [row] = await getDb().select().from(resourcePacks).where(and(eq(resourcePacks.slug, slug), eq(resourcePacks.status, "published")));
  return row ? packFromRow(row) : null;
}

/** One more download, in total only: nothing about the visitor is stored. */
export async function countDownload(kind: "resource" | "pack", id: string) {
  const t = kind === "resource" ? resources : resourcePacks;
  await getDb().update(t).set({ downloads: sql`${t.downloads} + 1` }).where(eq(t.id, id));
}

/** For downloads and preview images: a published resource, or any resource for a signed-in admin user (the draft preview). */
export async function resourceForFiles(slug: string): Promise<{ r: Resource; draftPreview: boolean } | null> {
  const r = await publishedResource(slug);
  if (r) return { r, draftPreview: false };
  if (!/^[a-z0-9-]{1,80}$/.test(slug) || !(await currentUser())) return null;
  const [row] = await getDb().select().from(resources).where(eq(resources.slug, slug));
  if (!row) return null;
  const files = await getDb().select().from(resourceFiles).where(and(eq(resourceFiles.resourceId, row.id), eq(resourceFiles.archived, false)));
  return { r: resourceFromRow(row, files.map(fileFromRow)), draftPreview: true };
}

/* ---- Linked Rules Hub cards (admin notice) --------------------------------------------- */

/** The compliance checker rules (for fingerprints of linked Rules Hub cards). */
export async function checkerRules(): Promise<CheckerRule[]> {
  const rows = await getDb().select().from(complianceRules);
  return rows.map((r) => ({ ruleId: r.ruleId, rulesHubAnchor: r.rulesHubAnchor, title: r.title, status: r.status, summary: r.summary, summaryOther: r.summaryOther, whatToDo: r.whatToDo, sourceTitle: r.sourceTitle, sourceUrl: r.sourceUrl, active: r.active }));
}

/** Linked stored content (e.g. the emergency numbers) that changed since this resource's files were made: labels for the admin notice. */
export async function linkedChangesFor(r: Resource): Promise<string[]> {
  const snap = r.content.linkedSnapshot;
  if (!snap.length) return [];
  const out: string[] = [];
  for (const s of snap) {
    if (s.key === INTERVALS_KEY) {
      // The certificate log's workbook was built from these stored intervals.
      const rows = await getDb().select().from(figures).where(inArray(figures.key, intervalKeys));
      if (intervalHash(Object.fromEntries(rows.map((r) => [r.key, r.value]))) !== s.hash) out.push(INTERVALS_LABEL);
      continue;
    }
    const [row] = await getDb().select().from(figures).where(eq(figures.key, s.key));
    const e = s.key === EMERGENCY_KEY ? validEmergency(row?.value) : null;
    if (!e || emergencyHash(e) !== s.hash) out.push(s.label);
  }
  return out;
}
export { LINKED_CONTENT_NOTICE };

/** Linked Rules Hub anchors whose card or checker rule changed since this resource's files were made. */
export async function ruleChangesFor(r: Resource, checker?: CheckerRule[]): Promise<string[]> {
  if (!r.content.rulesSnapshot.length) return [];
  return changedAnchors(r.content.rulesSnapshot, undefined, checker ?? (await checkerRules()));
}
