import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";

/**
 * Resource 8, the welcome book template: the 12 section cards, the questions
 * checklist, "Fill in your details" with the Nation choice, the files, the
 * phone layout, and the emergency numbers shared with the Welcome guide
 * builder (an admin edit changes both and flags the resource).
 * Run `npm run resources:apply -- welcome-book-template` first.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const ADMIN = "e2e-resources-admin@example.com";
const SLUG = "welcome-book-template";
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

test("questions, 12 cards, copy, fill in your details and the Nation choice", async ({ page }) => {
  await login(page);
  await page.goto(`/free-resources/preview/${id}`);
  await expect(page.locator("h1")).toHaveText("Airbnb welcome book template for UK holiday lets");
  // The questions checklist comes before the cards and links to them.
  await expect(page.locator("[data-question]")).toHaveCount(12);
  await expect(page.locator("[data-question]").first().locator("[data-question-link]")).toHaveCount(2);
  await expect(page.locator("[data-question]").first().locator("[data-question-link='4']")).toHaveAttribute("href", "#section-4");
  await expect(page.locator("#msgs")).toHaveText("The 12 sections");
  await expect(page.locator("[data-template-card]")).toHaveCount(12);
  await expect(page.locator("#section-9 [data-important]")).toContainText("Always included");
  await expect(page.locator("#section-9 [data-important]")).toContainText("Numbers checked");
  // Tips show on the card but aren't copied.
  await expect(page.locator("#section-1 [data-tip]")).toContainText("Keep this to a few warm lines.");
  await page.locator("[data-copy-message='section-1']").click();
  await expect(page.locator("[data-copy-message='section-1']")).toHaveText("Copied");
  let text = await clip(page);
  expect(text.startsWith("Welcome to {Property Name}!")).toBe(true);
  expect(text).not.toContain("Tip");
  // Fill in your details.
  await page.locator("[data-fill='Property Name']").fill("The Garden Flat");
  await expect(page.locator("[data-message='section-1']")).toContainText("Welcome to The Garden Flat!");
  await page.locator("[data-copy-message='section-1']").click();
  text = await clip(page);
  expect(text.startsWith("Welcome to The Garden Flat!")).toBe(true);
  expect(text).not.toContain("{Property Name}");
  await page.locator("[data-fill='Property Name']").fill("");
  await expect(page.locator("[data-message='section-1']")).toContainText("{Property Name}");
  // Nation: the right emergency numbers.
  const card9 = page.locator("[data-message='section-9']");
  await expect(card9).toContainText("{Urgent Medical Line for your nation}");
  await page.locator("[data-fill-nation]").selectOption({ label: "Scotland" });
  await expect(card9).toContainText("NHS 24 on 111");
  await expect(card9).toContainText("Gas emergency: 0800 111 999");
  await page.locator("[data-fill-nation]").selectOption({ label: "Wales" });
  await expect(card9).toContainText("NHS 111 Wales");
  await page.locator("[data-copy-message='section-9']").click();
  expect(await clip(page)).toContain("Urgent medical help that isn't an emergency: NHS 111 Wales");
  await page.locator("[data-fill-nation]").selectOption("");
  await expect(card9).toContainText("{Gas Emergency Number for your nation}");
  // Copy all: 12 sections, separated by dashes, no tips.
  await page.locator("[data-copy-all]").click();
  const all = await clip(page);
  expect(all.split("\n\n----------------------------------------\n\n")).toHaveLength(12);
  expect(all).not.toContain("Tip");
  await expect(page.locator("[data-extra='list'] li")).toHaveCount(7);
});

test("downloads with no sign-up: A5 booklet, A4, plain text and PDF guide", async ({ page }) => {
  await login(page);
  await page.goto(`/free-resources/preview/${id}`);
  const box = page.locator("[data-download-box]");
  for (const [label, name, check] of [
    ["Editable A5 booklet", "vaforbnb-welcome-book-template-a5-v1-2.docx", "PK"],
    ["Editable A4", "vaforbnb-welcome-book-template-a4-v1-2.docx", "PK"],
    ["Plain text", "vaforbnb-welcome-book-template-v1-2.txt", "1. WELCOME"],
    ["PDF guide", "vaforbnb-welcome-book-template-v1-2.pdf", "%PDF"],
  ]) {
    const dl = page.waitForEvent("download");
    await box.locator(`[data-download='${label}']`).click();
    const file = await dl;
    expect(file.suggestedFilename()).toBe(name);
    expect(readFileSync(await file.path(), "utf8").startsWith(check)).toBe(true);
  }
  await expect(page.locator("[data-email-signup]")).toHaveCount(0);
  const html = await page.content();
  expect(html.match(/"@type":"Question"/g)).toHaveLength(6);
  expect(html).not.toMatch(/VERIFY/);
  expect(await page.title()).toBe("Airbnb Welcome Book Template (Free, Editable) | VA for BnB");
});

test("an admin edit to the emergency numbers changes the builder and the template, and flags the resource", async ({ page, request }) => {
  test.setTimeout(150_000);
  await login(page);
  await page.goto("/admin/emergency-numbers");
  const field = page.locator("[data-emergency-field='scotland.gas']");
  const original = await field.inputValue();
  try {
    await field.fill("0800 000 000");
    await page.locator("[data-emergency-save]").click();
    await expect(page.locator("[data-saved]")).toBeVisible();
    // The template page.
    await page.goto(`/free-resources/preview/${id}`);
    await page.locator("[data-fill-nation]").selectOption({ label: "Scotland" });
    await expect(page.locator("[data-message='section-9']")).toContainText("Gas emergency: 0800 000 000");
    // The Welcome guide builder.
    expect(await (await request.get("/free-tools/welcome-guide-builder")).text()).toContain("0800 000 000");
    // The admin notice.
    await page.goto(`/admin/resources/${id}`);
    await expect(page.locator("[data-linked-change]")).toContainText("Linked content has changed. Review this resource and upload a new version.");
  } finally {
    await page.goto("/admin/emergency-numbers");
    await page.locator("[data-emergency-field='scotland.gas']").fill(original);
    await page.locator("[data-emergency-save]").click();
    await expect(page.locator("[data-saved]")).toBeVisible();
  }
  await page.goto(`/admin/resources/${id}`);
  await expect(page.locator("[data-linked-change]")).toHaveCount(0);
});

test.describe("phone (390px)", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("fill panel collapsed, cards collapse with Show all, no sideways scroll", async ({ page }) => {
    await login(page);
    await page.goto(`/free-resources/preview/${id}`);
    await expect(page.locator("[data-fill-panel]")).not.toHaveAttribute("open", "");
    const msg = page.locator("[data-message='section-9']");
    const collapsed = await msg.evaluate((e) => e.getBoundingClientRect().height);
    await page.locator("#section-9 [data-show-full]").tap();
    expect(await msg.evaluate((e) => e.getBoundingClientRect().height)).toBeGreaterThan(collapsed + 100);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});

test("live: the page with its cards, in the menu (Templates and guides, 3rd), hub and sitemap", async ({ page, request }) => {
  test.skip(status !== "published", "Not published yet");
  const res = await request.get(`/free-resources/${SLUG}`);
  expect(res.status()).toBe(200);
  const html = await res.text();
  expect(html).toContain("data-template-card");
  expect(html).not.toMatch(/<meta name="robots" content="noindex/);
  await page.goto("/free-resources");
  await expect(page.locator(`[data-resource-card='${SLUG}'] a`)).toHaveAttribute("href", `/free-resources/${SLUG}`);
  await page.locator("[data-resources-button]").click();
  await expect(page.locator("#resources-menu [data-menu-column='templates'] [data-menu-item]").nth(2)).toHaveAttribute("data-menu-item", SLUG);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`/free-resources/${SLUG}</loc>`);
});
