/**
 * Put a built resource on its admin record, as a DRAFT: uploads the files in
 * resources/<slug>/ (each as version 1.0 etc., archiving older versions with
 * the same label), replaces the preview images, and writes the page copy,
 * menu placement and changelog. Publishing stays a manual step in
 * Admin › Free resources, unless you add --publish (it then runs the same
 * publishing checks as the admin area). Safe to run again: files already
 * uploaded are skipped.
 *
 *   npm run resources:apply -- cleaning-checklist
 *   npm run resources:apply -- cleaning-checklist --publish
 *   npm run resources:apply -- uk-safety-checklist --replace   (a draft whose files changed before first publish: the old copy is archived)
 */
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { and, eq, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { auditLog, figures, resourceFiles, resourcePacks, resources } from "../../src/db/schema";
import { defaultSettings, settingsKey } from "../../src/data/resources.seed";
import { countFor, downloadTypes, imageSize } from "../../src/lib/resources/fileInfo";
import { cleanContent, cleanSettings, downloadName, extFor, publish, publishProblems } from "../../src/lib/resources/logic";
import { resourceFromRow, fileFromRow } from "../../src/lib/resources/rows";
import { londonToday } from "../../src/lib/tools/figures";
import { newUntilFor } from "../../src/lib/resources/newTag";
import { record as cleaning } from "../../src/lib/resources/docs/cleaningChecklist.record";
import { record as safety } from "../../src/lib/resources/docs/ukSafetyChecklist.record";
import { record as inventory } from "../../src/lib/resources/docs/inventoryChecklist.record";
import { record as maintenance } from "../../src/lib/resources/docs/maintenanceChecklist.record";
import { record as compliance, linkedAnchors } from "../../src/lib/resources/docs/ukComplianceChecklist.record";
import { rulesCheckedISO } from "../../src/lib/resources/docs/ukComplianceChecklist";
import { record as templates } from "../../src/lib/resources/docs/guestMessageTemplates.record";
import { record as houseRules } from "../../src/lib/resources/docs/houseRulesTemplate.record";
import { record as welcomeBook } from "../../src/lib/resources/docs/welcomeBookTemplate.record";
import { record as checkInGuide } from "../../src/lib/resources/docs/checkInCheckOutGuide.record";
import { record as guidebook } from "../../src/lib/resources/docs/ukHostGuidebook.record";
import { record as financeSheet } from "../../src/lib/resources/docs/financeSheet.record";
import { record as fireSafetyPack } from "../../src/lib/resources/docs/fireSafetyPack.record";
import { record as setupBudget } from "../../src/lib/resources/docs/setupBudget.record";
import { record as certificateLog } from "../../src/lib/resources/docs/certificateLog.record";
import { intervalHash, intervalKeys, INTERVALS_KEY, INTERVALS_LABEL } from "../../src/lib/tools/certificates/intervals";
import { figuresSeed } from "../../src/data/figures.seed";
import { record as guestRegister } from "../../src/lib/resources/docs/guestRegisterTemplate.record";
import { record as damageReport } from "../../src/lib/resources/docs/damageIncidentReport.record";
import { record as cleanerPack } from "../../src/lib/resources/docs/cleanerOnboardingPack.record";
import { record as sopPack } from "../../src/lib/resources/docs/sopStarterPack.record";
import { record as listingAudit } from "../../src/lib/resources/docs/listingAudit.record";
import { record as launchList } from "../../src/lib/resources/docs/newListingLaunch.record";
import { record as taxYear } from "../../src/lib/resources/docs/taxYearRecords.record";
import { record as seasonalPlanner } from "../../src/lib/resources/docs/seasonalPricing.record";
import { record as photoPrep } from "../../src/lib/resources/docs/photoShootPrep.record";
import { EMERGENCY_KEY, emergencyHash } from "../../src/lib/resources/emergency";
import { storedEmergency } from "../../src/lib/resources/docs/welcomeBookTemplate";
import type { Emergency } from "../../src/lib/tools/welcome-guide/content";
import { makeSnapshot } from "../../src/lib/resources/rulesLink";
import { complianceRules } from "../../src/db/schema";

try {
  process.loadEnvFile();
} catch {
  // No .env file: rely on the environment.
}

const records = { "cleaning-checklist": cleaning, "uk-safety-checklist": safety, "inventory-checklist": inventory, "maintenance-checklist": maintenance, "uk-short-let-compliance-checklist": compliance, "guest-message-templates": templates, "house-rules-template": houseRules, "welcome-book-template": welcomeBook, "check-in-check-out-guide": checkInGuide, "uk-host-guidebook": guidebook, "short-let-finance-sheet": financeSheet, "fire-safety-pack": fireSafetyPack, "setup-and-furnishing-budget": setupBudget, "photo-shoot-prep-checklist": photoPrep, "certificate-and-renewal-log": certificateLog, "guest-register-template-printable": guestRegister, "damage-incident-report": damageReport, "cleaner-onboarding-pack": cleanerPack, "sop-starter-pack": sopPack, "listing-audit-checklist": listingAudit, "new-listing-launch-checklist": launchList, "seasonal-pricing-planner": seasonalPlanner, "tax-year-records-checklist": taxYear };
const WHO = "script:resources-apply";
/** Packs with a record in scripts/resources/apply-pack.ts. */
const packRecords = ["new-host-pack"];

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

    // Resources built from stored content (the emergency numbers shared with the Welcome guide builder): the files were
    // built from the seed copy, so the database copy must match it; the record keeps a fingerprint for the admin notice.
    const linkedSnapshot: { key: string; label: string; hash: string }[] = [];
    if ("linkedFigures" in rec && rec.linkedFigures.includes(EMERGENCY_KEY)) {
      const [fr] = await db.select().from(figures).where(eq(figures.key, EMERGENCY_KEY));
      const live = (fr?.value as { json?: Emergency } | undefined)?.json;
      if (!live || emergencyHash(live) !== emergencyHash(storedEmergency)) throw new Error("The stored emergency numbers (Admin → Emergency numbers) differ from the copy the files were built from (src/data/welcomeGuide.ts). Update the seed to match and rebuild first.");
      linkedSnapshot.push({ key: EMERGENCY_KEY, label: "Emergency numbers (shared with the Welcome guide builder)", hash: emergencyHash(live) });
      log.push("emergency numbers fingerprint");
    }

    // The certificate log's workbook was built from the stored intervals: the database values must match the seed
    // (which matches the workbook's Lists tab, see intervals.test.ts); the record keeps a fingerprint for the admin notice.
    if ("linkedIntervals" in rec) {
      const rows = await db.select().from(figures).where(inArray(figures.key, intervalKeys));
      const live = Object.fromEntries(rows.map((r) => [r.key, r.value]));
      const seed = Object.fromEntries(figuresSeed.filter((f) => intervalKeys.includes(f.key)).map((f) => [f.key, f.value]));
      const differ = intervalKeys.filter((k) => JSON.stringify(live[k] ?? null) !== JSON.stringify(seed[k] ?? null));
      if (differ.length) throw new Error(`These stored intervals differ from the workbook (or are missing: run npm run db:seed): ${differ.map((k) => `${k} = ${JSON.stringify(live[k] ?? null)}`).join(", ")}.`);
      linkedSnapshot.push({ key: INTERVALS_KEY, label: INTERVALS_LABEL, hash: intervalHash(live) });
      log.push("intervals fingerprint");
    }

    for (const f of rec.files) {
      const ext = extFor(f.file);
      const bytes = new Uint8Array(readFileSync(join(dir, f.file)));
      const replace = process.argv.includes("--replace") && row.status !== "published";
      if (!replace && files.some((x) => x.kind === "file" && x.formatLabel === f.label && x.version === f.version)) {
        log.push(`${f.label} v${f.version} already uploaded`);
        continue;
      }
      const key = `resources/${slug}/${f.label.toLowerCase()}/v${f.version}-${randomUUID().slice(0, 8)}.${ext}`;
      await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: bytes, ContentType: downloadTypes[ext].contentType }));
      await db.update(resourceFiles).set({ archived: true }).where(and(eq(resourceFiles.resourceId, row.id), eq(resourceFiles.kind, "file"), eq(resourceFiles.formatLabel, f.label)));
      await db.insert(resourceFiles).values({ resourceId: row.id, kind: "file", formatLabel: f.label, version: f.version, key, filename: f.file.startsWith("vaforbnb-") ? f.file : downloadName(slug, f.version, ext), contentType: downloadTypes[ext].contentType, size: bytes.length, pages: countFor(ext, bytes), uploadedBy: WHO });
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

    // Stay legal resources linked to the Rules Hub: the files must be built against the current "rules last checked" date,
    // and the record stores a fingerprint of each linked card (the admin area flags the resource when one changes).
    let rulesSnapshot: { anchor: string; hash: string }[] = [];
    if ("trackRules" in rec && rec.trackRules) {
      const [rl] = await db.select().from(figures).where(eq(figures.key, "rulesLastChecked"));
      if (rl && String(rl.value) !== rulesCheckedISO) throw new Error(`The Rules Hub was last checked on ${String(rl.value)}, but the files were built for ${rulesCheckedISO}. Update the seed date and rebuild first.`);
      const checker = (await db.select().from(complianceRules)).map((r) => ({ ruleId: r.ruleId, rulesHubAnchor: r.rulesHubAnchor, title: r.title, status: r.status, summary: r.summary, summaryOther: r.summaryOther, whatToDo: r.whatToDo, sourceTitle: r.sourceTitle, sourceUrl: r.sourceUrl, active: r.active }));
      // The compliance checklist links every checker code; other resources fingerprint the cards they link to.
      rulesSnapshot = makeSnapshot(slug === "uk-short-let-compliance-checklist" ? linkedAnchors : rec.content.rulesAnchors.map((a) => a.anchor), undefined, checker);
      log.push(`${rulesSnapshot.length} Rules Hub fingerprints`);
    }

    const before = cleanContent(row.content);
    // The newest file version (a resource can update one file, e.g. a quick start, and keep another).
    const num = (v: string) => v.split(".").map(Number);
    const version = rec.files.map((f) => f.version).sort((a, b) => num(b)[0] - num(a)[0] || (num(b)[1] ?? 0) - (num(a)[1] ?? 0))[0];
    const changelog = before.changelog.some((c) => c.version === version) ? before.changelog : [{ date: today, version, note: rec.changelogNote }, ...before.changelog];
    const content = cleanContent({ ...rec.content, changelog, ...(rulesSnapshot.length ? { rulesSnapshot } : {}), linkedSnapshot });
    await db
      .update(resources)
      .set({ title: rec.title, job: rec.job, format: rec.format, menuColumn: rec.menuColumn, menuOrder: rec.menuOrder, featured: rec.featured, content, lastUpdated: changelog[0].date, ...(row.publishedAt ? { newUntil: newUntilFor(slug, row.publishedAt.toISOString()) } : {}), updatedAt: new Date(), updatedBy: WHO })
      .where(eq(resources.id, row.id));
    await db.insert(auditLog).values({ userEmail: WHO, action: "edit", entity: "resource", entityId: row.id, summary: `Applied “${rec.title}” from resources/${slug}: ${log.join("; ")}` });
    let status = row.status;
    if (process.argv.includes("--publish") && row.status !== "published") {
      const [fresh] = await db.select().from(resources).where(eq(resources.id, row.id));
      const all = await db.select({ id: resources.id, slug: resources.slug }).from(resources);
      const current = await db.select().from(resourceFiles).where(eq(resourceFiles.resourceId, row.id));
      const r = resourceFromRow(fresh, current.map(fileFromRow));
      const problems = publishProblems(r, all, r.id);
      if (Object.keys(problems).length) throw new Error(`Can’t publish: ${Object.values(problems).join(" ")}`);
      const [st] = await db.select().from(figures).where(eq(figures.key, settingsKey));
      const settings = cleanSettings(st?.value && typeof st.value === "object" && "json" in st.value ? st.value.json : null, defaultSettings);
      const pub = publish(r, new Date().toISOString(), settings.newDays);
      await db.update(resources).set({ status: "published", publishedAt: new Date(pub.publishedAt!), newUntil: newUntilFor(slug, pub.publishedAt), lastUpdated: pub.lastUpdated, updatedAt: new Date(), updatedBy: WHO }).where(eq(resources.id, row.id));
      await db.insert(auditLog).values({ userEmail: WHO, action: "publish", entity: "resource", entityId: row.id, summary: `“${rec.title}”: ${row.status} → published` });
      status = "published";
    }
    console.log(`“${rec.title}” (${status}): ${log.join("; ")}. Page copy, menu placement and changelog written.${status === "published" ? " The live site shows it within a minute." : ""}`);
    // Packs that include this resource rebuild their "Download all" if it's now out of date (new version or newly published).
    const packs = await db.select({ slug: resourcePacks.slug, content: resourcePacks.content, status: resourcePacks.status }).from(resourcePacks);
    for (const p of packs.filter((p) => !process.argv.includes("--no-packs") && p.status !== "archived" && Array.isArray(p.content.resources) && (p.content.resources as string[]).includes(slug) && packRecords.includes(p.slug))) {
      execFileSync("npx", ["tsx", "scripts/resources/apply-pack.ts", p.slug], { stdio: "inherit" });
    }
  } finally {
    await client.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
