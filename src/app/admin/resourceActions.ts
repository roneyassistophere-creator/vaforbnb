"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { figures, resourceFiles, resourcePacks, resourceRequests, resources } from "@/db/schema";
import { settingsKey } from "@/data/resources.seed";
import { requireUser } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { audit } from "@/lib/server/events";
import { adminPacks, adminResource, adminResources, readResourceSettingsUncached, resourcesTag } from "@/lib/server/resources";
import { cleanContent, cleanPackContent, cleanSettings, draftProblems, packProblems, publish, publishProblems, type Problems } from "@/lib/resources/logic";
import { formatOrder, jobOrder, type FormatKey, type JobKey, type MenuColumn, type RequestStatus, type ResourceContent, type ResourceSettings, type Status } from "@/lib/resources/types";
import { londonToday } from "@/lib/tools/figures";
import { syncPack, syncPacksFor } from "@/lib/server/packs";

type Result = { ok: boolean; message: string; problems?: Problems; id?: string };

/** The menu, hub and resource pages refresh straight away (no rebuild or redeploy). */
function refresh(settings = false) {
  updateTag(resourcesTag);
  if (settings) updateTag("figures");
}

const oneOf = <T extends string>(v: unknown, allowed: readonly T[], d: T): T => (allowed.includes(v as T) ? (v as T) : d);
const column = (v: unknown): MenuColumn | null => (v === "checklists" || v === "templates" || v === "sheets" ? v : null);
const order = (v: unknown) => (Number.isInteger(Number(v)) ? Math.max(0, Math.min(9999, Number(v))) : 0);
const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const problemText = (p: Problems) => `Not saved: ${Object.values(p).join(" ")}`;

/* ---- Resources ------------------------------------------------------------------------- */

export async function createResourceAction(input: { title: string; slug: string; job: string; format: string }): Promise<Result> {
  const user = await requireUser();
  const title = String(input.title ?? "").trim().slice(0, 160);
  const slug = String(input.slug ?? "").trim().toLowerCase();
  const all = await adminResources();
  const p = draftProblems({ title, slug }, all);
  if (Object.keys(p).length) return { ok: false, message: problemText(p), problems: p };
  const job = oneOf(input.job, jobOrder, "time");
  const format = oneOf(input.format, formatOrder, "pdf");
  const [row] = await getDb()
    .insert(resources)
    .values({ slug, title, job, format, content: { ...cleanContent({}), h1: title }, createdBy: user.email, updatedBy: user.email })
    .returning({ id: resources.id });
  await audit(user.email, "create", "resource", row.id, `Created draft resource “${title}” (${slug})`);
  refresh();
  return { ok: true, message: "Draft created.", id: row.id };
}

export type ResourcePatch = {
  title: string;
  slug: string;
  job: JobKey;
  format: FormatKey;
  featured: boolean;
  menuColumn: MenuColumn | null;
  menuOrder: number;
  content: ResourceContent;
  /** Set by hand ("last updated" without a new file). */
  lastUpdated: string | null;
  newUntil: string | null;
};

/** Save a resource. A published resource stays published only if it still passes the publishing checks. */
export async function saveResourceAction(id: string, patch: ResourcePatch): Promise<Result> {
  const user = await requireUser();
  const before = await adminResource(id);
  if (!before) return { ok: false, message: "That resource no longer exists." };
  const all = await adminResources();
  const next = {
    ...before,
    title: String(patch.title ?? "").trim().slice(0, 160),
    slug: String(patch.slug ?? "").trim().toLowerCase(),
    job: oneOf(patch.job, jobOrder, before.job),
    format: oneOf(patch.format, formatOrder, before.format),
    featured: !!patch.featured,
    menuColumn: column(patch.menuColumn),
    menuOrder: order(patch.menuOrder),
    content: cleanContent(patch.content),
    lastUpdated: isDate(patch.lastUpdated) ? patch.lastUpdated : before.lastUpdated,
    newUntil: isDate(patch.newUntil) ? patch.newUntil : before.newUntil,
  };
  const p = before.status === "published" ? publishProblems(next, all, id) : draftProblems(next, all, id);
  if (Object.keys(p).length) return { ok: false, message: problemText(p), problems: p };
  if (before.slug !== next.slug && before.status === "published" && user.role !== "admin") return { ok: false, message: "Only admins can change the slug of a published resource." };
  await getDb()
    .update(resources)
    .set({ title: next.title, slug: next.slug, job: next.job, format: next.format, featured: next.featured, menuColumn: next.menuColumn, menuOrder: next.menuOrder, content: next.content, lastUpdated: next.lastUpdated, newUntil: next.newUntil, updatedAt: new Date(), updatedBy: user.email })
    .where(eq(resources.id, id));
  const changed = (["title", "slug", "job", "format", "featured", "menuColumn", "menuOrder", "lastUpdated", "newUntil"] as const).filter((k) => before[k] !== next[k]);
  const contentChanged = (Object.keys(next.content) as (keyof ResourceContent)[]).filter((k) => JSON.stringify(before.content[k]) !== JSON.stringify(next.content[k]));
  await audit(user.email, "edit", "resource", id, `Edited “${next.title}”: ${[...changed, ...contentChanged].join(", ") || "no changes"}`, { slug: before.slug, menuColumn: before.menuColumn, menuOrder: before.menuOrder }, { slug: next.slug, menuColumn: next.menuColumn, menuOrder: next.menuOrder });
  refresh();
  return { ok: true, message: before.status === "published" ? "Saved. The live site shows it straight away." : "Draft saved." };
}

/** Publish, unpublish (back to draft) or archive. Admins only; publishing runs the checks. */
export async function setResourceStatusAction(id: string, to: Status): Promise<Result> {
  const user = await requireUser("admin");
  const r = await adminResource(id);
  if (!r) return { ok: false, message: "That resource no longer exists." };
  const target = oneOf(to, ["draft", "published", "archived"] as const, "draft");
  let set: Partial<typeof resources.$inferInsert> = { status: target };
  if (target === "published") {
    const p = publishProblems(r, await adminResources(), id);
    if (Object.keys(p).length) return { ok: false, message: `Can’t publish yet: ${Object.values(p).join(" ")}`, problems: p };
    const settings = await readResourceSettingsUncached();
    const pub = publish(r, new Date().toISOString(), settings.newDays);
    set = { status: "published", publishedAt: new Date(pub.publishedAt!), newUntil: pub.newUntil, lastUpdated: pub.lastUpdated };
  }
  await getDb()
    .update(resources)
    .set({ ...set, updatedAt: new Date(), updatedBy: user.email })
    .where(eq(resources.id, id));
  await audit(user.email, target === "published" ? "publish" : target === "archived" ? "archive" : "unpublish", "resource", id, `“${r.title}”: ${r.status} → ${target}`, { status: r.status }, { status: target });
  // Packs that include it rebuild their "Download all" (a newly published member is added, an unpublished one left out).
  await syncPacksFor(r.slug);
  refresh();
  return { ok: true, message: target === "published" ? "Published. It’s on the live site now." : target === "archived" ? "Archived. It no longer shows anywhere on the site." : "Moved back to draft. It no longer shows on the site." };
}

/** Remove a preview image (download files are never deleted, only archived by a newer version). */
export async function removePreviewAction(fileId: string): Promise<Result> {
  const user = await requireUser();
  const [f] = await getDb().select().from(resourceFiles).where(eq(resourceFiles.id, fileId));
  if (!f || f.kind !== "preview") return { ok: false, message: "That preview no longer exists." };
  await getDb().update(resourceFiles).set({ archived: true }).where(eq(resourceFiles.id, fileId));
  await audit(user.email, "edit", "resource", f.resourceId, `Removed preview image ${f.filename}`);
  refresh();
  return { ok: true, message: "Preview removed." };
}

/** Preview image alt text and order. */
export async function savePreviewAction(fileId: string, alt: string, sortOrder: number): Promise<Result> {
  const user = await requireUser();
  const [f] = await getDb().select().from(resourceFiles).where(eq(resourceFiles.id, fileId));
  if (!f || f.kind !== "preview") return { ok: false, message: "That preview no longer exists." };
  await getDb().update(resourceFiles).set({ alt: String(alt ?? "").slice(0, 200), sortOrder: order(sortOrder) }).where(eq(resourceFiles.id, fileId));
  await audit(user.email, "edit", "resource", f.resourceId, `Edited preview ${f.filename}`);
  refresh();
  return { ok: true, message: "Preview saved." };
}

/* ---- Packs ------------------------------------------------------------------------------- */

export type PackPatch = { title: string; slug: string; featured: boolean; menuColumn: MenuColumn | null; menuOrder: number; content: unknown };

export async function savePackAction(id: string | null, patch: PackPatch): Promise<Result> {
  const user = await requireUser();
  const packs = await adminPacks();
  const before = id ? packs.find((p) => p.id === id) : undefined;
  if (id && !before) return { ok: false, message: "That pack no longer exists." };
  const cleaned = cleanPackContent(patch.content);
  // The build and the automatic changelog belong to the system: never overwritten from the form.
  const content = { ...cleaned, build: before?.content.build ?? null, changelog: before?.content.changelog ?? [] };
  const next = { title: String(patch.title ?? "").trim().slice(0, 160), slug: String(patch.slug ?? "").trim().toLowerCase(), featured: !!patch.featured, menuColumn: column(patch.menuColumn), menuOrder: order(patch.menuOrder), content };
  const all = await adminResources();
  const p = packProblems(next, before?.status === "published", all);
  if (packs.some((x) => x.slug === next.slug && x.id !== id)) p.slug = "Another pack already uses this slug.";
  if (Object.keys(p).length) return { ok: false, message: problemText(p), problems: p };
  const db = getDb();
  let savedId = id;
  if (before) await db.update(resourcePacks).set({ ...next, updatedAt: new Date(), updatedBy: user.email }).where(eq(resourcePacks.id, before.id));
  else [{ id: savedId }] = await db.insert(resourcePacks).values({ ...next, createdBy: user.email, updatedBy: user.email }).returning({ id: resourcePacks.id });
  await audit(user.email, before ? "edit" : "create", "resource-pack", savedId, `${before ? "Edited" : "Created"} pack “${next.title}” (${next.content.resources.length} resources)`);
  const saved = (await adminPacks()).find((x) => x.id === savedId);
  if (saved && saved.content.resources.length) await syncPack(saved).catch((e) => console.error("[packs] build failed:", e));
  refresh();
  return { ok: true, message: before ? "Pack saved." : "Pack created as a draft.", id: savedId ?? undefined };
}

export async function setPackStatusAction(id: string, to: Status): Promise<Result> {
  const user = await requireUser("admin");
  const pack = (await adminPacks()).find((p) => p.id === id);
  if (!pack) return { ok: false, message: "That pack no longer exists." };
  const target = oneOf(to, ["draft", "published", "archived"] as const, "draft");
  if (target === "published") {
    const p = packProblems(pack, true, await adminResources());
    if (Object.keys(p).length) return { ok: false, message: `Can’t publish yet: ${Object.values(p).join(" ")}`, problems: p };
  }
  await getDb().update(resourcePacks).set({ status: target, updatedAt: new Date(), updatedBy: user.email }).where(eq(resourcePacks.id, id));
  await audit(user.email, target === "published" ? "publish" : target, "resource-pack", id, `Pack “${pack.title}”: ${pack.status} → ${target}`);
  if (target !== "archived") await syncPack({ ...pack, status: target }).catch((e) => console.error("[packs] build failed:", e));
  refresh();
  return { ok: true, message: target === "published" ? "Pack published." : `Pack moved to ${target}.` };
}

/** "Rebuild now": build the pack's zip and plan again, even if nothing changed (the version moves on only if something did). */
export async function rebuildPackAction(id: string): Promise<Result> {
  const user = await requireUser("admin");
  const pack = (await adminPacks()).find((p) => p.id === id);
  if (!pack) return { ok: false, message: "That pack no longer exists." };
  try {
    const r = await syncPack(pack, { force: true });
    await audit(user.email, "edit", "resource-pack", id, `Rebuilt “${pack.title}” v${r.build.version}: ${r.build.files.length} files, ${r.build.zipSize} bytes`);
    refresh();
    return { ok: true, message: `Rebuilt: v${r.build.version}, ${r.build.files.length} files.` };
  } catch (e) {
    console.error("[packs] rebuild failed:", e);
    return { ok: false, message: "The rebuild failed. Check the members' files and try again." };
  }
}

/* ---- Settings ------------------------------------------------------------------------------ */

export async function saveResourceSettingsAction(next: ResourceSettings): Promise<Result> {
  const user = await requireUser("admin");
  const before = await readResourceSettingsUncached();
  const saved = cleanSettings(next, before);
  const today = londonToday();
  await getDb()
    .insert(figures)
    .values({ key: settingsKey, value: { json: saved }, unit: null, label: "Free resources settings", sourceTitle: "VA for BnB editorial settings", sourceUrl: null, lastChecked: today, verify: false })
    .onConflictDoUpdate({ target: figures.key, set: { value: { json: saved }, lastChecked: today, updatedAt: new Date() } });
  const changed = (Object.keys(saved) as (keyof ResourceSettings)[]).filter((k) => JSON.stringify(before[k]) !== JSON.stringify(saved[k]));
  await audit(user.email, "edit", "resource-settings", settingsKey, `Free resources settings: ${changed.join(", ") || "no changes"}`, Object.fromEntries(changed.map((k) => [k, before[k]])), Object.fromEntries(changed.map((k) => [k, saved[k]])));
  refresh(true);
  return { ok: true, message: "Settings saved. The live site uses them straight away." };
}

/* ---- Requests inbox ---------------------------------------------------------------------- */

/** Change a request's status. Closing it (done or rejected) deletes the email address. */
export async function setRequestStatusAction(id: string, to: RequestStatus, note: string): Promise<Result> {
  const user = await requireUser();
  const target = oneOf(to, ["new", "planned", "done", "rejected"] as const, "new");
  const closing = target === "done" || target === "rejected";
  const [row] = await getDb().select().from(resourceRequests).where(eq(resourceRequests.id, id));
  if (!row) return { ok: false, message: "That request no longer exists." };
  await getDb()
    .update(resourceRequests)
    .set({ status: target, note: String(note ?? "").slice(0, 500) || null, ...(closing ? { email: null, closedAt: new Date() } : { closedAt: null }) })
    .where(eq(resourceRequests.id, id));
  await audit(user.email, "edit", "resource-request", id, `Request “${row.idea.slice(0, 60)}”: ${row.status} → ${target}${closing && row.email ? " (email deleted)" : ""}`);
  return { ok: true, message: closing ? "Closed. The email address has been deleted." : "Saved." };
}

