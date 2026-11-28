/**
 * Put a built resource on its admin record, as a DRAFT: uploads the files in
 * resources/<slug>/ (each as version 1.0 etc., archiving older versions with
 * the same label), replaces the preview images, and writes the page copy,
 * menu placement and changelog. Publishing stays a manual step in
 * Admin › Free resources. Safe to run again: files already uploaded are skipped.
 *
 *   npm run resources:apply -- cleaning-checklist
 */
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { auditLog, resourceFiles, resources } from "../../src/db/schema";
import { countFor, downloadTypes, imageSize } from "../../src/lib/resources/fileInfo";
import { cleanContent, downloadName, extFor } from "../../src/lib/resources/logic";
import { londonToday } from "../../src/lib/tools/figures";
import { record as cleaning } from "../../src/lib/resources/docs/cleaningChecklist.record";

try {
  process.loadEnvFile();
} catch {
  // No .env file: rely on the environment.
}

const records = { "cleaning-checklist": cleaning };
const WHO = "script:resources-apply";

const need = (k: string) => {
  const v = process.env[k];
  if (!v) throw new Error(`Missing ${k} (see .env.example).`);
  return v;
};

async function main() {
  const slug = process.argv[2] as keyof typeof records;
  const rec = records[slug];
  if (!rec) throw new Error(`Unknown resource “${slug}”. Known: ${Object.keys(records).join(", ")}`);
  const client = postgres(need("DATABASE_URL"), { max: 1 });
  const db = drizzle(client);
  const s3 = new S3Client({ endpoint: need("S3_ENDPOINT"), region: process.env.S3_REGION || "auto", forcePathStyle: (process.env.S3_FORCE_PATH_STYLE ?? "true") !== "false", credentials: { accessKeyId: need("S3_ACCESS_KEY_ID"), secretAccessKey: need("S3_SECRET_ACCESS_KEY") }, requestChecksumCalculation: "WHEN_REQUIRED", responseChecksumValidation: "WHEN_REQUIRED" });
  const bucket = need("S3_BUCKET");
  const dir = join("resources", slug);
  const today = londonToday();
  try {
    const [row] = await db.select().from(resources).where(eq(resources.slug, slug));
    if (!row) throw new Error(`No record with slug “${slug}”. Run npm run db:seed first.`);
    const files = await db.select().from(resourceFiles).where(eq(resourceFiles.resourceId, row.id));
    const log: string[] = [];

    for (const f of rec.files) {
      const ext = extFor(f.file);
      const bytes = new Uint8Array(readFileSync(join(dir, f.file)));
      if (files.some((x) => x.kind === "file" && x.formatLabel === f.label && x.version === f.version)) {
        log.push(`${f.label} v${f.version} already uploaded`);
        continue;
      }
      const key = `resources/${slug}/${f.label.toLowerCase()}/v${f.version}-${randomUUID().slice(0, 8)}.${ext}`;
      await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: bytes, ContentType: downloadTypes[ext].contentType }));
      await db.update(resourceFiles).set({ archived: true }).where(and(eq(resourceFiles.resourceId, row.id), eq(resourceFiles.kind, "file"), eq(resourceFiles.formatLabel, f.label)));
      await db.insert(resourceFiles).values({ resourceId: row.id, kind: "file", formatLabel: f.label, version: f.version, key, filename: downloadName(slug, f.version, ext), contentType: downloadTypes[ext].contentType, size: bytes.length, pages: countFor(ext, bytes), uploadedBy: WHO });
      log.push(`uploaded ${f.label} v${f.version} (${bytes.length} bytes)`);
    }

    // Previews: replace the current ones.
    await db.update(resourceFiles).set({ archived: true }).where(and(eq(resourceFiles.resourceId, row.id), eq(resourceFiles.kind, "preview")));
    for (const [i, p] of rec.previews.entries()) {
      const bytes = new Uint8Array(readFileSync(join(dir, p.file)));
      const size = imageSize(bytes)!;
      const key = `resources/${slug}/previews/${randomUUID()}.png`;
      await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: bytes, ContentType: "image/png" }));
      await db.insert(resourceFiles).values({ resourceId: row.id, kind: "preview", formatLabel: "Preview", version: "-", key, filename: p.file, contentType: "image/png", size: bytes.length, width: size.width, height: size.height, alt: p.alt, sortOrder: i, uploadedBy: WHO });
    }
    log.push(`${rec.previews.length} previews`);

    const before = cleanContent(row.content);
    const version = rec.files[0].version;
    const changelog = before.changelog.some((c) => c.version === version) ? before.changelog : [{ date: today, version, note: rec.changelogNote }, ...before.changelog];
    const content = cleanContent({ ...rec.content, changelog });
    await db
      .update(resources)
      .set({ title: rec.title, job: rec.job, format: rec.format, menuColumn: rec.menuColumn, menuOrder: rec.menuOrder, featured: rec.featured, content, lastUpdated: changelog[0].date, updatedAt: new Date(), updatedBy: WHO })
      .where(eq(resources.id, row.id));
    await db.insert(auditLog).values({ userEmail: WHO, action: "edit", entity: "resource", entityId: row.id, summary: `Applied “${rec.title}” from resources/${slug}: ${log.join("; ")} (status stays ${row.status})` });
    console.log(`“${rec.title}” (${row.status}): ${log.join("; ")}. Page copy, menu placement and changelog written.`);
  } finally {
    await client.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
