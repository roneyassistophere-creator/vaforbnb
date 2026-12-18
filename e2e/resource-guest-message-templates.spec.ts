import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";

/**
 * Resource 6, guest message templates (the first template resource): copy
 * buttons, "Fill in your details", "Copy all", the timeline, the files and the
 * phone layout, in the signed-in preview while it's a draft.
 * Run `npm run resources:apply -- guest-message-templates` first.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const ADMIN = "e2e-resources-admin@example.com";
const SLUG = "guest-message-templates";
let id = "";
let status = "";

test.describe.configure({ mode: "serial" });
test.use({ locale: "en-GB", timezoneId: "Europe/London", permissions: ["clipboard-read", "clipboard-write"] });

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
const clip = (page: Page) => page.evaluate(() => navigator.clipboard.readText());

test("while it's a draft: the page 404s, and the hub and menu show it as Coming soon", async ({ page, request }) => {
  test.skip(status === "published", "Already published");
  expect((await request.get(`/free-resources/${SLUG}`)).status()).toBe(404);
  await page.goto("/free-resources");
  await expect(page.locator(`[data-resource-card='${SLUG}'][data-coming-soon]`)).toBeVisible();
  await page.locator("[data-resources-button]").click();
  await expect(page.locator(`#resources-menu [data-menu-column='templates'] [data-menu-item='${SLUG}'][data-menu-soon]`)).toBeVisible();
});

test("cards, copy message, fill in your details, copy all, keyboard and the screen-reader message", async ({ page }) => {
  await login(page);
  await page.goto(`/free-resources/preview/${id}`);
  await expect(page.locator("h1")).toHaveText("Airbnb message templates: 10 guest messages from booking to review");
  await expect(page.locator("[data-template-card]")).toHaveCount(15);
  await expect(page.locator("[data-timeline-step]")).toHaveCount(10);
  // Timeline is in send order (message 4 is sent before message 3) and jumps to its card.
  await expect(page.locator("[data-timeline-step]").nth(2)).toHaveAttribute("href", "#message-4");
  await expect(page.locator("[data-timeline-table] tbody tr")).toHaveCount(10);
  // Placeholders highlighted.
  await expect(page.locator("[data-message='message-1'] [data-placeholder]").first()).toHaveText("{Guest First Name}");
  // Copy message 1.
  await page.locator("[data-copy-message='message-1']").click();
  await expect(page.locator("[data-copy-message='message-1']")).toHaveText("Copied");
  let text = await clip(page);
  expect(text.startsWith("Hi {Guest First Name},")).toBe(true);
  expect(text.endsWith("{Company Name}")).toBe(true);
  expect(text.split("\n").length).toBeGreaterThan(10);
  await expect(page.locator("[data-copy-message='message-1']")).toHaveText("Copy message", { timeout: 4000 });
  // Fill in your details.
  await page.locator("[data-fill='Property Name']").fill("The Garden Flat");
  await expect(page.locator("[data-message='message-1']")).toContainText("Thank you for booking The Garden Flat.");
  await page.locator("[data-copy-message='message-1']").click();
  text = await clip(page);
  expect(text).toContain("Thank you for booking The Garden Flat.");
  expect(text).not.toContain("{Property Name}");
  await page.locator("[data-fill='Property Name']").fill("");
  await page.locator("[data-copy-message='message-1']").click();
  expect(await clip(page)).toContain("{Property Name}");
  // Subject copy.
  await page.locator("#message-1 [data-copy-subject]").click();
  expect(await clip(page)).toBe("Your stay at {Property Name} is confirmed");
  // Copy all: 15 sections separated by dashes.
  await page.locator("[data-copy-all]").click();
  const all = await clip(page);
  expect(all.split("\n\n----------------------------------------\n\n")).toHaveLength(15);
  // Keyboard, with the announcement.
  await page.locator("[data-copy-message='message-6']").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-copy-status]")).toHaveText("Message copied");
  expect(await clip(page)).toContain("ADDRESS\n{Property Name}\n{Full Address including Postcode}");
  // Message 4's important box; the placeholder guide and checklist.
  await expect(page.locator("#message-4 [data-important]")).toContainText("Only use this if your booking platform allows it.");
  await expect(page.locator("[data-placeholder-guide] tbody tr")).toHaveCount(16);
  await expect(page.locator("[data-before-list] li")).toHaveCount(5);
});

test("downloads with no sign-up: Word, plain text pack and PDF guide", async ({ page }) => {
  await login(page);
  await page.goto(`/free-resources/preview/${id}`);
  const box = page.locator("[data-download-box]");
  for (const [label, name, check] of [["Word", "vaforbnb-guest-message-templates-v1-1.docx", "PK"], ["Plain text", "vaforbnb-guest-message-templates-v1-1.txt", "GUEST MESSAGE TEMPLATES"], ["PDF", "vaforbnb-guest-message-templates-v1-1.pdf", "%PDF"]]) {
    const dl = page.waitForEvent("download");
    await box.locator(`[data-download='${label}']`).click();
    const file = await dl;
    expect(file.suggestedFilename()).toBe(name);
    expect(readFileSync(await file.path(), "latin1").startsWith(check)).toBe(true);
  }
  await expect(page.locator("[data-email-signup]")).toHaveCount(0);
  const html = await page.content();
  expect(html.match(/"@type":"Question"/g)).toHaveLength(6);
  expect(html).not.toMatch(/VERIFY/);
  expect(await page.title()).toBe("Airbnb Message Templates (Free, Editable) | VA for BnB");
});

test.describe("phone (390px)", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("cards collapse to 3 lines with Show full message; fill panel collapsed; vertical timeline; no sideways scroll", async ({ page }) => {
    await login(page);
    await page.goto(`/free-resources/preview/${id}`);
    await expect(page.locator("[data-fill-panel]")).not.toHaveAttribute("open", "");
    const msg = page.locator("[data-message='message-1']");
    const collapsed = await msg.evaluate((e) => e.getBoundingClientRect().height);
    expect(collapsed).toBeLessThan(140);
    await page.locator("#message-1 [data-show-full]").tap();
    expect(await msg.evaluate((e) => e.getBoundingClientRect().height)).toBeGreaterThan(collapsed + 100);
    const steps = page.locator("[data-timeline-step]");
    const a = await steps.nth(0).boundingBox();
    const b = await steps.nth(1).boundingBox();
    expect(b!.y).toBeGreaterThan(a!.y);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});

test("live: the page with its cards, in the menu (Templates and guides, 1st), hub and sitemap", async ({ page, request }) => {
  test.skip(status !== "published", "Not published yet");
  const res = await request.get(`/free-resources/${SLUG}`);
  expect(res.status()).toBe(200);
  const html = await res.text();
  expect(html).toContain("data-template-card");
  expect(html).not.toMatch(/<meta name="robots" content="noindex/);
  await page.goto("/free-resources");
  await expect(page.locator(`[data-resource-card='${SLUG}'] a`)).toHaveAttribute("href", `/free-resources/${SLUG}`);
  await page.locator("[data-resources-button]").click();
  await expect(page.locator("#resources-menu [data-menu-column='templates'] [data-menu-item]").first()).toHaveAttribute("data-menu-item", SLUG);
  await expect(page.locator(`#resources-menu a[data-menu-item='${SLUG}']`)).toHaveAttribute("href", `/free-resources/${SLUG}`);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`/free-resources/${SLUG}</loc>`);
});
