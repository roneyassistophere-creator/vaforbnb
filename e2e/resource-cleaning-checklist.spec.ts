import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";

/**
 * Resource 1, the Airbnb cleaning checklist, as a DRAFT: hidden from the
 * public, and complete in the signed-in preview (files, previews, sections,
 * FAQ in structured data, links). Run `npm run resources:apply -- cleaning-checklist` first.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const EDITOR = "e2e-editor@example.com";
const SLUG = "cleaning-checklist";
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

test("while it's a draft, visitors can't see it: page and files 404, not in the menu or hub", async ({ request }) => {
  test.skip(status === "published", "Already published");
  expect((await request.get(`/free-resources/${SLUG}`)).status()).toBe(404);
  const hub = await (await request.get("/free-resources")).text();
  expect(hub).not.toContain(`data-resource-card="${SLUG}"`);
  expect(hub).not.toContain(`data-menu-item="${SLUG}"`);
  expect((await request.get(`/free-resources/preview/${id}`, { maxRedirects: 0 })).status()).not.toBe(200);
});

test("live: the page, the files with no sign-up, the menu (Checklists, 1st), the hub card and the sitemap", async ({ page, request }) => {
  test.skip(status !== "published", "Not published yet");
  const res = await request.get(`/free-resources/${SLUG}`);
  expect(res.status()).toBe(200);
  const html = await res.text();
  expect(html).toContain("Airbnb cleaning checklist: free printable PDF for every turnover");
  expect(html).not.toMatch(/<meta name="robots" content="noindex/);
  await page.goto("/free-resources");
  await expect(page.locator(`[data-resource-card='${SLUG}'] a`)).toHaveAttribute("href", `/free-resources/${SLUG}`);
  // An everyday resource: "Free" only, no "New" tag (see src/lib/resources/newTag.ts).
  await expect(page.locator(`[data-resource-card='${SLUG}'] [data-new-badge]`)).toHaveCount(0);
  await page.locator("[data-resources-button]").click();
  await expect(page.locator("#resources-menu [data-menu-column='checklists'] li").first().locator("a")).toHaveAttribute("href", `/free-resources/${SLUG}`);
  await expect(page.locator(`#resources-menu [data-menu-item='${SLUG}'] [data-menu-badge]`)).toHaveCount(0);
  await expect(page.locator("#resources-menu [data-menu-item='uk-host-guidebook'] [data-menu-badge]")).toHaveText("New");
  await page.goto(`/free-resources/${SLUG}`);
  const dl = page.waitForEvent("download");
  await page.locator("[data-download-box] [data-download='PDF']").click();
  expect((await dl).suggestedFilename()).toBe("vaforbnb-cleaning-checklist-v1-4.pdf");
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`/free-resources/${SLUG}</loc>`);
});

test("signed-in preview: header, download box with PDF, Word and Excel, previews, sections, FAQ, links", async ({ page }) => {
  await login(page);
  await page.goto(`/free-resources/preview/${id}`);
  await expect(page.locator("[data-preview-banner]")).toContainText("Preview");
  await expect(page.locator("h1")).toHaveText("Airbnb cleaning checklist: free printable PDF for every turnover");
  await expect(page.locator("[data-short-answer]")).toContainText("covers every turnover room by room");
  await expect(page.locator("[data-resource-chips]")).toContainText("PDF checklist");
  await expect(page.locator("[data-resource-chips]")).toContainText("Save time");
  await expect(page.locator("[data-resource-meta]")).toContainText("3 pages");
  await expect(page.locator("[data-resource-meta]")).toContainText("Free · No sign-up");
  const box = page.locator("[data-download-box]");
  await expect(box.locator("[data-download='PDF']")).toHaveText(/^Download free \(PDF, \d+ KB\)$/);
  await expect(box.locator("[data-download='Word']")).toBeVisible();
  await expect(box.locator("[data-download='Excel']")).toBeVisible();
  await expect(box.locator("[data-print]")).toBeVisible();
  for (const [label, name, magic] of [["PDF", "vaforbnb-cleaning-checklist-v1-4.pdf", "%PDF"], ["Word", "vaforbnb-cleaning-checklist-v1-4.docx", "PK"], ["Excel", "vaforbnb-cleaning-checklist-v1-4.xlsx", "PK"]]) {
    const dl = page.waitForEvent("download");
    await box.locator(`[data-download='${label}']`).click();
    const file = await dl;
    expect(file.suggestedFilename()).toBe(name);
    expect(readFileSync(await file.path(), "latin1").startsWith(magic)).toBe(true);
  }
  await expect(page.locator("[data-preview-thumb]")).toHaveCount(2);
  await page.locator("[data-preview-thumb='1']").click();
  await expect(page.locator("[data-preview-dialog] img")).toHaveAttribute("alt", "Airbnb cleaning checklist page 2 preview");
  await expect.poll(() => page.locator("[data-preview-dialog] img").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(1240);
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-section='inside'] li")).toHaveCount(7);
  await expect(page.locator("[data-section='how'] li")).toHaveCount(5);
  await expect(page.locator("[data-section='who'] li")).toHaveCount(5);
  await expect(page.locator("[data-section='make-it-yours'] a")).toHaveAttribute("href", "/free-tools/cleaning-checklist-generator");
  await expect(page.locator("[data-section='sources'] a[href='/uk-short-let-rules#fire-risk-assessment']")).toBeVisible();
  await expect(page.locator("[data-section='sources'] a[href='/uk-short-let-rules#legionella']")).toBeVisible();
  await expect(page.locator("[data-related-service]")).toHaveAttribute("href", "/services/cleaning-coordination");
  await expect(page.locator("[data-changelog]")).toContainText(/v1\.0, \d+ \w{3} \d{4}: first version/);
  await expect(page.locator("[data-disclaimer]")).toContainText("Safety checks don’t replace your fire risk assessment");
  const html = await page.content();
  expect(html).toContain('"@type":"FAQPage"');
  expect(html.match(/"@type":"Question"/g)).toHaveLength(7);
  expect(html).toContain('"@type":"DigitalDocument"');
  expect(await page.title()).toBe("Airbnb Cleaning Checklist (Free PDF) | VA for BnB");
});

test("admin record: menu Checklists 1, three current files, two previews", async ({ page }) => {
  await login(page);
  await page.goto(`/admin/resources/${id}`);
  await expect(page.locator("#r-col")).toHaveValue("checklists");
  await expect(page.locator("#r-order")).toHaveValue("1");
  await expect(page.locator("[data-files] [data-current]")).toHaveCount(3);
  await expect(page.locator("[data-preview-row]")).toHaveCount(2);
  await expect(page.locator("[data-publish-needs]")).toHaveCount(0);
  await expect(page.locator("[data-counter='r-seo-title']")).toHaveText("36 / 60");
});
