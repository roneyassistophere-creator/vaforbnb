import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";

/**
 * Resource 3, the Airbnb inventory checklist. As a DRAFT: "Coming soon" to
 * visitors and complete in the signed-in preview. Once published: live in the
 * menu (Checklists, 3rd), hub and sitemap.
 * Run `npm run resources:apply -- inventory-checklist` first.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const ADMIN = "e2e-resources-admin@example.com";
const SLUG = "inventory-checklist";
let id = "";
let status = "";

test.describe.configure({ mode: "serial" });
test.use({ locale: "en-GB", timezoneId: "Europe/London" });

test.beforeAll(async () => {
  execSync(`npm run -s admin:create -- ${ADMIN} "E2E Resources" admin`, { env: { ...process.env, ADMIN_PASSWORD: PASSWORD }, stdio: "pipe" });
  const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
  const [r] = await sql<{ id: string; status: string }[]>`select id, status from resources where slug = ${SLUG}`;
  await sql.end();
  id = r.id;
  status = r.status;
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
});

test("signed-in preview: 4 pages, three files, the safety note link, two tools, related resources and FAQ", async ({ page }) => {
  await login(page);
  await page.goto(`/free-resources/preview/${id}`);
  await expect(page.locator("h1")).toHaveText("Airbnb inventory checklist for UK holiday lets");
  await expect(page.locator("[data-resource-meta]")).toContainText("4 pages");
  const box = page.locator("[data-download-box]");
  for (const [label, name, magic] of [["PDF", "vaforbnb-inventory-checklist-v1-2.pdf", "%PDF"], ["Word", "vaforbnb-inventory-checklist-v1-2.docx", "PK"], ["Excel", "vaforbnb-inventory-checklist-v1-2.xlsx", "PK"]]) {
    const dl = page.waitForEvent("download");
    await box.locator(`[data-download='${label}']`).click();
    const file = await dl;
    expect(file.suggestedFilename()).toBe(name);
    expect(readFileSync(await file.path(), "latin1").startsWith(magic)).toBe(true);
  }
  await expect(page.locator("[data-section='notes'] a")).toHaveAttribute("href", "/free-resources/uk-safety-checklist");
  const tools = page.locator("[data-section='make-it-yours'] a");
  await expect(tools.nth(0)).toHaveAttribute("href", "/free-tools/linen-and-supplies-calculator");
  await expect(tools.nth(1)).toHaveAttribute("href", "/free-tools/cleaning-checklist-generator");
  await expect(page.locator("[data-related-service]")).toContainText("Your cleaner reports low stock and damage after every turnover, and we chase it");
  // Only published resources show as related; the damage report form is published now, so it shows too.
  await expect(page.locator("[data-section='related'] [data-resource-card='cleaning-checklist']")).toBeVisible();
  await expect(page.locator("[data-section='related'] [data-resource-card='damage-incident-report']")).toBeVisible();
  await expect(page.locator("[data-section='sources'] a[href='/uk-short-let-rules#furniture-fire-safety']")).toBeVisible();
  await expect(page.locator("[data-preview-thumb]")).toHaveCount(2);
  const html = await page.content();
  expect(html.match(/"@type":"Question"/g)).toHaveLength(7);
  expect(await page.title()).toBe("Airbnb Inventory Checklist (Free PDF) | VA for BnB");
});

test("live: the page, menu (Checklists, 3rd), hub card and sitemap", async ({ page, request }) => {
  test.skip(status !== "published", "Not published yet");
  const res = await request.get(`/free-resources/${SLUG}`);
  expect(res.status()).toBe(200);
  expect(await res.text()).not.toMatch(/<meta name="robots" content="noindex/);
  await page.goto("/free-resources");
  await expect(page.locator(`[data-resource-card='${SLUG}'] a`)).toHaveAttribute("href", `/free-resources/${SLUG}`);
  await page.locator("[data-resources-button]").click();
  // Checklists order (other test data may sit between, so compare positions, not row numbers).
  const order = await page.locator("#resources-menu [data-menu-column='checklists'] [data-menu-item]").evaluateAll((els) => els.map((e) => e.getAttribute("data-menu-item")));
  const pos = (s: string) => order.indexOf(s);
  expect(pos(SLUG)).toBeGreaterThan(-1);
  for (const [a, b] of [["cleaning-checklist", "uk-safety-checklist"], ["uk-safety-checklist", "inventory-checklist"], ["inventory-checklist", "maintenance-checklist"]]) if (pos(a) > -1 && pos(b) > -1) expect(pos(a)).toBeLessThan(pos(b));
  await expect(page.locator(`#resources-menu [data-menu-column='checklists'] a[data-menu-item='${SLUG}']`)).toHaveAttribute("href", `/free-resources/${SLUG}`);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`/free-resources/${SLUG}</loc>`);
});
