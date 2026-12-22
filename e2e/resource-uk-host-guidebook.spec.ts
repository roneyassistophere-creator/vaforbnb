import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";

/**
 * Resource 10, the UK host guidebook: the journey strip, contents, chapters,
 * tool chips that say "(coming soon)" until their target is live, Rules Hub
 * summaries, "Mark chapter as done" (device only, and fine when storage is
 * blocked), the files and the phone layout.
 * Run `npm run resources:apply -- uk-host-guidebook` first.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const ADMIN = "e2e-resources-admin@example.com";
const SLUG = "uk-host-guidebook";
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
  await page.locator("[data-resources-button]").click();
  await expect(page.locator(`#resources-menu [data-menu-column='templates'] [data-menu-item='${SLUG}'][data-menu-soon]`)).toBeVisible();
});

test("journey strip, contents, 10 chapters with their blocks, chips, rules and Done for you", async ({ page }) => {
  await login(page);
  await page.goto(`/free-resources/preview/${id}`);
  await expect(page.locator("h1")).toHaveText("The UK Airbnb host guide: from first listing to a busy calendar");
  await expect(page.locator("[data-reading-time]")).toHaveText(/^\d+ min read$/);
  await expect(page.locator("[data-key-takeaways] li")).toHaveCount(5);
  await expect(page.locator("[data-journey-step]")).toHaveCount(10);
  await expect(page.locator("[data-guide-section]")).toHaveCount(10);
  await expect(page.locator("[data-guide-section] [data-lead]")).toHaveCount(10);
  // The journey strip runs across on desktop and jumps to a chapter.
  const a = await page.locator("[data-journey-step]").nth(0).boundingBox();
  const b = await page.locator("[data-journey-step]").nth(1).boundingBox();
  expect(Math.round(b!.y)).toBe(Math.round(a!.y));
  await page.locator("[data-journey-step='pricing']").click();
  await expect(page).toHaveURL(/#pricing$/);
  await expect.poll(() => page.locator("#pricing").evaluate((e) => Math.round(e.getBoundingClientRect().top)), { timeout: 5000 }).toBeLessThan(200);
  // Chips: live tools link; unpublished resources are plain text with "(coming soon)".
  await expect(page.locator("#right-for-you [data-chip='tool:uk-short-let-compliance-checker']")).toHaveAttribute("href", "/free-tools/uk-short-let-compliance-checker");
  // Resource chips: a published resource links to its page; one still to come is plain text, "(coming soon)".
  for (const chip of await page.locator("[data-chip^='resource:']").all()) {
    const slug = (await chip.getAttribute("data-chip"))!.slice("resource:".length);
    if ((await chip.evaluate((e) => e.tagName)) === "A") await expect(chip).toHaveAttribute("href", `/free-resources/${slug}`);
    else await expect(chip).toHaveText(/\(coming soon\)$/);
  }
  await expect(page.locator("#listing [data-chip='resource:listing-audit-checklist']")).toHaveAttribute("href", "/free-resources/listing-audit-checklist");
  await expect(page.locator("#guest-experience [data-chip='resource:guest-message-templates']")).toHaveAttribute("href", "/free-resources/guest-message-templates");
  // Rules: status cards in chapters 2 and 9, rule links elsewhere.
  await expect(page.locator("#legal-and-safe [data-rule-summary]")).toHaveCount(4);
  await expect(page.locator("#money-and-tax [data-rule-summary]")).toHaveCount(7);
  await expect(page.locator("#legal-and-safe [data-rule-summary='scotland-licence'] [data-rule-status]")).toHaveText("Law now");
  await expect(page.locator("#right-for-you [data-rule-link='london-90-nights']")).toHaveAttribute("href", "/uk-short-let-rules#london-90-nights");
  // One quiet Done for you line per chapter.
  await expect(page.locator("[data-done-for-you]")).toHaveCount(10);
  await expect(page.locator("#listing [data-done-for-you] a")).toHaveAttribute("href", "/services/listing-optimisation");
  // Blocks.
  await expect(page.locator("#pricing [data-guide-table='compare'] tbody tr")).toHaveCount(6);
  await expect(page.locator("#reviews [data-guide-table='problems'] tbody tr")).toHaveCount(4);
  await expect(page.locator("#listing [data-guide-list]")).toHaveCount(4);
  await expect(page.locator("#listing [data-guide-callout]")).toContainText("Airbnb says its search results");
  await expect(page.locator("[data-next-steps] li")).toHaveCount(3);
});

test("mark chapter as done: counted, remembered on this device, and fine when storage is blocked", async ({ page, context }) => {
  await login(page);
  await page.goto(`/free-resources/preview/${id}`);
  await expect(page.locator("[data-progress-count]")).toHaveText("0 of 10 chapters done");
  await page.locator("[data-done-button='right-for-you']").click();
  await page.locator("[data-done-button='listing']").click();
  await expect(page.locator("[data-progress-count]")).toHaveText("2 of 10 chapters done");
  await expect(page.locator("[data-done-button='listing']")).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.locator("[data-progress-count]")).toHaveText("2 of 10 chapters done");
  // Nothing is sent: no request carries the progress.
  const sent: string[] = [];
  page.on("request", (r) => sent.push(`${r.url()} ${r.postData() ?? ""}`));
  await page.locator("[data-done-button='pricing']").click();
  expect(sent.some((s) => s.includes("pricing") && s.includes("done"))).toBe(false);
  // Storage blocked: still works for the visit.
  const blocked = await context.newPage();
  await blocked.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } });
  });
  await blocked.goto(`/free-resources/preview/${id}`);
  await expect(blocked.locator("[data-progress-count]")).toHaveText("0 of 10 chapters done");
  await blocked.locator("[data-done-button='grow']").click();
  await expect(blocked.locator("[data-progress-count]")).toHaveText("1 of 10 chapters done");
  await expect(blocked.locator("[data-guide-section]")).toHaveCount(10);
});

test("downloads with no sign-up: PDF guidebook and the editable launch plan", async ({ page }) => {
  await login(page);
  await page.goto(`/free-resources/preview/${id}`);
  const box = page.locator("[data-download-box]");
  for (const [label, name, check] of [
    ["PDF guidebook", "vaforbnb-uk-host-guidebook-v1-6.pdf", "%PDF"],
    ["My launch plan (editable)", "vaforbnb-uk-host-launch-plan-v1-6.docx", "PK"],
  ]) {
    const dl = page.waitForEvent("download");
    await box.locator(`[data-download='${label}']`).click();
    const file = await dl;
    expect(file.suggestedFilename()).toBe(name);
    expect(readFileSync(await file.path(), "latin1").startsWith(check)).toBe(true);
  }
  await expect(page.locator("[data-email-signup]")).toHaveCount(0);
  const html = await page.content();
  expect(html.match(/"@type":"Question"/g)).toHaveLength(6);
  expect(html).not.toMatch(/VERIFY|24\/7|guarantee/i);
  expect(await page.title()).toBe("UK Airbnb Host Guide (Free PDF Guidebook) | VA for BnB");
});

test.describe("phone (360px)", () => {
  test.use({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true });
  test("the journey strip runs down the page, contents collapse, no sideways scroll", async ({ page }) => {
    await login(page);
    await page.goto(`/free-resources/preview/${id}`);
    const a = await page.locator("[data-journey-step]").nth(0).boundingBox();
    const b = await page.locator("[data-journey-step]").nth(1).boundingBox();
    expect(b!.y).toBeGreaterThan(a!.y);
    await expect(page.locator("[data-contents='mobile']")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});

test("live: the guidebook, Start here on the hub, in the menu (Templates and guides, 5th) and the sitemap", async ({ page, request }) => {
  test.skip(status !== "published", "Not published yet");
  const res = await request.get(`/free-resources/${SLUG}`);
  expect(res.status()).toBe(200);
  expect(await res.text()).toContain("data-journey");
  await page.goto("/free-resources");
  await expect(page.locator("[data-featured] [data-featured-label]")).toHaveText("Start here");
  await expect(page.locator("[data-featured] a.ui-btn")).toHaveAttribute("href", `/free-resources/${SLUG}`);
  await page.locator("[data-resources-button]").click();
  await expect(page.locator("#resources-menu [data-menu-column='templates'] [data-menu-item]").nth(4)).toHaveAttribute("data-menu-item", SLUG);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`/free-resources/${SLUG}</loc>`);
});
