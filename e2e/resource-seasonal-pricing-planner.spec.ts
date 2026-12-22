import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";
import { record } from "../src/lib/resources/docs/seasonalPricing.record";

/**
 * The Seasonal pricing and events planner: hero, Works in, tab tour, how to use it,
 * how the numbers work, downloads (no sign-up), structured data, phone layout.
 * Run `npm run resources:apply -- seasonal-pricing-planner` first.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const ADMIN = "e2e-resources-admin@example.com";
const SLUG = "seasonal-pricing-planner";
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

async function open(page: Page) {
  await page.context().clearCookies();
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(ADMIN);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto(`/free-resources/preview/${id}`);
  await page.waitForLoadState("networkidle");
}

test("while it's a draft: the page 404s", async ({ request }) => {
  test.skip(status === "published", "Already published");
  expect((await request.get(`/free-resources/${SLUG}`)).status()).toBe(404);
});

test("the page: hero, Works in, tab tour (7), steps, numbers, list, structured data", async ({ page }) => {
  await open(page);
  await expect(page.locator("h1")).toHaveText("Airbnb seasonal pricing planner: a price for every night of the year");
  await expect(page.locator("[data-works-in-app]")).toHaveText(["Microsoft Excel", "Google Sheets"]);
  await expect(page.locator("[data-tab-card]")).toHaveCount(7);
  // A tab shows its screenshot once the Excel screenshot is in the record.
  await expect(page.locator("[data-tab-card] img")).toHaveCount(record.previews.filter((p) => p.file.startsWith("tab-")).length);
  await expect(page.locator("[data-section='how'] [data-step]")).toHaveCount(5);
  await expect(page.locator("[data-guide-table='numbers'] tbody tr")).toHaveCount(8);
  await expect(page.locator("[data-extra]")).toHaveCount(6);
  const html = await page.content();
  expect(html.match(/"@type":"Question"/g)).toHaveLength(5);
  expect(html).toContain('"encodingFormat":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"');
  expect(html).not.toMatch(/VERIFY|24\/7|guarantee|£\s?\d/i);
  await expect(page.locator("[data-section='sources'] a").first()).toHaveAttribute("href", "https://www.gov.uk/bank-holidays");
  await expect(page.locator("[data-related-service]")).toHaveAttribute("href", "/services/pricing-optimisation");
  expect(await page.title()).toBe("Airbnb Seasonal Pricing Planner (UK, Free) | VA for BnB");
});

test("downloads with no sign-up: the workbook and the quick start", async ({ page }) => {
  await open(page);
  const box = page.locator("[data-download-box]");
  let dl = page.waitForEvent("download");
  await box.locator("[data-download='Excel workbook']").click();
  let file = await dl;
  expect(file.suggestedFilename()).toBe("vaforbnb-seasonal-pricing-planner-v1-1.xlsx");
  expect(readFileSync(await file.path()).subarray(0, 2).toString("latin1")).toBe("PK");
  dl = page.waitForEvent("download");
  await box.locator("[data-download='PDF quick start']").click();
  file = await dl;
  expect(file.suggestedFilename()).toBe("vaforbnb-seasonal-pricing-planner-quick-start-v1-1.pdf");
  await expect(page.locator("[data-email-signup]")).toHaveCount(0);
});

test.describe("phone (360px)", () => {
  test.use({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true });
  test("no sideways scroll", async ({ page }) => {
    await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});

test("live: the page, the hub card and the sitemap", async ({ page, request }) => {
  test.skip(status !== "published", "Not published yet");
  expect((await request.get(`/free-resources/${SLUG}`)).status()).toBe(200);
  await page.goto("/free-resources");
  await expect(page.locator(`[data-resource-card='${SLUG}'] a`)).toHaveAttribute("href", `/free-resources/${SLUG}`);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`/free-resources/${SLUG}</loc>`);
});
