import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";

/**
 * Resource 9, the check-in and check-out guide (the first guide): reading
 * time, key takeaways, contents (sticky on desktop, collapsible on phones),
 * the guide blocks, the shared message cards and Rules Hub card, the files,
 * and no sideways scroll at 360px.
 * Run `npm run resources:apply -- check-in-check-out-guide` first.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const ADMIN = "e2e-resources-admin@example.com";
const SLUG = "check-in-check-out-guide";
const MESSAGES = "guest-message-templates";
let id = "";
let messagesId = "";
let status = "";

test.describe.configure({ mode: "serial" });
test.use({ locale: "en-GB", timezoneId: "Europe/London", permissions: ["clipboard-read", "clipboard-write"] });

test.beforeAll(async () => {
  execSync(`npm run -s admin:create -- ${ADMIN} "E2E Resources" admin`, { env: { ...process.env, ADMIN_PASSWORD: PASSWORD }, stdio: "pipe" });
  const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
  const rows = await sql<{ id: string; slug: string; status: string }[]>`select id, slug, status from resources where slug in (${SLUG}, ${MESSAGES})`;
  await sql.end();
  const r = rows.find((x) => x.slug === SLUG)!;
  id = r.id;
  status = r.status;
  messagesId = rows.find((x) => x.slug === MESSAGES)!.id;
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

test("desktop: reading time, takeaways, sticky contents that jump and set the hash, guide blocks", async ({ page }) => {
  await login(page);
  await page.goto(`/free-resources/preview/${id}`);
  await expect(page.locator("h1")).toHaveText("Airbnb check-in instructions and check-out: a guide for UK hosts");
  await expect(page.locator("[data-reading-time]")).toHaveText(/^\d+ min read$/);
  await expect(page.locator("[data-resource-meta] [data-last-updated]")).toBeVisible();
  await expect(page.locator("[data-key-takeaways] li")).toHaveCount(5);
  await expect(page.locator("[data-guide-section]")).toHaveCount(9);
  const nav = page.locator("[data-contents='desktop']");
  await expect(nav).toBeVisible();
  await expect(page.locator("[data-contents='mobile']")).toBeHidden();
  expect(await nav.evaluate((e) => getComputedStyle(e).position)).toBe("sticky");
  await nav.locator("[data-contents-link='early']").click();
  await expect(page).toHaveURL(/#early$/);
  // Smooth scrolling: wait for the section to arrive near the top (scroll margin above it).
  await expect.poll(() => page.locator("#early").evaluate((e) => Math.round(e.getBoundingClientRect().top)), { timeout: 5000 }).toBeLessThan(200);
  expect(await page.locator("#early").evaluate((e) => e.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0);
  // The contents stay in view while reading.
  expect(await nav.evaluate((e) => e.getBoundingClientRect().top)).toBeLessThan(100);
  // Blocks.
  await expect(page.locator("#times [data-step]")).toHaveCount(4);
  await expect(page.locator("#access [data-guide-table='compare'] tbody tr")).toHaveCount(5);
  await expect(page.locator("#access [data-dodont='do'] li")).toHaveCount(3);
  await expect(page.locator("#problems [data-guide-table='problems'] tbody tr")).toHaveCount(5);
  await expect(page.locator("#problems [data-guide-callout]")).toContainText("Set your contact hours");
  await expect(page.locator("[data-plan-it]")).toHaveCount(5);
  await expect(page.locator("#instructions [data-guide-checklist='numbered'] li")).toHaveCount(9);
  await expect(page.locator("#checklist [data-guide-checklist='ticks'] li")).toHaveCount(9);
  await expect(page.locator("#early a[href='/uk-short-let-rules#all-in-pricing']")).toBeVisible();
  await expect(page.locator("#register a[href='/free-tools/guest-register-template']")).toBeVisible();
});

test("shared parts: the message cards match the Guest message templates page, and the guest register matches the Rules Hub", async ({ page }) => {
  await login(page);
  await page.goto(`/free-resources/${MESSAGES}`);
  const source: Record<string, string> = {};
  for (const c of ["message-6", "reply-1", "reply-2", "message-8", "message-9"]) source[c] = (await page.locator(`[data-message='${c}']`).textContent()) ?? "";
  await page.goto(`/free-resources/preview/${id}`);
  for (const [c, text] of Object.entries(source)) await expect(page.locator(`[data-guide] [data-message='${c}']`)).toHaveText(text);
  await expect(page.locator("#instructions [data-shared-templates-link]")).toHaveAttribute("href", `/free-resources/${MESSAGES}`);
  await page.locator("[data-guide] [data-copy-message='message-6']").click();
  expect((await clip(page)).startsWith("Hi {Guest First Name}")).toBe(true);
  // The Rules Hub card, as the hub shows it.
  const answer = (await page.locator("[data-rule-card='guest-register'] [data-rule-answer]").textContent())!;
  const todo = await page.locator("[data-rule-card='guest-register'] [data-rule-todo] li").allTextContents();
  await expect(page.locator("[data-rule-card='guest-register'] [data-rule-status]")).toHaveText("Law now · often missed");
  await expect(page.locator("[data-rule-card='guest-register'] [data-rule-checked]")).toHaveText(/^Last checked \d{1,2} [A-Z][a-z]+ \d{4}$/);
  await page.goto("/uk-short-let-rules#guest-register");
  const card = page.locator("[id='guest-register']");
  await expect(card).toContainText(answer);
  for (const t of todo) await expect(card).toContainText(t);
});

test("changing a shared message in admin changes it in the guide too", async ({ page }) => {
  test.setTimeout(150_000);
  await login(page);
  await page.goto(`/admin/resources/${messagesId}`);
  await page.waitForLoadState("networkidle"); // let the editor hydrate before typing
  const box = page.locator("[data-templates-json]");
  const original = await box.inputValue();
  const data = JSON.parse(original);
  const m8 = data.messages.find((m: { kind: string; number: number }) => m.kind === "message" && m.number === 8);
  const marker = " (E2E shared-text check)";
  m8.text = m8.text.replace(/\n/, `${marker}\n`);
  try {
    await box.fill(JSON.stringify(data, null, 2));
    await box.blur();
    await expect(page.getByText("Unsaved changes")).toBeVisible();
    await page.locator("[data-save]").click();
    await expect(page.locator("[data-msg]")).toHaveText(/saved/i);
    await page.goto(`/free-resources/preview/${id}`);
    await expect(page.locator("[data-guide] [data-message='message-8']")).toContainText(marker);
    await page.goto(`/free-resources/${MESSAGES}`);
    await expect(page.locator("[data-message='message-8']")).toContainText(marker);
  } finally {
    await page.goto(`/admin/resources/${messagesId}`);
  await page.waitForLoadState("networkidle"); // let the editor hydrate before typing
    await page.waitForLoadState("networkidle"); // let the editor hydrate before typing
    await page.locator("[data-templates-json]").fill(original);
    await page.locator("[data-templates-json]").blur();
    await expect(page.getByText("Unsaved changes")).toBeVisible();
    await page.locator("[data-save]").click();
    await expect(page.locator("[data-msg]")).toHaveText(/saved/i);
  }
  await page.goto(`/free-resources/preview/${id}`);
  await expect(page.locator("[data-guide] [data-message='message-8']")).not.toContainText(marker);
});

test("downloads with no sign-up: PDF workbook and the editable plan", async ({ page }) => {
  await login(page);
  await page.goto(`/free-resources/preview/${id}`);
  const box = page.locator("[data-download-box]");
  for (const [label, name, check] of [
    ["PDF workbook", "vaforbnb-check-in-check-out-guide-v1-2.pdf", "%PDF"],
    ["My check-in plan (editable)", "vaforbnb-check-in-check-out-plan-v1-2.docx", "PK"],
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
  expect(html).not.toMatch(/VERIFY|24\/7/);
  expect(await page.title()).toBe("Airbnb Check-In Instructions & Check-Out Guide | VA for BnB");
});

test.describe("phone (360px)", () => {
  test.use({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true });
  test("collapsible contents, tables scroll inside their boxes, the page never scrolls sideways", async ({ page }) => {
    await login(page);
    await page.goto(`/free-resources/preview/${id}`);
    const contents = page.locator("[data-contents='mobile']");
    await expect(contents).toBeVisible();
    await expect(contents).not.toHaveAttribute("open", "");
    await contents.locator("summary").tap();
    await contents.locator("[data-contents-link='problems']").tap();
    await expect(page).toHaveURL(/#problems$/);
    for (const t of ["compare", "problems"]) {
      const scroller = page.locator(`[data-guide-table='${t}']`);
      expect(await scroller.evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});

test("live: the guide, in the menu (Templates and guides, 4th), hub and sitemap", async ({ page, request }) => {
  test.skip(status !== "published", "Not published yet");
  const res = await request.get(`/free-resources/${SLUG}`);
  expect(res.status()).toBe(200);
  const html = await res.text();
  expect(html).toContain("data-guide-section");
  expect(html).not.toMatch(/<meta name="robots" content="noindex/);
  await page.goto("/free-resources");
  await expect(page.locator(`[data-resource-card='${SLUG}'] a`)).toHaveAttribute("href", `/free-resources/${SLUG}`);
  await page.locator("[data-resources-button]").click();
  await expect(page.locator("#resources-menu [data-menu-column='templates'] [data-menu-item]").nth(3)).toHaveAttribute("data-menu-item", SLUG);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`/free-resources/${SLUG}</loc>`);
});
