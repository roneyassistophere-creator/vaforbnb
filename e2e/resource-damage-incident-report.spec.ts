import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";

/**
 * The Damage and incident report form, as a DRAFT: hidden from the public,
 * and complete in the signed-in preview (files, previews, the messages with
 * "Fill in your details", FAQ in structured data, links).
 * Run `npm run resources:apply -- damage-incident-report` first.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const EDITOR = "e2e-editor@example.com";
const SLUG = "damage-incident-report";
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

const H1 = "Airbnb damage and incident report form for UK hosts";
const FILES = [["PDF", "vaforbnb-damage-incident-report-v1-0.pdf", "%PDF"], ["Word", "vaforbnb-damage-incident-report-v1-0.docx", "PK"], ["Excel", "vaforbnb-damage-incident-report-v1-0.xlsx", "PK"]] as const;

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
  await expect(page.locator("[data-short-answer]")).toContainText("record damage, accidents and other incidents the same day");
  await expect(page.locator("[data-resource-chips]")).toContainText("Editable template");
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
  await expect(page.locator("[data-preview-dialog] img")).toHaveAttribute("alt", "Damage and incident report form: what to do when something happens");
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-section='inside'] li")).toHaveCount(6);
  await expect(page.locator("[data-section='how'] li")).toHaveCount(5);
  await expect(page.locator("[data-section='make-it-yours'] a").first()).toHaveAttribute("href", "/free-tools/guest-message-generator");
  await expect(page.locator("[data-related-service]")).toHaveAttribute("href", "/services/laundry-and-maintenance");
  await expect(page.locator("[data-disclaimer]")).toContainText("not legal or insurance advice");
  await expect(page.locator("a[href='/uk-short-let-rules#insurance']").first()).toBeVisible();
  const html = await page.content();
  expect(html).not.toMatch(/24\/7|vaforbnb\.co\.uk/);
  expect(html.match(/"@type":"Question"/g)).toHaveLength(5);
  expect(await page.title()).toBe("Airbnb Damage Report Form UK (Free) | VA for BnB");
});

test("the messages: Step 1 table, 3 messages and 1 reply, Fill in your details, guidance after", async ({ page }) => {
  await login(page);
  await page.goto(`/free-resources/preview/${id}`);
  await expect(page.locator("[data-extra='table']").first()).toContainText("Neighbour complaint");
  await expect(page.locator("#msgs")).toHaveText("Step 2: The messages");
  await expect(page.locator("[data-template-card]")).toHaveCount(4);
  await expect(page.getByRole("heading", { name: "1 ready reply" })).toBeVisible();
  await page.locator("[data-fill='Guest Name']").fill("Sam");
  await page.locator("[data-fill='Property Name']").fill("The Garden Flat");
  await page.locator("[data-fill='Platform']").fill("Airbnb");
  await page.locator("[data-copy-message='message-1']").click();
  const msg = await clip(page);
  expect(msg.startsWith("Hi Sam, thank you for staying at The Garden Flat.")).toBe(true);
  expect(msg).toContain("I'll send a request through Airbnb");
  await expect(page.locator("[data-copy-message='reply-1']")).toBeVisible();
  await expect(page.getByRole("heading", { name: "What to do, in order" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Evidence to keep with each form" })).toBeVisible();
  await expect(page.locator("section", { has: page.locator("h2", { hasText: "5 mistakes" }) }).locator("li")).toHaveCount(5);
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
