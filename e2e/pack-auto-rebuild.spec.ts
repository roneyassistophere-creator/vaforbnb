import { execSync } from "node:child_process";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";
import { content as newHost } from "../src/lib/resources/packs/newHostPack";
import { zipNames } from "../src/lib/resources/zip";

/**
 * Pack versioning, end to end: a published test pack with one published
 * member and one draft. Publishing the draft in admin rebuilds the zip
 * automatically: the member is added, the pack goes from v1.0 to v1.1 and a
 * changelog line is added. Everything it creates is removed afterwards.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const ADMIN = "e2e-resources-admin@example.com";
const PACK = "e2e-auto-pack";
const MEMBER = "e2e-pack-member";
let memberId = "";
const sql = () => postgres(process.env.DATABASE_URL!, { max: 1 });
const KEY = "e2e/pack-auto-rebuild/member-v1-0.pdf";
const s3 = () => new S3Client({ endpoint: process.env.S3_ENDPOINT, region: process.env.S3_REGION || "auto", forcePathStyle: (process.env.S3_FORCE_PATH_STYLE ?? "true") !== "false", credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID!, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY! }, requestChecksumCalculation: "WHEN_REQUIRED", responseChecksumValidation: "WHEN_REQUIRED" });
const tinyPdf = Buffer.from("%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n");

async function cleanup() {
  const db = sql();
  await db`delete from resource_files where resource_id in (select id from resources where slug = ${MEMBER})`;
  await db`delete from resources where slug = ${MEMBER}`;
  await db`delete from resource_packs where slug = ${PACK}`;
  await db.end();
  await s3().send(new DeleteObjectCommand({ Bucket: process.env.S3_BUCKET!, Key: KEY })).catch(() => undefined);
}

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  execSync(`npm run -s admin:create -- ${ADMIN} "E2E Resources" admin`, { env: { ...process.env, ADMIN_PASSWORD: PASSWORD }, stdio: "pipe" });
  await cleanup();
  const db = sql();
  await s3().send(new PutObjectCommand({ Bucket: process.env.S3_BUCKET!, Key: KEY, Body: tinyPdf, ContentType: "application/pdf" }));
  const content = { shortAnswer: "A test member for the pack rebuild test.", forLine: "A test member", seoTitle: "E2E pack member", seoDescription: "A test member for the pack rebuild test.", h1: "E2E pack member" };
  const [m] = await db<{ id: string }[]>`insert into resources (slug, title, job, format, status, content, created_by, updated_by) values (${MEMBER}, 'E2E pack member', 'time', 'pdf', 'draft', ${db.json(content)}, 'e2e', 'e2e') returning id`;
  memberId = m.id;
  await db`insert into resource_files (resource_id, kind, format_label, version, key, filename, content_type, size, uploaded_by) values (${memberId}, 'file', 'PDF', '1.0', ${KEY}, 'vaforbnb-e2e-pack-member-v1-0.pdf', 'application/pdf', ${tinyPdf.length}, 'e2e')`;
  const packContent = { ...newHost, resources: ["cleaning-checklist", MEMBER], fileBase: PACK, changelog: [], build: null };
  await db`insert into resource_packs (slug, title, status, content, created_by, updated_by) values (${PACK}, 'E2E auto pack', 'published', ${db.json(packContent)}, 'e2e', 'e2e')`;
  await db.end();
});

test.afterAll(cleanup);

async function login(page: Page) {
  await page.context().clearCookies();
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(ADMIN);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
}
const changelog = async () => {
  const db = sql();
  const [p] = await db<{ content: { changelog: { version: string; note: string }[]; build: { version: string } } }[]>`select content from resource_packs where slug = ${PACK}`;
  await db.end();
  return p.content;
};

test("publishing a draft member adds it to the zip automatically: v1.0 → v1.1 with a changelog line", async ({ page, request }) => {
  test.setTimeout(180_000);
  const first = await request.get(`/free-resources/packs/${PACK}/download`);
  expect(first.status()).toBe(200);
  expect(first.headers()["x-pack-version"]).toBe("1.0");
  const before = zipNames(new Uint8Array(await first.body()));
  expect(before.some((n) => n.startsWith("01-cleaning-checklist"))).toBe(true);
  expect(before.some((n) => n.includes(MEMBER))).toBe(false);
  expect((await changelog()).changelog.map((c) => [c.version, c.note])).toEqual([["1.0", "first version"]]);

  await login(page);
  await page.goto(`/admin/resources/${memberId}`);
  await page.locator(`[data-resource-editor='${MEMBER}'] [data-publish]`).click();
  await expect(page.locator(`[data-resource-editor='${MEMBER}'] [data-status='published']`)).toBeVisible({ timeout: 60_000 });

  // Rebuilt when it was published, not on the next click.
  const c = await changelog();
  expect(c.build.version).toBe("1.1");
  expect(c.changelog[0]).toMatchObject({ version: "1.1", note: "E2E pack member added" });
  const after = await request.get(`/free-resources/packs/${PACK}/download`);
  expect(after.headers()["x-pack-version"]).toBe("1.1");
  expect(after.headers()["content-disposition"]).toContain(`vaforbnb-${PACK}-v1-1.zip`);
  expect(zipNames(new Uint8Array(await after.body()))).toContain("02-e2e-pack-member-v1-0.pdf");
});
