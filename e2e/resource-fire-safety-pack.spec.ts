import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";
import { findCard } from "../src/lib/resources/rulesLink";
import { summaryLine } from "../src/lib/resources/guide";
import { zipNames } from "../src/lib/resources/zip";

/**
 * Resource 14, the Fire safety pack: hero with Download all, the warning,
 * Personalise (Rules Hub notes), who this fits, the routine with on-device
 * progress, What's inside (each item downloads), structured data and the
 * phone layout. Run `npm run resources:apply -- fire-safety-pack` first.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const ADMIN = "e2e-resources-admin@example.com";
const SLUG = "fire-safety-pack";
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

test("while it's a draft: the page 404s and the menu shows it as Coming soon", async ({ page, request }) => {
  test.skip(status === "published", "Already published");
  expect((await request.get(`/free-resources/${SLUG}`)).status()).toBe(404);
  await page.goto("/free-resources");
  await page.locator("[data-resources-button]").click();
  await expect(page.locator(`#resources-menu [data-menu-column='sheets'] [data-menu-item='${SLUG}'][data-menu-soon]`)).toBeVisible();
});

test("hero, warning, Who this fits, the routine (7 steps), What's inside (6 items, 12 downloads)", async ({ page }) => {
  await open(page);
  await expect(page.locator("h1")).toHaveText("Fire safety pack for holiday lets: risk assessment template, notices and log book");
  await expect(page.locator("[data-pack-counts]")).toHaveText("6 items · 5-step routine");
  await expect(page.locator("[data-download-box] [data-download='ZIP']")).toHaveText(/^Download all \(ZIP, \d+ KB\)$/);
  await expect(page.locator("[data-pack-warning]")).toHaveText("Every UK short let needs a fire risk assessment. This pack helps you record it and keep on top of your checks. It doesn't replace a competent fire risk assessor if you need one.");
  await expect(page.locator("[data-fits]")).toContainText("sleeping up to 10 people with no more than four first-floor bedrooms");
  // Order: warning, Personalise, who this fits, routine, what's inside.
  const order = await page.locator("[data-pack-resource] [data-pack-warning], [data-pack-resource] [data-personalise], [data-pack-resource] [data-fits], [data-pack-resource] [data-launch-plan], [data-pack-resource] [data-section='inside']").evaluateAll((els) => els.map((e) => e.getAttribute("data-section") ?? Object.keys((e as HTMLElement).dataset)[0]));
  expect(order).toEqual(["packWarning", "personalise", "fits", "launchPlan", "inside"]);
  await expect(page.locator("[data-stage]")).toHaveCount(3);
  await expect(page.locator("[data-step]")).toHaveCount(7);
  await expect(page.locator("[data-step-time]")).toHaveCount(0);
  await expect(page.locator("[data-step='5'] [data-step-button='open']")).toHaveAttribute("href", "/free-tools/holiday-let-certificate-reminders");
  await expect(page.locator("[data-step='1'] [data-step-button='download']")).toHaveAttribute("href", new RegExp(`/free-resources/${SLUG}/download/`));
  await expect(page.locator("[data-inside-row]")).toHaveCount(6);
  await expect(page.locator("[data-inside-table] [data-download]")).toHaveCount(12);
  // The routine's final box after every step.
  for (let n = 1; n <= 7; n++) await page.locator(`[data-step-tick='${n}']`).check();
  await expect(page.locator("[data-plan-done]")).toContainText("Review your fire risk assessment at least once a year");
  await expect(page.locator("[data-progress-count]")).toHaveText("7 of 7 steps done");
  await page.reload();
  await expect(page.locator("[data-progress-count]")).toHaveText("7 of 7 steps done");
  await page.locator("[data-reset-progress]").click();
  await expect(page.locator("[data-progress-count]")).toHaveText("0 of 7 steps done");
});

test("Personalise: each nation's note from the live Rules Hub cards", async ({ page }) => {
  await open(page);
  const fra = findCard("fire-risk-assessment")!;
  await page.locator("[data-nation='england']").click();
  const note = page.locator("[data-personalise] [data-nation-note='england']");
  await expect(note.locator("[data-note-card='fire-risk-assessment'] [data-note-status]")).toHaveText(fra.status);
  await expect(note).toContainText(summaryLine(fra));
  await expect(note.locator("[data-note-extra]")).toContainText("Since 1 October 2023, you must record your whole fire risk assessment in writing");
  await page.locator("[data-nation='scotland']").click();
  const sc = page.locator("[data-personalise] [data-nation-note='scotland']");
  await expect(sc).toContainText(summaryLine(findCard("scotland-licence")!));
  await expect(sc).not.toContainText("Regulatory Reform (Fire Safety) Order 2005");
  await expect(sc.locator("[data-note-card='fire-risk-assessment'] a")).toHaveText(fra.q);
  await page.locator("[data-nation='wales']").click();
  await expect(page.locator("[data-personalise] [data-note-external]")).toHaveAttribute("href", "https://www.gov.wales/make-your-guest-accommodation-safe-fire");
  await page.locator("[data-nation='ni']").click();
  await expect(page.locator("[data-personalise] [data-nation-note='ni']")).not.toContainText("Regulatory Reform");
});

test("downloads with no sign-up: the zip matches What's inside; each item downloads on its own", async ({ page }) => {
  await open(page);
  const dl = page.waitForEvent("download");
  await page.locator("[data-download-box] [data-download='ZIP']").click();
  const file = await dl;
  expect(file.suggestedFilename()).toBe("vaforbnb-fire-safety-pack-v1-2.zip");
  const names = zipNames(new Uint8Array(readFileSync(await file.path())));
  expect(names).toHaveLength(14);
  expect(names[0]).toBe("00-start-here.pdf");
  const rows = await page.locator("[data-inside-row] th").allTextContents();
  rows.forEach((t, i) => expect(names[i + 1].startsWith(t.slice(0, 2))).toBe(true));
  const one = page.waitForEvent("download");
  await page.locator("[data-inside-row='b'] [data-download]").first().click();
  expect((await one).suggestedFilename()).toBe("vaforbnb-fire-action-notice-v1-2.pdf");
  await expect(page.locator("[data-email-signup]")).toHaveCount(0);
  const html = await page.content();
  expect(html.match(/"@type":"Question"/g)).toHaveLength(7);
  expect(html).toContain('"@type":"ItemList"');
  expect(html).toContain('"@type":"BreadcrumbList"');
  expect(html).not.toMatch(/VERIFY|24\/7|guarantee|fire safety certificate/i);
  expect(await page.title()).toBe("Holiday Let Fire Risk Assessment Template | VA for BnB");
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

test("live: the page, in the menu (Sheets and packs), and the sitemap", async ({ page, request }) => {
  test.skip(status !== "published", "Not published yet");
  expect((await request.get(`/free-resources/${SLUG}`)).status()).toBe(200);
  await page.goto("/free-resources");
  await page.locator("[data-resources-button]").click();
  await expect(page.locator(`#resources-menu [data-menu-column='sheets'] [data-menu-item='${SLUG}']`)).toBeVisible();
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`/free-resources/${SLUG}</loc>`);
});
