/**
 * Put a pack's copy, members and launch plan on its admin record and build
 * its "Download all" (zip + plan PDF; simple packs have no plan, so zip only). The record keeps its status unless you
 * add --publish (then it runs the publishing checks). Review images of the
 * plan go to resources/packs/<slug>/review/ (not uploaded).
 *
 *   npm run resources:apply-pack -- new-host-pack
 *   npm run resources:apply-pack -- new-host-pack --publish
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { chromium } from "@playwright/test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import { jsPDF } from "jspdf";
import postgres from "postgres";
import { brand } from "../../src/config/brand";
import { auditLog, figures, resourceFiles, resourcePacks, resources } from "../../src/db/schema";
import { cleanPackContent, packProblems } from "../../src/lib/resources/logic";
import { fileFromRow, packFromRow, resourceFromRow } from "../../src/lib/resources/rows";
import { runBuild } from "../../src/lib/resources/packs/build";
import { planLayout } from "../../src/lib/resources/packs/planPdf";
import { pageSvg } from "../../src/lib/resources/print/svg";
import { pdfMeasure, renderPdf } from "../../src/lib/tools/print-layout";
import { formatDate, londonToday } from "../../src/lib/tools/figures";
import * as compliance from "../../src/lib/resources/packs/compliancePack";
import * as growing from "../../src/lib/resources/packs/growingHostPack";
import * as newHost from "../../src/lib/resources/packs/newHostPack";

try {
  process.loadEnvFile();
} catch {
  // No .env file: rely on the environment.
}

const records = { "new-host-pack": newHost, "compliance-pack": compliance, "growing-host-pack": growing };
const WHO = "script:resources-apply-pack";
const SITE = brand.domain;
const need = (k: string) => {
  const v = process.env[k];
  if (!v) throw new Error(`Missing ${k} (see .env.example).`);
  return v;
};

async function main() {
  const slug = process.argv[2] as keyof typeof records;
  const rec = records[slug];
  if (!rec) throw new Error(`Unknown pack “${slug}”. Known: ${Object.keys(records).join(", ")}`);
  const client = postgres(need("DATABASE_URL"), { max: 1 });
  const db = drizzle(client);
  const s3 = new S3Client({ endpoint: need("S3_ENDPOINT"), region: process.env.S3_REGION || "auto", forcePathStyle: (process.env.S3_FORCE_PATH_STYLE ?? "true") !== "false", credentials: { accessKeyId: need("S3_ACCESS_KEY_ID"), secretAccessKey: need("S3_SECRET_ACCESS_KEY") }, requestChecksumCalculation: "WHEN_REQUIRED", responseChecksumValidation: "WHEN_REQUIRED" });
  const bucket = need("S3_BUCKET");
  try {
    const [row] = await db.select().from(resourcePacks).where(eq(resourcePacks.slug, slug));
    if (!row) throw new Error(`No pack with slug “${slug}”. Run npm run db:seed first.`);
    const before = packFromRow(row);
    const content = cleanPackContent({ ...rec.content, changelog: before.content.changelog, build: before.content.build });
    await db.update(resourcePacks).set({ title: rec.title, content, updatedAt: new Date(), updatedBy: WHO }).where(eq(resourcePacks.id, row.id));
    let status = before.status;
    const allRows = await db.select().from(resources);
    const fileRows = await db.select().from(resourceFiles);
    const all = allRows.map((r) => resourceFromRow(r, fileRows.filter((f) => f.resourceId === r.id && !f.archived).map(fileFromRow)));
    if (process.argv.includes("--publish") && status !== "published") {
      const p = packProblems({ slug, title: rec.title, content }, true, all);
      if (Object.keys(p).length) throw new Error(`Can’t publish: ${Object.values(p).join(" ")}`);
      await db.update(resourcePacks).set({ status: "published", updatedAt: new Date(), updatedBy: WHO }).where(eq(resourcePacks.id, row.id));
      await db.insert(auditLog).values({ userEmail: WHO, action: "publish", entity: "resource-pack", entityId: row.id, summary: `Pack “${rec.title}”: ${status} → published` });
      status = "published";
    }
    const [rl] = await db.select().from(figures).where(eq(figures.key, "rulesLastChecked"));
    const rulesChecked = formatDate(String(rl?.value ?? ""));
    const pack = { ...before, title: rec.title, status, content };
    const published = all.filter((r) => r.status === "published");
    const titles = Object.fromEntries(all.map((r) => [r.slug, r.title]));
    const docs: ReturnType<typeof planLayout>[] = [];
    const result = await runBuild(pack, published, {
      getBytes: async (key) => new Uint8Array(await (await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }))).Body!.transformToByteArray()),
      putBytes: async (key, data, contentType) => void (await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: data, ContentType: contentType }))),
      // Simple packs (no launch plan) have no plan PDF.
      planPdf: !rec.content.plan ? () => null : ({ version, date, files, soon }) => {
        const pdf = new jsPDF({ unit: "pt", format: "a4" });
        const doc = planLayout(pdfMeasure(pdf), { pack, published, titles, version, updated: formatDate(date), rulesChecked, site: SITE, files, soon });
        docs.push(doc);
        renderPdf(pdf, doc);
        pdf.setProperties({ title: `${rec.title}: your 4-week launch plan`, author: "VA for BnB", creator: "VA for BnB" });
        pdf.setLanguage("en-GB");
        return new Uint8Array(pdf.output("arraybuffer"));
      },
      site: SITE,
      rulesChecked,
      titles,
      today: londonToday(),
      now: new Date(),
    }, process.argv.includes("--rebuild"));
    if (result.changed) {
      await db.update(resourcePacks).set({ content: { ...content, build: result.build, changelog: result.changelog }, updatedAt: new Date(), updatedBy: WHO }).where(eq(resourcePacks.id, row.id));
      await db.insert(auditLog).values({ userEmail: WHO, action: "edit", entity: "resource-pack", entityId: row.id, summary: `Built “${rec.title}” v${result.build.version}: ${result.build.files.length} files, ${result.build.zipSize} bytes` });
    }
    // Review images of the plan.
    if (docs.length) {
      const dir = join("resources", "packs", slug, "review");
      mkdirSync(dir, { recursive: true });
      const browser = await chromium.launch({ channel: "chrome" });
      const page = await browser.newPage({ viewport: { width: 1240, height: 1754 } });
      for (let i = 0; i < docs[0].pages.length; i++) {
        await page.setContent(`<html><body style="margin:0">${pageSvg(docs[0], i, 1240)}</body></html>`);
        writeFileSync(join(dir, `plan-page-${i + 1}.png`), await page.locator("svg").screenshot({ type: "png" }));
      }
      await browser.close();
    }
    const b = result.build;
    console.log(`“${rec.title}” (${status}): v${b.version}, ${result.changed ? "built" : "unchanged"}; zip ${b.zipName} ${b.zipSize} bytes (${b.files.length} files); ${b.planName ? `plan ${b.planName} ${b.planSize} bytes` : "no plan (simple pack)"}; coming soon: ${b.soon.map((x) => x.slug).join(", ") || "none"}.`);
  } finally {
    await client.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
