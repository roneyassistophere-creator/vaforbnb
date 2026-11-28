/** Database rows → resource objects (shared by the site and the scripts). */
import type { ResourceFileRow, ResourcePackRow, ResourceRow } from "@/db/schema";
import { cleanContent, cleanPackContent } from "./logic";
import { formatOrder, jobOrder, type FileVersion, type FormatKey, type JobKey, type MenuColumn, type Pack, type Resource, type Status } from "./types";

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


