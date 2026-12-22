import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";

/**
 * The Listing audit checklist, as a DRAFT: hidden from the
 * public, and complete in the signed-in preview (files, previews, sections,
 * FAQ in structured data, links). Run `npm run resources:apply -- listing-audit-checklist` first.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const EDITOR = "e2e-editor@example.com";
const SLUG = "listing-audit-checklist";
let id = "";
let status = "";

test.describe.configure({ mode: "serial" });
test.use({ locale: "en-GB", timezoneId: "Europe/London" });

test.beforeAll(async () => {
  execSync(`npm run -s admin:create -- ${EDITOR} "E2E Editor" editor`, { env: { ...process.env, ADMIN_PASSWORD: PASSWORD }, stdio: "pipe" });
  const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
  const [r] = await sql<{ id: string; status: string }[]>`select id, status from resources where slug = ${SLUG}`;
  await sql.end();
  id = r.id;
  status = r.status;
});

async function login(page: Page) {
  await page.context().clearCookies();
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(EDITOR);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

const H1 = "Airbnb listing audit checklist: is your listing ready for guests and AI search?";
const FILES = [["PDF", "vaforbnb-listing-audit-checklist-v1-0.pdf", "%PDF"], ["Word", "vaforbnb-listing-audit-checklist-v1-0.docx", "PK"], ["Excel", "vaforbnb-listing-audit-checklist-v1-0.xlsx", "PK"]] as const;

test("while it's a draft, visitors can't see it: page 404s, the hub card is \"coming soon\" with no link", async ({ page, request }) => {
  test.skip(status === "published", "Already published");
  expect((await request.get(`/free-resources/${SLUG}`)).status()).toBe(404);
  await page.goto("/free-resources");
  const card = page.locator(`[data-resource-card='${SLUG}']`);
  await expect(card).toHaveAttribute("data-coming-soon");
  await expect(card.locator(`a[href='/free-resources/${SLUG}']`)).toHaveCount(0);
  expect((await request.get(`/free-resources/preview/${id}`, { maxRedirects: 0 })).status()).not.toBe(200);
});

test("live: the page, the PDF with no sign-up, the hub card and the sitemap", async ({ page, request }) => {
  test.skip(status !== "published", "Not published yet");
  const res = await request.get(`/free-resources/${SLUG}`);
  expect(res.status()).toBe(200);
  const html = await res.text();
  expect(html).toContain(H1);
  expect(html).not.toMatch(/<meta name="robots" content="noindex/);
  await page.goto("/free-resources");
  await expect(page.locator(`[data-resource-card='${SLUG}'] a`)).toHaveAttribute("href", `/free-resources/${SLUG}`);
  await page.goto(`/free-resources/${SLUG}`);
  const dl = page.waitForEvent("download");
  await page.locator("[data-download-box] [data-download='PDF']").click();
  expect((await dl).suggestedFilename()).toBe(FILES[0][1]);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`/free-resources/${SLUG}</loc>`);
});

test("signed-in preview: header, PDF, Word and Excel, previews, sections, FAQ, links", async ({ page }) => {
  await login(page);
  await page.goto(`/free-resources/preview/${id}`);
  await expect(page.locator("[data-preview-banner]")).toContainText("Preview");
  await expect(page.locator("h1")).toHaveText(H1);
  await expect(page.locator("[data-short-answer]")).toContainText("what guests and AI search look for");
  await expect(page.locator("[data-resource-chips]")).toContainText("PDF checklist");
  await expect(page.locator("[data-resource-meta]")).toContainText("3 pages");
  await expect(page.locator("[data-resource-meta]")).toContainText("Free · No sign-up");
  const box = page.locator("[data-download-box]");
  for (const [label, name, magic] of FILES) {
    const dl = page.waitForEvent("download");
    await box.locator(`[data-download='${label}']`).click();
    const file = await dl;
    expect(file.suggestedFilename()).toBe(name);
    expect(readFileSync(await file.path(), "latin1").startsWith(magic)).toBe(true);
  }
  await expect(page.locator("[data-preview-thumb]")).toHaveCount(3);
  await page.locator("[data-preview-thumb='1']").click();
  await expect(page.locator("[data-preview-dialog] img")).toHaveAttribute("alt", "Listing audit checklist page 2 preview");
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-section='inside'] li")).toHaveCount(6);
  await expect(page.locator("[data-section='how'] li")).toHaveCount(4);
  await expect(page.locator("[data-section='who'] li")).toHaveCount(6);
  await expect(page.locator("[data-section='make-it-yours'] a").first()).toHaveAttribute("href", "/free-tools/airbnb-ai-readiness-score");
  await expect(page.locator("[data-related-service]")).toHaveAttribute("href", "/services/listing-optimisation");
  await expect(page.locator("[data-disclaimer]")).toContainText("Each booking platform has its own rules for titles");
  await expect(page.locator("[data-section='sources'] a, [data-sources] a").first()).toHaveAttribute("href", "https://www.airbnb.co.uk/help/article/39");
  const html = await page.content();
  expect(html).not.toMatch(/24\/7|vaforbnb\.co\.uk|VERIFY/);
  expect(html.match(/"@type":"Question"/g)).toHaveLength(6);
  expect(html).toContain('"@type":"DigitalDocument"');
  expect(await page.title()).toBe("Airbnb Listing Audit Checklist (Free) | VA for BnB");
});

test("phone: no sideways scroll", async ({ page }) => {
  await login(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/free-resources/preview/${id}`);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("admin record: no menu, three current files, three previews, nothing blocking publish", async ({ page }) => {
  await login(page);
  await page.goto(`/admin/resources/${id}`);
  await expect(page.locator("[data-files] [data-current]")).toHaveCount(3);
  await expect(page.locator("[data-preview-row]")).toHaveCount(3);
  await expect(page.locator("[data-publish-needs]")).toHaveCount(0);
});
