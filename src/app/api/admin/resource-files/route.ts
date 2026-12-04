import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { resourceFiles, resources } from "@/db/schema";
import { requireUser } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { audit } from "@/lib/server/events";
import { adminResource, resourcesTag } from "@/lib/server/resources";
import { putFile } from "@/lib/server/storage";
import { syncPacksFor } from "@/lib/server/packs";
import { countFor, downloadTypes, imageSize, MAX_UPLOAD, previewTypes } from "@/lib/resources/fileInfo";
import { addFileVersion, downloadName, extFor, fileSize, nextVersion } from "@/lib/resources/logic";
import { londonToday } from "@/lib/tools/figures";

/**
 * POST /api/admin/resource-files (signed-in admins and editors only): upload a
 * new file version or a preview image for a resource. A new version archives
 * the previous file with the same label, moves "last updated" to today and
 * adds the changelog note. Uploads are limited to 25 MB.
 */
const bad = (message: string, status = 400) => Response.json({ ok: false, message }, { status });

export async function POST(request: Request) {
  const user = await requireUser();
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return bad("Couldn’t read the upload. Try again.");
  }
  const file = form.get("file");
  const resource = await adminResource(String(form.get("resourceId") ?? ""));
  if (!resource) return bad("That resource no longer exists.", 404);
  if (!(file instanceof File) || file.size === 0) return bad("Choose a file to upload.");
  if (file.size > MAX_UPLOAD) return bad(`That file is ${fileSize(file.size)}. The limit is 25 MB.`);
  const kind = form.get("kind") === "preview" ? "preview" : "file";
  const ext = extFor(file.name);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const db = getDb();

  if (kind === "preview") {
    const contentType = previewTypes[ext];
    if (!contentType) return bad("Preview images must be PNG, JPG or WebP.");
    const size = imageSize(bytes);
    if (!size) return bad("That doesn’t look like a PNG, JPG or WebP image.");
    const key = `resources/${resource.slug}/previews/${randomUUID()}.${ext}`;
    await putFile(key, bytes, contentType);
    const order = Math.max(0, ...resource.files.filter((f) => f.kind === "preview" && !f.archived).map((f) => f.sortOrder + 1));
    await db.insert(resourceFiles).values({ resourceId: resource.id, kind: "preview", formatLabel: "Preview", version: "-", key, filename: file.name.slice(0, 200), contentType, size: file.size, width: size.width, height: size.height, alt: String(form.get("alt") ?? "").slice(0, 200) || `${resource.title}, page ${order + 1}`, sortOrder: order, uploadedBy: user.email });
    await audit(user.email, "upload", "resource", resource.id, `Added preview image to “${resource.title}” (${size.width}×${size.height})`);
    revalidateTag(resourcesTag, { expire: 0 });
    return Response.json({ ok: true, message: "Preview added." });
  }

  const type = downloadTypes[ext];
  if (!type) return bad(`Files must be one of: ${Object.keys(downloadTypes).join(", ")}.`);
  if (ext === "pdf" && !new TextDecoder("latin1").decode(bytes.subarray(0, 5)).startsWith("%PDF")) return bad("That file isn’t a valid PDF.");
  if (["docx", "xlsx", "pptx", "zip"].includes(ext) && !(bytes[0] === 0x50 && bytes[1] === 0x4b)) return bad(`That file isn’t a valid .${ext} file.`);
  const formatLabel = String(form.get("formatLabel") ?? "").trim().slice(0, 30) || type.label;
  const existing = resource.files.filter((f) => f.kind === "file" && f.formatLabel === formatLabel);
  const version = String(form.get("version") ?? "").trim() || nextVersion(resource.files, formatLabel);
  if (!/^\d{1,3}\.\d{1,3}$/.test(version)) return bad("Write the version as numbers, for example 1.2.");
  if (existing.some((f) => f.version === version)) return bad(`Version ${version} of the ${formatLabel} file already exists. Use ${nextVersion(resource.files, formatLabel)}.`);
  const note = String(form.get("note") ?? "").trim().slice(0, 300);
  if (existing.length && !note) return bad("Add a changelog note: what changed in this version?");
  const typedPages = Number(form.get("pages"));
  const pages = countFor(ext, bytes) ?? (Number.isInteger(typedPages) && typedPages > 0 ? typedPages : null);
  const key = `resources/${resource.slug}/${formatLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-")}/v${version}-${randomUUID().slice(0, 8)}.${ext}`;
  await putFile(key, bytes, type.contentType);

  const today = londonToday();
  const row = { id: randomUUID(), kind: "file" as const, formatLabel, version, key, filename: downloadName(resource.slug, version, ext), contentType: type.contentType, size: file.size, pages, width: null, height: null, alt: null, sortOrder: 0, archived: false, uploadedAt: new Date().toISOString(), uploadedBy: user.email };
  const next = addFileVersion(resource, row, note || "First version", today);
  await db.update(resourceFiles).set({ archived: true }).where(and(eq(resourceFiles.resourceId, resource.id), eq(resourceFiles.kind, "file"), eq(resourceFiles.formatLabel, formatLabel), eq(resourceFiles.archived, false)));
  await db.insert(resourceFiles).values({ ...row, resourceId: resource.id, uploadedAt: new Date(row.uploadedAt) });
  await db.update(resources).set({ content: next.content, lastUpdated: next.lastUpdated, updatedAt: new Date(), updatedBy: user.email }).where(eq(resources.id, resource.id));
  await audit(user.email, "upload", "resource", resource.id, `Uploaded ${formatLabel} v${version} of “${resource.title}” (${fileSize(file.size)}${pages ? `, ${pages} ${ext === "xlsx" ? "sheets" : "pages"}` : ""})${existing.length ? `; v${existing[0].version} archived` : ""}: ${note || "First version"}`);
  // A published resource's new version goes into the packs that include it (each pack moves on one minor version).
  if (resource.status === "published") await syncPacksFor(resource.slug);
  revalidateTag(resourcesTag, { expire: 0 });
  return Response.json({ ok: true, message: `Uploaded ${formatLabel} v${version}.${pages ? ` ${pages} ${ext === "xlsx" ? "sheets" : "pages"} found.` : ext === "docx" ? " Type the page count in the resource if Word didn’t save one." : ""}`, version, pages });
}
