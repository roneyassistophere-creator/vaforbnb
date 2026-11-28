import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";

/**
 * Resource 2, the UK safety checklist, as a DRAFT with VERIFY items open:
 * "Coming soon" to visitors, complete in the signed-in preview, VERIFY never
 * shown on the page, and publishing blocked until VERIFY is cleared.
 * Run `npm run resources:apply -- uk-safety-checklist` first.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const ADMIN = "e2e-resources-admin@example.com";
const SLUG = "uk-safety-checklist";
let id = "";
let status = "";
let verifyCount = 0;

test.describe.configure({ mode: "serial" });
test.use({ locale: "en-GB", timezoneId: "Europe/London" });

test.beforeAll(async () => {
  execSync(`npm run -s admin:create -- ${ADMIN} "E2E Resources" admin`, { env: { ...process.env, ADMIN_PASSWORD: PASSWORD }, stdio: "pipe" });
  const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
  const [r] = await sql<{ id: string; status: string; verify: number }[]>`select id, status, jsonb_array_length(content->'verify') as verify from resources where slug = ${SLUG}`;
  await sql.end();
  id = r.id;
  status = r.status;
  verifyCount = r.verify;
});

async function login(page: Page) {
  await page.context().clearCookies();
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(ADMIN);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

test("while it's a draft: the page 404s, and the hub and menu show it as Coming soon", async ({ page, request }) => {
  test.skip(status === "published", "Already published");
  expect((await request.get(`/free-resources/${SLUG}`)).status()).toBe(404);
  await page.goto("/free-resources");
  await expect(page.locator(`[data-resource-card='${SLUG}'][data-coming-soon]`)).toBeVisible();
  await page.locator("[data-resources-button]").click();
  await expect(page.locator(`#resources-menu [data-menu-item='${SLUG}'][data-menu-soon]`)).toBeVisible();
});

test("signed-in preview: labels, nation table, two tools, service line, sources, files; VERIFY never shows", async ({ page }) => {
  await login(page);
  await page.goto(`/free-resources/preview/${id}`);
  await expect(page.locator("h1")).toHaveText("UK safety checklist for Airbnb and holiday lets");
  await expect(page.locator("[data-resource-chips]")).toContainText("Stay legal");
  await expect(page.locator("[data-resource-meta]")).toContainText("3 pages");
  const rows = page.locator("[data-section='nations'] tbody tr");
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(1)).toContainText("31 March 2027");
  await expect(rows.nth(2).locator("a")).toHaveAttribute("href", "/uk-short-let-rules#scotland-licence");
  const tools = page.locator("[data-section='make-it-yours'] a");
  await expect(tools).toHaveCount(2);
  await expect(tools.nth(0)).toHaveAttribute("href", "/free-tools/uk-short-let-compliance-checker");
  await expect(tools.nth(1)).toHaveAttribute("href", "/free-tools/holiday-let-certificate-reminders");
  await expect(page.locator("[data-related-service]")).toHaveAttribute("href", "/services/laundry-and-maintenance");
  await expect(page.locator("[data-related-service]")).toContainText("We track your certificate dates and book your checks");
  await expect(page.locator("[data-section='sources'] ul a")).toHaveCount(7);
  for (const a of ["fire-risk-assessment", "gas-safety", "electrical-safety", "furniture-fire-safety", "legionella", "scotland-licence"]) await expect(page.locator(`[data-section='sources'] a[href='/uk-short-let-rules#${a}']`)).toBeVisible();
  await expect(page.locator("[data-disclaimer]")).toContainText("not legal advice");
  await expect(page.locator("[data-preview-thumb]")).toHaveCount(2);
  const dl = page.waitForEvent("download");
  await page.locator("[data-download-box] [data-download='PDF']").click();
  const file = await dl;
  expect(file.suggestedFilename()).toBe("vaforbnb-uk-safety-checklist-v1-0.pdf");
  expect(readFileSync(await file.path(), "latin1").startsWith("%PDF")).toBe(true);
  const html = await page.content();
  expect(html).not.toMatch(/VERIFY/);
  expect(html.match(/"@type":"Question"/g)).toHaveLength(6);
  expect(await page.title()).toBe("UK Holiday Let Safety Checklist (Free PDF) | VA for BnB");
});

test("admin: the VERIFY list is shown and publishing is blocked until it's cleared", async ({ page }) => {
  test.skip(status === "published", "Already published");
  await login(page);
  await page.goto(`/admin/resources/${id}`);
  await expect(page.locator("[data-verify]")).toHaveValue(/Scottish Government guidance URL/);
  await expect(page.locator("[data-publish-needs]")).toContainText(`Confirm the ${verifyCount} VERIFY items first`);
  await page.locator("[data-publish]").click();
  await expect(page.locator("[data-msg]")).toContainText("Can’t publish yet");
  await expect(page.locator("[data-status='draft']")).toBeVisible();
  await expect(page.locator("#r-col")).toHaveValue("checklists");
  await expect(page.locator("#r-order")).toHaveValue("2");
  await expect(page.locator("[data-files] [data-current]")).toHaveCount(3);
});
