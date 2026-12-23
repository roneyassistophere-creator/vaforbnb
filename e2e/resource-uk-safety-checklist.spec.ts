import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";

/**
 * Resource 2, the UK safety checklist, as a DRAFT (VERIFY confirmed and
 * cleared): "Coming soon" to visitors, complete in the signed-in preview.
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

test("live: the page, files with no sign-up, menu (Checklists, 2nd), hub card, Stay legal job page and sitemap; no VERIFY anywhere", async ({ page, request }) => {
  test.skip(status !== "published", "Not published yet");
  const res = await request.get(`/free-resources/${SLUG}`);
  expect(res.status()).toBe(200);
  const html = await res.text();
  expect(html).toContain("UK safety checklist for Airbnb and holiday lets");
  expect(html).not.toMatch(/<meta name="robots" content="noindex/);
  expect(html).not.toMatch(/VERIFY/);
  expect(html.match(/"@type":"Question"/g)).toHaveLength(7);
  await page.goto("/free-resources");
  await expect(page.locator(`[data-resource-card='${SLUG}'] a`)).toHaveAttribute("href", `/free-resources/${SLUG}`);
  await page.locator("[data-resources-button]").click();
  // Checklists order (other test data may sit between, so compare positions, not row numbers).
  const order = await page.locator("#resources-menu [data-menu-column='checklists'] [data-menu-item]").evaluateAll((els) => els.map((e) => e.getAttribute("data-menu-item")));
  const pos = (s: string) => order.indexOf(s);
  expect(pos(SLUG)).toBeGreaterThan(-1);
  for (const [a, b] of [["cleaning-checklist", "uk-safety-checklist"], ["uk-safety-checklist", "inventory-checklist"], ["inventory-checklist", "maintenance-checklist"]]) if (pos(a) > -1 && pos(b) > -1) expect(pos(a)).toBeLessThan(pos(b));
  await expect(page.locator(`#resources-menu [data-menu-column='checklists'] a[data-menu-item='${SLUG}']`)).toHaveAttribute("href", `/free-resources/${SLUG}`);
  await page.goto("/free-resources/stay-legal");
  await expect(page.locator(`[data-resource-card='${SLUG}'] a`)).toBeVisible();
  await page.goto(`/free-resources/${SLUG}`);
  const dl = page.waitForEvent("download");
  await page.locator("[data-download-box] [data-download='PDF']").click();
  expect((await dl).suggestedFilename()).toBe("vaforbnb-uk-safety-checklist-v1-2.pdf");
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`/free-resources/${SLUG}</loc>`);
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
  await expect(page.locator("[data-section='sources'] ul a")).toHaveCount(11);
  await expect(rows.nth(3)).toContainText("yearly check by a Gas Safe registered engineer");
  for (const a of ["fire-risk-assessment", "gas-safety", "electrical-safety", "furniture-fire-safety", "legionella", "scotland-licence"]) await expect(page.locator(`[data-section='sources'] a[href='/uk-short-let-rules#${a}']`)).toBeVisible();
  await expect(page.locator("[data-disclaimer]")).toContainText("not legal advice");
  await expect(page.locator("[data-preview-thumb]")).toHaveCount(2);
  const dl = page.waitForEvent("download");
  await page.locator("[data-download-box] [data-download='PDF']").click();
  const file = await dl;
  expect(file.suggestedFilename()).toBe("vaforbnb-uk-safety-checklist-v1-2.pdf");
  expect(readFileSync(await file.path(), "latin1").startsWith("%PDF")).toBe(true);
  const html = await page.content();
  expect(html).not.toMatch(/VERIFY/);
  expect(html.match(/"@type":"Question"/g)).toHaveLength(7);
  expect(await page.title()).toBe("UK Holiday Let Safety Checklist (Free PDF) | VA for BnB");
});

test("admin: VERIFY is cleared (confirmed), so the record is ready to publish, but stays a draft until you say so", async ({ page }) => {
  test.skip(status === "published", "Already published");
  await login(page);
  await page.goto(`/admin/resources/${id}`);
  await expect(page.locator("[data-verify]")).toHaveValue("");
  expect(verifyCount).toBe(0);
  await expect(page.locator("[data-publish-needs]")).toHaveCount(0);
  await expect(page.locator("[data-status='draft']")).toBeVisible();
  await expect(page.locator("#r-col")).toHaveValue("checklists");
  await expect(page.locator("#r-order")).toHaveValue("2");
  await expect(page.locator("[data-files] [data-current]")).toHaveCount(3);
});
