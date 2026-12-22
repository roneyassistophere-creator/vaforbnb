import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";
import { zipNames } from "../src/lib/resources/zip";

/**
 * The SOP starter pack, as a DRAFT: hidden from the public, and
 * complete in the signed-in preview (routine, What's inside, the zip, FAQ).
 * Run `npm run resources:apply -- sop-starter-pack` first.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const ADMIN = "e2e-resources-admin@example.com";
const SLUG = "sop-starter-pack";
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

test("while it's a draft: the page 404s, the hub card is \"coming soon\" with no link", async ({ page, request }) => {
  test.skip(status === "published", "Already published");
  expect((await request.get(`/free-resources/${SLUG}`)).status()).toBe(404);
  await page.goto("/free-resources");
  await expect(page.locator(`[data-resource-card='${SLUG}']`)).toHaveAttribute("data-coming-soon");
  await expect(page.locator(`[data-resource-card='${SLUG}'] a[href='/free-resources/${SLUG}']`)).toHaveCount(0);
});

test("hero, no nation picker or warning, the routine (9 steps), What's inside (7 items, 14 downloads)", async ({ page }) => {
  await open(page);
  await expect(page.locator("h1")).toHaveText("Airbnb SOP starter pack: ready-made SOPs for the whole guest journey");
  await expect(page.locator("[data-pack-counts]")).toHaveText("7 items · 9-step routine");
  await expect(page.locator("[data-download-box] [data-download='ZIP']")).toHaveText(/^Download all \(ZIP, \d+ KB\)$/);
  await expect(page.locator("[data-pack-warning]")).toHaveCount(0);
  await expect(page.locator("[data-personalise]")).toHaveCount(0);
  await expect(page.locator("[data-fits]")).toHaveCount(0);
  await expect(page.locator("#plan")).toHaveText("Your SOP routine, step by step");
  await expect(page.locator("[data-stage]")).toHaveCount(3);
  await expect(page.locator("[data-step]")).toHaveCount(9);
  await expect(page.locator("[data-step='8'] [data-step-button='open']")).toHaveAttribute("href", "/free-tools/guest-message-generator");
  await expect(page.locator("[data-step='9'] [data-step-button='open']")).toHaveAttribute("href", "/free-tools/airbnb-hosting-time-calculator");
  await expect(page.locator("[data-step='1'] [data-step-button='download']")).toHaveAttribute("href", new RegExp(`/free-resources/${SLUG}/download/`));
  await expect(page.locator("[data-inside-row]")).toHaveCount(7);
  await expect(page.locator("[data-inside-table] [data-download]")).toHaveCount(14);
  for (let n = 1; n <= 9; n++) await page.locator(`[data-step-tick='${n}']`).check();
  await expect(page.locator("[data-plan-done]")).toContainText("Your SOPs are set up.");
  await expect(page.locator("[data-progress-count]")).toHaveText("9 of 9 steps done");
  await page.locator("[data-reset-progress]").click();
  await expect(page.locator("[data-progress-count]")).toHaveText("0 of 9 steps done");
});

test("downloads with no sign-up: the zip matches What's inside; each item downloads on its own", async ({ page }) => {
  await open(page);
  const dl = page.waitForEvent("download");
  await page.locator("[data-download-box] [data-download='ZIP']").click();
  const file = await dl;
  expect(file.suggestedFilename()).toBe("vaforbnb-sop-starter-pack-v1-0.zip");
  const names = zipNames(new Uint8Array(readFileSync(await file.path())));
  expect(names).toHaveLength(16);
  expect(names[0]).toBe("00-start-here.pdf");
  const rows = await page.locator("[data-inside-row] th").allTextContents();
  rows.forEach((t, i) => expect(names[i + 1].startsWith(t.slice(0, 2))).toBe(true));
  const one = page.waitForEvent("download");
  await page.locator("[data-inside-row='g'] [data-download]").last().click();
  expect((await one).suggestedFilename()).toBe("vaforbnb-sop-tracker-v1-0.xlsx");
  await expect(page.locator("[data-related-service]")).toHaveAttribute("href", "/services/systemise-your-business");
  const html = await page.content();
  expect(html.match(/"@type":"Question"/g)).toHaveLength(5);
  expect(html).not.toMatch(/VERIFY|24\/7|guarantee|background check|vaforbnb\.co\.uk/i);
  expect(await page.title()).toBe("Airbnb SOP Starter Pack (Free Templates) | VA for BnB");
});

test.describe("phone (360px)", () => {
  test.use({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true });
  test("no sideways scroll; the routine is one column", async ({ page }) => {
    await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const a = await page.locator("[data-step='1']").boundingBox();
    const b = await page.locator("[data-step='2']").boundingBox();
    expect(b!.y).toBeGreaterThan(a!.y + a!.height - 1);
  });
});

test("live: the page, the hub card and the sitemap", async ({ page, request }) => {
  test.skip(status !== "published", "Not published yet");
  expect((await request.get(`/free-resources/${SLUG}`)).status()).toBe(200);
  await page.goto("/free-resources");
  await expect(page.locator(`[data-resource-card='${SLUG}'] a`)).toHaveAttribute("href", `/free-resources/${SLUG}`);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`/free-resources/${SLUG}</loc>`);
});
