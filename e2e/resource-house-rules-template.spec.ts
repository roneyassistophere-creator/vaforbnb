import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";

/**
 * Resource 7, the house rules template: the update banner, Step 1 table, the
 * three version cards (copy, fill in your details), the guidance around them,
 * the files and the phone layout, in the signed-in preview while it's a draft.
 * Run `npm run resources:apply -- house-rules-template` first.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const ADMIN = "e2e-resources-admin@example.com";
const SLUG = "house-rules-template";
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

test("banner, Step 1, three version cards, copy, fill in, guidance sections", async ({ page }) => {
  await login(page);
  await page.goto(`/free-resources/preview/${id}`);
  await expect(page.locator("h1")).toHaveText("Airbnb house rules template for UK hosts");
  await expect(page.locator("[data-update-banner]")).toContainText("Update, November 2026");
  // Step 1 comes before the cards.
  const step1 = page.locator("[data-extra='table']").first();
  await expect(step1).toContainText("Step 1");
  await expect(step1.locator("tbody tr").filter({ hasText: "Pets" })).toContainText("Assistance dogs");
  const order = await page.evaluate(() => {
    const a = document.querySelector("[data-extra='table']")!;
    const b = document.querySelector("[data-template-cards]")!;
    return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING;
  });
  expect(order).toBeTruthy();
  await expect(page.locator("#msgs")).toHaveText("Step 2: Your house rules");
  await expect(page.locator("[data-template-card]")).toHaveCount(3);
  await expect(page.locator("#version-1")).toContainText("Use it for");
  // Copy the short version.
  await page.locator("[data-copy-message='version-1']").click();
  await expect(page.locator("[data-copy-message='version-1']")).toHaveText("Copied");
  expect((await clip(page)).startsWith("Welcome to {Property Name}!")).toBe(true);
  await expect(page.locator("[data-copy-message='version-1']")).toHaveText("Copy", { timeout: 4000 });
  // Fill in your details.
  await page.locator("[data-fill='Property Name']").fill("The Garden Flat");
  await page.locator("[data-copy-message='version-1']").click();
  let text = await clip(page);
  expect(text.startsWith("Welcome to The Garden Flat!")).toBe(true);
  expect(text).not.toContain("{Property Name}");
  // Full version: headings in capitals and line breaks kept; capital heading filled.
  await page.locator("[data-copy-message='version-2']").click();
  text = await clip(page);
  expect(text.startsWith("WELCOME TO THE GARDEN FLAT\n\n")).toBe(true);
  expect(text).toContain("\nCHECK-IN AND CHECK-OUT\n");
  expect(text).toContain("There are no cameras inside the property.");
  // Guidance after the cards.
  await expect(page.locator("[data-example-text]")).toContainText("Welcome to The Mill Flat!");
  await expect(page.locator("section", { has: page.locator("h2", { hasText: "Reasonable vs not reasonable" }) }).locator("tbody tr")).not.toHaveCount(0);
  await expect(page.locator("[data-extra='numbered'] li")).toHaveCount(8);
  await expect(page.getByRole("heading", { name: "UK-specific rules worth adding" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Where to put your house rules" })).toBeVisible();
});

test("downloads with no sign-up: Word, plain text and PDF", async ({ page }) => {
  await login(page);
  await page.goto(`/free-resources/preview/${id}`);
  const box = page.locator("[data-download-box]");
  for (const [label, name, check] of [["Word", "vaforbnb-house-rules-template-v1-0.docx", "PK"], ["Plain text", "vaforbnb-house-rules-template-v1-0.txt", "WELCOME TO {PROPERTY NAME}"], ["PDF", "vaforbnb-house-rules-template-v1-0.pdf", "%PDF"]]) {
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
  expect(await page.title()).toBe("Airbnb House Rules Template UK (Free) | VA for BnB");
});

test.describe("phone (390px)", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("fill panel collapsed, tables scroll in their box, no sideways scroll", async ({ page }) => {
    await login(page);
    await page.goto(`/free-resources/preview/${id}`);
    await expect(page.locator("[data-fill-panel]")).not.toHaveAttribute("open", "");
    await expect(page.locator("[data-extra='table'] [data-scroll-box]").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});

test("live: the page with its cards, in the menu (Templates and guides, 2nd), hub and sitemap", async ({ page, request }) => {
  test.skip(status !== "published", "Not published yet");
  const res = await request.get(`/free-resources/${SLUG}`);
  expect(res.status()).toBe(200);
  const html = await res.text();
  expect(html).toContain("data-template-card");
  expect(html).not.toMatch(/<meta name="robots" content="noindex/);
  await page.goto("/free-resources");
  await expect(page.locator(`[data-resource-card='${SLUG}'] a`)).toHaveAttribute("href", `/free-resources/${SLUG}`);
  await page.locator("[data-resources-button]").click();
  await expect(page.locator("#resources-menu [data-menu-column='templates'] [data-menu-item]").nth(1)).toHaveAttribute("data-menu-item", SLUG);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`/free-resources/${SLUG}</loc>`);
});
