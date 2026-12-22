import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";

/**
 * The Guest register template, as a DRAFT: hidden from the public, and
 * complete in the signed-in preview (files, previews, the texts to copy with
 * "Fill in your details", FAQ in structured data, links).
 * Run `npm run resources:apply -- guest-register-template-printable` first.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const EDITOR = "e2e-editor@example.com";
const SLUG = "guest-register-template-printable";
let id = "";
let status = "";

test.describe.configure({ mode: "serial" });
test.use({ locale: "en-GB", timezoneId: "Europe/London", permissions: ["clipboard-read", "clipboard-write"] });
const clip = (page: Page) => page.evaluate(() => navigator.clipboard.readText());

test.beforeAll(async () => {
  execSync(`npm run -s admin:create -- ${EDITOR} "E2E Editor" editor`, { env: { ...process.env, ADMIN_PASSWORD: PASSWORD }, stdio: "pipe" });
  const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
  const [r] = await sql<{ id: string; status: string }[]>`select id, status from resources where slug = ${SLUG}`;
  await sql.end();
  id = r.id;
  status = r.status;
});

async function login(page: Page) {
  await page.context().clearCookies();
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(EDITOR);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

const H1 = "Guest register template for UK holiday lets";
const FILES = [["PDF", "vaforbnb-guest-register-template-v1-0.pdf", "%PDF"], ["Word", "vaforbnb-guest-register-template-v1-0.docx", "PK"], ["Excel", "vaforbnb-guest-register-template-v1-0.xlsx", "PK"]] as const;

test("while it's a draft, visitors can't see it: page 404s, the hub card is \"coming soon\" with no link", async ({ page, request }) => {
  test.skip(status === "published", "Already published");
  expect((await request.get(`/free-resources/${SLUG}`)).status()).toBe(404);
  await page.goto("/free-resources");
  const card = page.locator(`[data-resource-card='${SLUG}']`);
  await expect(card).toHaveAttribute("data-coming-soon");
  await expect(card.locator(`a[href='/free-resources/${SLUG}']`)).toHaveCount(0);
  expect((await request.get(`/free-resources/preview/${id}`, { maxRedirects: 0 })).status()).not.toBe(200);
});

test("live: the page, the PDF with no sign-up, the hub card and the sitemap", async ({ page, request }) => {
  test.skip(status !== "published", "Not published yet");
  const res = await request.get(`/free-resources/${SLUG}`);
  expect(res.status()).toBe(200);
  const html = await res.text();
  expect(html).toContain(H1);
  expect(html).not.toMatch(/<meta name="robots" content="noindex/);
  await page.goto("/free-resources");
  await expect(page.locator(`[data-resource-card='${SLUG}'] a`)).toHaveAttribute("href", `/free-resources/${SLUG}`);
  await page.goto(`/free-resources/${SLUG}`);
  const dl = page.waitForEvent("download");
  await page.locator("[data-download-box] [data-download='PDF']").click();
  expect((await dl).suggestedFilename()).toBe(FILES[0][1]);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`/free-resources/${SLUG}</loc>`);
});

test("signed-in preview: header, PDF, Word and Excel, previews, sections, FAQ, links", async ({ page }) => {
  await login(page);
  await page.goto(`/free-resources/preview/${id}`);
  await expect(page.locator("[data-preview-banner]")).toContainText("Preview");
  await expect(page.locator("h1")).toHaveText(H1);
  await expect(page.locator("[data-short-answer]")).toContainText("every guest aged 16 or over");
  await expect(page.locator("[data-resource-chips]")).toContainText("Editable template");
  await expect(page.locator("[data-resource-meta]")).toContainText("Rules last checked");
  await expect(page.locator("[data-resource-meta]")).toContainText("Free · No sign-up");
  const box = page.locator("[data-download-box]");
  for (const [label, name, magic] of FILES) {
    const dl = page.waitForEvent("download");
    await box.locator(`[data-download='${label}']`).click();
    const file = await dl;
    expect(file.suggestedFilename()).toBe(name);
    expect(readFileSync(await file.path(), "latin1").startsWith(magic)).toBe(true);
  }
  await expect(page.locator("[data-preview-thumb]")).toHaveCount(3);
  await page.locator("[data-preview-thumb='1']").click();
  await expect(page.locator("[data-preview-dialog] img")).toHaveAttribute("alt", "Guest register template: two guest check-in cards");
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-section='inside'] li")).toHaveCount(6);
  await expect(page.locator("[data-section='how'] li")).toHaveCount(5);
  await expect(page.locator("[data-section='make-it-yours'] a").first()).toHaveAttribute("href", "/free-tools/guest-register-template");
  await expect(page.locator("[data-related-service]")).toHaveAttribute("href", "/services/guest-communication");
  await expect(page.locator("[data-disclaimer]")).toContainText("not legal advice");
  await expect(page.locator("a[href='/uk-short-let-rules#guest-register']").first()).toBeVisible();
  const html = await page.content();
  expect(html).not.toMatch(/24\/7|vaforbnb\.co\.uk/);
  expect(html.match(/"@type":"Question"/g)).toHaveLength(5);
  expect(await page.title()).toBe("Guest Register Template UK (Free) | VA for BnB");
});

test("the texts to copy: Step 1 table, 4 cards, Fill in your details, guidance after", async ({ page }) => {
  await login(page);
  await page.goto(`/free-resources/preview/${id}`);
  await expect(page.locator("[data-extra='table']").first()).toContainText("Every guest aged 16 or over");
  await expect(page.locator("#msgs")).toHaveText("Step 2: The texts to copy");
  await expect(page.locator("[data-template-card]")).toHaveCount(4);
  await page.locator("[data-fill='Property Name']").fill("The Garden Flat");
  await page.locator("[data-fill='Guest Name']").fill("Sam");
  await page.locator("[data-copy-message='version-1']").click();
  const msg = await clip(page);
  expect(msg.startsWith("Hi Sam, we’re looking forward to your stay at The Garden Flat!")).toBe(true);
  expect(msg).not.toMatch(/photo/i);
  await page.locator("[data-copy-message='version-2']").click();
  const card = await clip(page);
  expect(card.startsWith("GUEST DETAILS: THE GARDEN FLAT\n")).toBe(true);
  await expect(page.locator("[data-copy-message='reply-4']")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Paper, spreadsheet or our free tool?" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Keeping the register safe" })).toBeVisible();
  await expect(page.locator("[data-extra='numbered'] li")).toHaveCount(6);
});

test("phone: no sideways scroll", async ({ page }) => {
  await login(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/free-resources/preview/${id}`);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("admin record: no menu, three current files, three previews, nothing blocking publish", async ({ page }) => {
  await login(page);
  await page.goto(`/admin/resources/${id}`);
  await expect(page.locator("[data-files] [data-current]")).toHaveCount(3);
  await expect(page.locator("[data-preview-row]")).toHaveCount(3);
  await expect(page.locator("[data-publish-needs]")).toHaveCount(0);
});
