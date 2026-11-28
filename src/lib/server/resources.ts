import "server-only";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { figures, resourceFiles, resourcePacks, resourceRequests, resources, type ResourceFileRow, type ResourcePackRow, type ResourceRow } from "@/db/schema";
import { defaultSettings, settingsKey } from "@/data/resources.seed";
import { buildMenu, cleanContent, cleanPackContent, cleanSettings, isPublic, publicPack, publicResource, type MenuData } from "@/lib/resources/logic";
import { formatOrder, jobOrder, type FileVersion, type FormatKey, type JobKey, type MenuColumn, type Pack, type Resource, type HeaderResources, type ResourceRequest, type ResourceSettings, type Status } from "@/lib/resources/types";
import { formatDate, londonToday } from "@/lib/tools/figures";
import { isLive, toolBySlug, toolLink, tools, jobs as toolJobs } from "@/content/tools/catalog";
import { getDb } from "./db";
import { getFigures } from "./figures";
import { currentUser } from "./auth";

/** Saving anything in Admin › Resources refreshes this tag (menu, hub and pages update straight away). */
export const resourcesTag = "resources";

const iso = (d: Date | string | null) => (d === null ? null : typeof d === "string" ? d : d.toISOString());
const col = (v: string | null): MenuColumn | null => (v === "checklists" || v === "templates" || v === "sheets" ? v : null);
const status = (v: string): Status => (v === "published" || v === "archived" ? v : "draft");

export function fileFromRow(f: ResourceFileRow): FileVersion {
  return { id: f.id, kind: f.kind === "preview" ? "preview" : "file", formatLabel: f.formatLabel, version: f.version, key: f.key, filename: f.filename, contentType: f.contentType, size: f.size, pages: f.pages, width: f.width, height: f.height, alt: f.alt, sortOrder: f.sortOrder, archived: f.archived, uploadedAt: iso(f.uploadedAt)!, uploadedBy: f.uploadedBy };
}

export function resourceFromRow(r: ResourceRow, files: FileVersion[]): Resource {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    job: (jobOrder.includes(r.job as JobKey) ? r.job : "time") as JobKey,
    format: (formatOrder.includes(r.format as FormatKey) ? r.format : "pdf") as FormatKey,
    status: status(r.status),
    featured: r.featured,
    menuColumn: col(r.menuColumn),
    menuOrder: r.menuOrder,
    content: cleanContent(r.content),
    publishedAt: iso(r.publishedAt),
    newUntil: r.newUntil,
    lastUpdated: r.lastUpdated,
    downloads: r.downloads,
    files,
    createdAt: iso(r.createdAt)!,
    createdBy: r.createdBy,
    updatedAt: iso(r.updatedAt)!,
    updatedBy: r.updatedBy,
  };
}

export function packFromRow(p: ResourcePackRow): Pack {
  return { id: p.id, slug: p.slug, title: p.title, status: status(p.status), featured: p.featured, menuColumn: col(p.menuColumn), menuOrder: p.menuOrder, content: cleanPackContent(p.content), downloads: p.downloads, createdAt: iso(p.createdAt)!, createdBy: p.createdBy, updatedAt: iso(p.updatedAt)!, updatedBy: p.updatedBy };
}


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
};

export async function getPublicResourceData(): Promise<PublicResourceData> {
  "use cache";
  cacheLife("minutes");
  cacheTag(resourcesTag);
  cacheTag("figures");
  const today = londonToday();
  const fig = await getFigures();
  const rl = fig.rulesLastChecked?.value;
  const rulesLastChecked = typeof rl === "string" ? rl : null;
  const fallback: PublicResourceData = { today, settings: defaultSettings, resources: [], packs: [], menu: buildMenu([], [], defaultSettings, today), rulesLastChecked };
  if (process.env.NEXT_PHASE === "phase-production-build") return fallback;
  try {
    const db = getDb();
    const [settings, rows, fileRows, packRows] = await Promise.all([
      readResourceSettingsUncached(),
      db.select().from(resources).where(eq(resources.status, "published")).orderBy(asc(resources.title)),
      db.select().from(resourceFiles).where(eq(resourceFiles.archived, false)).orderBy(asc(resourceFiles.sortOrder)),
      db.select().from(resourcePacks).where(eq(resourcePacks.status, "published")).orderBy(asc(resourcePacks.title)),
    ]);
    const list = rows.map((r) => resourceFromRow(r, fileRows.filter((f) => f.resourceId === r.id).map(fileFromRow))).filter(isPublic).map(publicResource);
    const packs = packRows.map(packFromRow).filter(isPublic).map(publicPack);
    return { today, settings, resources: list, packs, menu: buildMenu(list, packs, settings, today), rulesLastChecked };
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
