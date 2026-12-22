import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";

/**
 * Resource 11, the Monthly finance sheet: the download panel (the workbook,
 * byte for byte, and the PDF quick start), Works in, the tab tour, how the
 * numbers work, the Quick month check (example, row checks, device-only
 * memory, storage blocked, nothing sent), the screenshot gallery and the
 * phone layout. Run `npm run resources:apply -- short-let-finance-sheet` first.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const ADMIN = "e2e-resources-admin@example.com";
const SLUG = "short-let-finance-sheet";
const WORKBOOK = "resources/short-let-finance-sheet/vaforbnb-short-let-finance-sheet-v1-2.xlsx";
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

async function openPreview(page: Page) {
  await login(page);
  await page.goto(`/free-resources/preview/${id}`);
  await page.waitForLoadState("networkidle");
}

test("while it's a draft: the page 404s, and the hub and menu show it as Coming soon", async ({ page, request }) => {
  test.skip(status === "published", "Already published");
  expect((await request.get(`/free-resources/${SLUG}`)).status()).toBe(404);
  await page.goto("/free-resources");
  await expect(page.locator(`[data-resource-card='${SLUG}'][data-coming-soon]`)).toBeVisible();
  await page.locator("[data-resources-button]").click();
  await expect(page.locator(`#resources-menu [data-menu-column='sheets'] [data-menu-item='${SLUG}'][data-menu-soon]`)).toBeVisible();
});

test("hero, download panel, Works in, takeaways, tab tour, steps, numbers and the list", async ({ page }) => {
  await openPreview(page);
  await expect(page.locator("h1")).toHaveText("Free Airbnb spreadsheet template: track income, costs and profit every month");
  await expect(page.locator("[data-short-answer]")).toContainText("It works in Excel and Google Sheets. No sign-up needed.");
  await expect(page.locator("[data-works-in-app]")).toHaveText(["Microsoft Excel", "Google Sheets"]);
  await expect(page.locator("[data-hero-screenshot] img")).toHaveAttribute("alt", /This month tab/);
  const box = page.locator("[data-download-box]");
  await expect(box.locator("[data-detail='file']")).toHaveText("vaforbnb-short-let-finance-sheet-v1-2.xlsx");
  await expect(box.locator("[data-detail='format']")).toHaveText("Excel workbook (.xlsx)");
  await expect(box.locator("[data-detail='size']")).toHaveText("137 KB");
  await expect(box.locator("[data-detail='version']")).toHaveText("v1.2");
  await expect(box.locator("[data-detail='updated']")).toHaveText(/^\d{1,2} \w+ \d{4}$/);
  await expect(box.locator("[data-download-note]")).toHaveText("Free, no sign-up. Your data stays in your own copy.");
  await expect(page.locator("[data-key-takeaways] li")).toHaveCount(5);
  // Page order: takeaways, Quick month check, tab tour, steps, numbers, list.
  const order = await page.locator("[data-sheet-article] > *").evaluateAll((els) => els.map((e) => e.getAttribute("data-key-takeaways") !== null ? "takeaways" : e.getAttribute("data-quick-check") !== null ? "check" : e.getAttribute("data-tab-tour") !== null ? "tour" : e.getAttribute("data-section")));
  expect(order).toEqual(["takeaways", "check", "tour", "how", "numbers", "extras"]);
  await expect(page.locator("[data-tab-card]")).toHaveCount(8);
  await expect(page.locator("[data-tab-card]").first()).toContainText("Start here");
  await expect(page.locator("[data-tab-card='Start here'] [data-tab-kind]")).toHaveText("Read me");
  await expect(page.locator("[data-tab-card='This month'] [data-tab-kind]")).toHaveText("Works out for you");
  await expect(page.locator("[data-tab-card='Bookings'] [data-tab-kind]")).toHaveText("You fill in");
  await expect(page.locator("[data-tab-card] img")).toHaveCount(8);
  await expect(page.locator("[data-section='how'] [data-step]")).toHaveCount(5);
  await expect(page.locator("[data-guide-table='numbers'] tbody tr")).toHaveCount(11);
  await expect(page.locator("[data-guide-table='numbers'] tbody tr").nth(7)).toContainText("(£1,650 − £144) ÷ 11 = £136.91");
  await expect(page.locator("[data-extra]")).toHaveCount(8);
  await expect(page.locator("[data-section='who'] li")).toHaveText(["New hosts", "Side-hustle hosts", "Holiday let owners", "SA operators", "Rent-to-rent operators", "Co-hosts"]);
  // Desktop: the tab tour is a 4-column grid.
  const a = await page.locator("[data-tab-card]").nth(0).boundingBox();
  const b = await page.locator("[data-tab-card]").nth(1).boundingBox();
  expect(Math.round(b!.y)).toBe(Math.round(a!.y));
});

test("Quick month check: the example gives test 1's results, and nothing is sent", async ({ page }) => {
  await openPreview(page);
  const sent: string[] = [];
  page.on("request", (r) => sent.push(`${r.method()} ${r.url()} ${r.postData() ?? ""}`));
  const q = page.locator("[data-quick-check]");
  await q.locator("[data-load-example]").click();
  const res = q.locator("[data-results]");
  await expect(res.locator("[data-result='profit']")).toHaveText("£1,331.25");
  await expect(res.locator("[data-result='net']")).toHaveText("£1,541.25");
  await expect(res.locator("[data-result='costs']")).toHaveText("£210.00");
  await expect(res.locator("[data-result='occupancy']")).toHaveText("40.7% (11 of 27 nights)");
  await expect(res.locator("[data-result='adr']")).toHaveText("£136.91");
  await expect(res.locator("[data-result='revpar']")).toHaveText("£55.78");
  await expect(res.locator("[data-result='fees']")).toHaveText("6.6% of guest payments");
  await expect(res.locator("[data-result='cleaning']")).toHaveText("+£84.00");
  await expect(res.locator("[data-result='cleaning-line']")).toHaveText("Your cleaning fees cover cleaning costs");
  await expect(res.locator("[data-results-download]")).toHaveAttribute("href", /\/download\//);
  // Overlap, then check-out before check-in, shown next to the row.
  await q.locator("[data-add-booking]").click();
  const row = q.locator("[data-booking-row='2']");
  await row.locator("[data-field='check-in']").fill("2026-11-15");
  await row.locator("[data-field='check-out']").fill("2026-11-17");
  await row.locator("[data-field='total']").fill("200");
  await expect(row.locator("[data-row-message]")).toHaveText("Overlaps another booking");
  await expect(q.locator("[data-booking-row='0'] [data-row-message]")).toHaveText("Overlaps another booking");
  await row.locator("[data-field='check-out']").fill("2026-11-10");
  await expect(row.locator("[data-row-message]")).toHaveText("Check-out must be after check-in");
  await expect(res.locator("[data-result='profit']")).toHaveText("£1,331.25");
  // A loss shows in red.
  await q.locator("[data-cost-row='0'] [data-field='amount']").fill("5000");
  await expect(res.locator("[data-result='profit']")).toHaveAttribute("data-negative", "");
  await expect(res.locator("[data-result='cleaning-line']")).toHaveText(/don't cover cleaning costs by £/);
  expect(sent.filter((s) => /1331|1050|Plumber|quick-month/i.test(s))).toEqual([]);
  expect(sent.filter((s) => s.startsWith("POST"))).toEqual([]);
});

test("Quick month check: remembered on this device only, Clear all forgets, and fine when storage is blocked", async ({ page, context }) => {
  await openPreview(page);
  const q = page.locator("[data-quick-check]");
  await q.locator("[data-load-example]").click();
  await expect(q.locator("[data-result='profit']")).toHaveText("£1,331.25");
  await page.reload();
  await expect(q.locator("[data-result='profit']")).toHaveText("£1,331.25");
  await q.locator("[data-clear-all]").click();
  await expect(q.locator("[data-result='profit']")).toHaveText("£0.00");
  await page.reload();
  await expect(q.locator("[data-result='profit']")).toHaveText("£0.00");
  // Default month: last month.
  const expected = await page.evaluate(() => {
    const d = new Date();
    const m = new Date(Date.UTC(d.getFullYear(), d.getMonth() - 1, 1));
    return `${m.getUTCFullYear()}-${String(m.getUTCMonth() + 1).padStart(2, "0")}`;
  });
  await expect(q.locator("[data-field='month']")).toHaveValue(expected);
  const blocked = await context.newPage();
  await blocked.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } });
  });
  await blocked.goto(`/free-resources/preview/${id}`);
  const qb = blocked.locator("[data-quick-check]");
  await qb.locator("[data-load-example]").click();
  await expect(qb.locator("[data-result='profit']")).toHaveText("£1,331.25");
  await expect(blocked.locator("[data-tab-card]")).toHaveCount(8);
});

test("downloads with no sign-up: the workbook byte for byte, and the 1-page PDF quick start; FAQ and document structured data", async ({ page }) => {
  await openPreview(page);
  const box = page.locator("[data-download-box]");
  let dl = page.waitForEvent("download");
  await box.locator("[data-download='Excel workbook']").click();
  let file = await dl;
  expect(file.suggestedFilename()).toBe("vaforbnb-short-let-finance-sheet-v1-2.xlsx");
  expect(Buffer.compare(readFileSync(await file.path()), readFileSync(WORKBOOK))).toBe(0);
  dl = page.waitForEvent("download");
  await box.locator("[data-download='PDF quick start']").click();
  file = await dl;
  expect(file.suggestedFilename()).toBe("vaforbnb-short-let-finance-sheet-quick-start-v1-1.pdf");
  const pdf = readFileSync(await file.path(), "latin1");
  expect(pdf.startsWith("%PDF")).toBe(true);
  expect(pdf.match(/\/Type\s*\/Page[^s]/g)).toHaveLength(1);
  await expect(page.locator("[data-email-signup]")).toHaveCount(0);
  const html = await page.content();
  expect(html.match(/"@type":"Question"/g)).toHaveLength(6);
  expect(html).toContain('"@type":"DigitalDocument"');
  expect(html).toContain('"encodingFormat":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"');
  expect(html).not.toMatch(/VERIFY|24\/7|guarantee/i);
  expect(await page.title()).toBe("Free Airbnb Spreadsheet Template (UK) | VA for BnB");
});

test("screenshot gallery: every image has alt text; click to enlarge, arrows move, Esc closes", async ({ page }) => {
  await openPreview(page);
  const alts = await page.locator("main img").evaluateAll((els) => els.map((e) => e.getAttribute("alt")));
  // Gallery thumbnails are decorative inside a labelled button; every other image has alt text.
  const thumbs = page.locator("[data-preview-thumb]");
  await expect(thumbs).toHaveCount(9);
  expect(await thumbs.evaluateAll((els) => els.every((e) => !!e.getAttribute("aria-label")?.startsWith("Enlarge: ")))).toBe(true);
  expect(alts.filter((a) => a === null)).toEqual([]);
  await expect(thumbs.nth(0)).toContainText("This month");
  await expect(thumbs.nth(2)).toContainText("PDF quick start");
  await thumbs.nth(0).focus();
  await page.keyboard.press("Enter");
  const dialog = page.locator("[data-preview-dialog]");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("This month (1 of 9)");
  await expect(dialog.locator("img")).toHaveAttribute("alt", "Monthly finance sheet This month tab preview");
  await page.keyboard.press("ArrowRight");
  await expect(dialog).toContainText("Bookings (2 of 9)");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test.describe("phone (360px)", () => {
  test.use({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true });
  test("no sideways page scroll; the tab tour scrolls inside its box; the Quick month check works", async ({ page }) => {
    await openPreview(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const tour = page.locator("[data-tab-tour] [data-scroll-box]");
    expect(await tour.evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true);
    const a = await page.locator("[data-tab-card]").nth(0).boundingBox();
    const b = await page.locator("[data-tab-card]").nth(1).boundingBox();
    expect(Math.round(b!.y)).toBe(Math.round(a!.y));
    const q = page.locator("[data-quick-check]");
    await q.locator("[data-load-example]").click();
    await expect(q.locator("[data-result='profit']")).toHaveText("£1,331.25");
    await q.locator("[data-results]").scrollIntoViewIfNeeded();
    await expect(q.locator("[data-results]")).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});

test("live: the page, first in Sheets and packs, and the sitemap", async ({ page, request }) => {
  test.skip(status !== "published", "Not published yet");
  const res = await request.get(`/free-resources/${SLUG}`);
  expect(res.status()).toBe(200);
  expect(await res.text()).toContain("data-quick-check");
  await page.goto("/free-resources");
  await page.locator("[data-resources-button]").click();
  await expect(page.locator("#resources-menu [data-menu-column='sheets'] [data-menu-item]").nth(0)).toHaveAttribute("data-menu-item", SLUG);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`/free-resources/${SLUG}</loc>`);
});
