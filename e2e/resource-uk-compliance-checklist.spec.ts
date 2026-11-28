import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";

/**
 * Resource 5, the UK compliance checklist (DRAFT, with VERIFY items open):
 * "Coming soon" to visitors; complete in the signed-in preview with the Rules
 * Hub date; the admin notice appears when a linked rule changes.
 * Run `npm run resources:apply -- uk-short-let-compliance-checklist` first.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const ADMIN = "e2e-resources-admin@example.com";
const SLUG = "uk-short-let-compliance-checklist";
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

test("while it's a draft: the page 404s, and the hub shows it as Coming soon", async ({ page, request }) => {
  test.skip(status === "published", "Already published");
  expect((await request.get(`/free-resources/${SLUG}`)).status()).toBe(404);
  await page.goto("/free-resources");
  await expect(page.locator(`[data-resource-card='${SLUG}'][data-coming-soon]`)).toBeVisible();
});

test("signed-in preview: Rules Hub date, 5 tools, sources from the cards, the hub and anchors linked; VERIFY never shows", async ({ page }) => {
  await login(page);
  await page.goto(`/free-resources/preview/${id}`);
  await expect(page.locator("h1")).toHaveText("UK compliance checklist for Airbnb and short lets");
  await expect(page.locator("[data-resource-meta]")).toContainText("4 pages");
  await expect(page.locator("[data-rules-date]")).toHaveText("Rules last checked 17 Nov 2026");
  const tools = page.locator("[data-section='make-it-yours'] a");
  await expect(tools).toHaveCount(5);
  await expect(tools.nth(0)).toHaveAttribute("href", "/free-tools/uk-short-let-compliance-checker");
  for (const t of ["holiday-let-business-rates-checker", "london-90-night-counter", "uk-visitor-levy-calculator", "holiday-let-certificate-reminders"]) await expect(page.locator(`[data-section='make-it-yours'] a[href='/free-tools/${t}']`)).toBeVisible();
  await expect(page.locator("[data-section='sources'] ul li")).toHaveCount(34);
  await expect(page.locator("[data-section='sources'] a[href='/uk-short-let-rules#rules']")).toHaveText("UK Rules Hub (all rules)");
  for (const a of ["gas-safety", "scotland-licence-number", "wales-register", "visitor-levy", "making-tax-digital"]) await expect(page.locator(`[data-section='sources'] a[href='/uk-short-let-rules#${a}']`)).toBeVisible();
  await expect(page.locator("[data-related-service]")).toContainText("We track your certificate dates and renewals");
  const dl = page.waitForEvent("download");
  await page.locator("[data-download-box] [data-download='PDF']").click();
  const file = await dl;
  expect(file.suggestedFilename()).toBe("vaforbnb-uk-short-let-compliance-checklist-v1-0.pdf");
  expect(readFileSync(await file.path(), "latin1").startsWith("%PDF")).toBe(true);
  const html = await page.content();
  expect(html).not.toMatch(/VERIFY/);
  expect(html.match(/"@type":"Question"/g)).toHaveLength(6);
  expect(await page.title()).toBe("UK Airbnb Compliance Checklist (Free PDF) | VA for BnB");
});

test("admin: editing a linked rule shows “A linked rule has changed” on this resource; putting it back clears it", async ({ page }) => {
  await login(page);
  await page.goto(`/admin/resources/${id}`);
  await expect(page.locator("[data-rule-change]")).toHaveCount(0);
  await expect(page.locator("[data-publish-needs]")).toContainText("Confirm the 5 VERIFY items first");
  const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
  const [before] = await sql<{ summary: string }[]>`select summary from compliance_rules where rule_id = 'gas-safety-annual'`;
  try {
    await sql`update compliance_rules set summary = ${before.summary + " (edited in a test)"} where rule_id = 'gas-safety-annual'`;
    await page.reload();
    await expect(page.locator("[data-rule-change]")).toContainText("A linked rule has changed. Review this resource and upload a new version.");
    await expect(page.locator("[data-rule-change]")).toContainText("#gas-safety");
    await page.goto("/admin/resources");
    await expect(page.locator(`[data-row='${SLUG}'] [data-rules-changed]`)).toBeVisible();
  } finally {
    await sql`update compliance_rules set summary = ${before.summary} where rule_id = 'gas-safety-annual'`;
    await sql.end();
  }
  await page.goto(`/admin/resources/${id}`);
  await expect(page.locator("[data-rule-change]")).toHaveCount(0);
});

test("live: the page shows the Rules Hub date, and it's in the menu (Checklists) and sitemap", async ({ page, request }) => {
  test.skip(status !== "published", "Not published yet");
  const res = await request.get(`/free-resources/${SLUG}`);
  expect(res.status()).toBe(200);
  expect(await res.text()).toContain("Rules last checked");
  await page.goto("/free-resources");
  await page.locator("[data-resources-button]").click();
  await expect(page.locator(`#resources-menu [data-menu-column='checklists'] a[data-menu-item='${SLUG}']`)).toHaveAttribute("href", `/free-resources/${SLUG}`);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`/free-resources/${SLUG}</loc>`);
});
