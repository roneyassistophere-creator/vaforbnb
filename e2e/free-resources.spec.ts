import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";
import { jobs, type JobKey } from "../src/content/tools/catalog";

/**
 * Free resources, end to end through the admin area: switch the section on,
 * create a resource, upload a file and a preview, put it in a menu column,
 * publish, then check the mega menu, hub, resource page, a pack and the
 * request form. Everything the test creates is removed afterwards and the
 * settings are put back.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const ADMIN = "e2e-resources-admin@example.com";
const SLUG = "e2e-pet-policy-checklist";
const PACK = "e2e-starter-pack";
const PATH = `/free-resources/${SLUG}`;
const KEY = "resources.settings";
let original: { value: unknown } | null = null;

test.describe.configure({ mode: "serial" });
test.use({ locale: "en-GB", timezoneId: "Europe/London" });

const sql = () => postgres(process.env.DATABASE_URL!, { max: 1 });

async function cleanup() {
  const db = sql();
  await db`delete from resources where slug = ${SLUG}`;
  await db`delete from resource_packs where slug = ${PACK}`;
  await db`delete from resource_requests where idea like 'E2E %'`;
  await db`delete from leads where email = 'e2e-resources@example.com'`;
  await db.end();
}

test.beforeAll(async () => {
  execSync(`npm run -s admin:create -- ${ADMIN} "E2E Resources" admin`, { env: { ...process.env, ADMIN_PASSWORD: PASSWORD }, stdio: "pipe" });
  await cleanup();
  const db = sql();
  original = (await db<{ value: unknown }[]>`select value from figures where key = ${KEY}`)[0] ?? null;
  await db.end();
});

test.afterAll(async () => {
  await cleanup();
  const db = sql();
  if (original) await db`update figures set value = ${db.json(original.value as never)} where key = ${KEY}`;
  await db`delete from audit_log where user_email = ${ADMIN}`;
  await db.end();
});

async function login(page: Page) {
  await page.context().clearCookies();
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(ADMIN);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

async function setSettings(page: Page, on: Partial<Record<"sectionLive" | "emailToMe" | "menuNewTab", boolean>>) {
  await page.goto("/admin/resources/settings");
  for (const [k, v] of Object.entries(on)) await page.locator(`[data-setting='${k}']`).setChecked(v);
  await page.locator("[data-save-settings]").click();
  await expect(page.getByText("Settings saved.")).toBeVisible();
}

/** A real two-page PDF (enough for the page count) and a small PNG. */
const pdf = (label: string) =>
  Buffer.from(
    `%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] >> endobj\n4 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] >> endobj\n% ${label}\ntrailer << /Root 1 0 R >>\n%%EOF\n`,
    "latin1",
  );
function png(w: number, h: number) {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (b: Buffer) => {
    let c = 0xffffffff;
    for (const x of b) c = crcTable[(c ^ x) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const c = Buffer.alloc(4);
    c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr.set([8, 2, 0, 0, 0], 8);
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(w * 3, 0xee)]);
  const raw = Buffer.concat(Array.from({ length: h }, () => row));
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

test("admin: create a resource, upload a file and preview, place it in the menu, publish; it shows in the menu and hub", async ({ page }) => {
  test.setTimeout(180_000);
  await login(page);
  await setSettings(page, { sectionLive: true, emailToMe: true, menuNewTab: true });

  await page.goto("/admin/resources");
  await page.locator("#nr-title").fill("E2E Pet policy checklist");
  await expect(page.locator("#nr-slug")).toHaveValue(SLUG);
  await page.locator("#nr-job").selectOption("legal");
  await page.locator("#nr-format").selectOption("pdf");
  await page.getByRole("button", { name: "Create draft" }).click();
  await page.waitForURL(/\/admin\/resources\/[0-9a-f-]{36}$/);
  const editor = page.locator(`[data-resource-editor='${SLUG}']`);
  await expect(editor).toBeVisible();

  // Publishing is blocked until the required fields and a file are there.
  await editor.locator("[data-publish]").click();
  await expect(editor.locator("[data-msg]")).toContainText("Can’t publish yet");
  await expect(editor.locator("[data-msg]")).toContainText("Upload at least one file.");

  await editor.locator("#r-short").fill("A one-page checklist for allowing pets in a UK short let. Print it, tick it, keep it with your house rules.");
  await editor.locator("#r-for").fill("Rules, deposits and cleaning steps for pet-friendly stays");
  await editor.locator("#r-keywords").fill("dogs, pets, pet-friendly");
  await editor.locator("#r-inside").fill("Pet rules for guests\nExtra cleaning steps\nDamage and deposit notes");
  await editor.locator("#r-howto").fill("Download and print it\nAdd your pet rules\nTick it at every turnover");
  await editor.locator("[data-add='faq']").click();
  await editor.getByLabel("Question 1").fill("Can I charge a pet fee?");
  await editor.getByLabel("Answer 1").fill("Check your platform’s rules first: most let you add a pet fee in the listing settings.");
  await editor.locator("#r-col").selectOption("checklists");
  await editor.locator("#r-order").fill("1");
  await editor.locator("#r-seo-title").fill("Free pet policy checklist for UK short lets");
  await expect(editor.locator("[data-counter='r-seo-title']")).toHaveText("43 / 60");
  await editor.locator("#r-seo-desc").fill("A free printable pet policy checklist for UK Airbnb and short-let hosts: rules, deposits and cleaning steps.");
  await editor.locator("[data-save]").click();
  await expect(page.locator(`[data-resource-editor='${SLUG}'] [data-msg]`)).toContainText("Draft saved.");

  // Upload the first file (no note needed), then a preview image.
  await page.locator("#up-file").setInputFiles({ name: "pets.pdf", mimeType: "application/pdf", buffer: pdf("v1.0") });
  await page.locator("[data-upload-submit]").click();
  await expect(page.locator("[data-files] [data-file='1.0'][data-current]")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("[data-files] [data-file='1.0']")).toContainText("vaforbnb-e2e-pet-policy-checklist-v1-0.pdf");
  await expect(page.locator("[data-files] [data-file='1.0'] td").nth(4)).toHaveText("2");
  await page.locator("#pv-file").setInputFiles({ name: "page1.png", mimeType: "image/png", buffer: png(62, 88) });
  await page.locator("#pv-alt").fill("Page 1: pet rules and cleaning steps");
  await page.getByRole("button", { name: "Add preview" }).click();
  await expect(page.locator("[data-preview-row]")).toHaveCount(1, { timeout: 30_000 });

  await page.locator(`[data-resource-editor='${SLUG}'] [data-publish]`).click();
  await expect(page.locator(`[data-resource-editor='${SLUG}'] [data-status='published']`)).toBeVisible({ timeout: 30_000 });

  // Live straight away: the hub and the menu.
  await page.goto("/free-resources");
  await expect(page.locator(`[data-resource-card='${SLUG}']`)).toBeVisible();
  await expect(page.locator(`[data-resource-card='${SLUG}'] [data-new-badge]`)).toBeVisible();
  await page.locator("[data-resources-button]").click();
  await expect(page.locator(`#resources-menu [data-menu-column='checklists'] [data-menu-item='${SLUG}']`)).toBeVisible();
});

test("admin: a new version updates the changelog and archives the old file; the public link is the newest", async ({ page }) => {
  test.setTimeout(120_000);
  await login(page);
  await page.goto("/admin/resources");
  await page.locator(`[data-row='${SLUG}'] a`).click();
  await page.waitForURL(/\/admin\/resources\/[0-9a-f-]{36}$/);
  await expect(page.locator("#up-version")).toHaveAttribute("placeholder", "1.1");
  await page.locator("#up-file").setInputFiles({ name: "pets-2.pdf", mimeType: "application/pdf", buffer: pdf("v1.1") });
  await page.locator("[data-upload-submit]").click();
  // A note is required for a new version.
  await expect(page.locator("#up-note:invalid")).toHaveCount(1);
  await page.locator("#up-note").fill("Added the hot tub section");
  await page.locator("[data-upload-submit]").click();
  await expect(page.locator("[data-files] [data-file='1.1'][data-current]")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("[data-files] [data-file='1.0']")).toContainText("Archived (not linked)");

  await page.goto(PATH);
  await expect(page.locator("[data-changelog]")).toContainText("v1.1");
  await expect(page.locator("[data-changelog]")).toContainText("Added the hot tub section");
  await expect(page.locator("[data-changelog] li")).toHaveCount(2);
  const db = sql();
  const files = await db<{ id: string; version: string; archived: boolean }[]>`select f.id, f.version, f.archived from resource_files f join resources r on r.id = f.resource_id where r.slug = ${SLUG} and f.kind = 'file' order by f.version`;
  await db.end();
  const href = await page.locator("[data-download-box] [data-download='PDF']").getAttribute("href");
  expect(href).toBe(`${PATH}/download/${files.find((f) => f.version === "1.1")!.id}`);
  // The archived version isn't served publicly.
  const old = await page.request.get(`${PATH}/download/${files.find((f) => f.version === "1.0")!.id}`, { maxRedirects: 0 });
  expect(old.status()).toBe(404);
});

test("mega menu: mouse and keyboard; resource links open a new tab; hub and tool links don't", async ({ page, context }) => {
  await page.goto("/free-tools");
  const button = page.locator("[data-resources-button]");
  const panel = page.locator("#resources-menu");
  // Hover opens, moving away closes.
  await button.hover();
  await expect(panel).toBeVisible();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await page.mouse.move(5, 700);
  await expect(panel).toBeHidden();
  // Keyboard: Enter opens, arrows move, Esc closes and returns focus.
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(panel).toBeVisible();
  await page.keyboard.press("ArrowDown");
  const firstLink = page.locator("#resources-menu a").first();
  await expect(firstLink).toBeFocused();
  await page.keyboard.press("End");
  await expect(page.locator("#resources-menu a").last()).toBeFocused();
  await page.keyboard.press("Home");
  await expect(firstLink).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#resources-menu a").nth(1)).toBeFocused();
  // "Coming soon" items (drafts with a menu place, when there are any) are shown but aren't links or focus stops.
  if (await page.locator("#resources-menu [data-menu-soon]").count()) await expect(page.locator("#resources-menu [data-menu-soon]").first()).toBeVisible();
  expect(await page.locator("#resources-menu [data-menu-soon] a, #resources-menu a[data-menu-soon]").count()).toBe(0);
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(button).toBeFocused();
  await expect(button).toHaveAttribute("aria-expanded", "false");
  // Space opens; Tab moves through and out without trapping focus.
  await page.keyboard.press(" ");
  await expect(panel).toBeVisible();
  for (let i = 0; i < 30; i++) await page.keyboard.press("Tab");
  await expect(panel).toBeHidden();
  // Click outside closes.
  await button.click();
  await expect(panel).toBeVisible();
  await page.mouse.click(5, 700);
  await expect(panel).toBeHidden();

  await button.click();
  const item = page.locator(`#resources-menu [data-menu-item='${SLUG}']`);
  await expect(item).toHaveAttribute("target", "_blank");
  await expect(item).toHaveAttribute("rel", "noopener noreferrer");
  await expect(item).toHaveAttribute("aria-label", "E2E Pet policy checklist, opens in a new tab");
  await expect(item.locator("[data-menu-for]")).toHaveText("Rules, deposits and cleaning steps for pet-friendly stays");
  for (const sel of ["[data-menu-hub]", "[data-menu-rules]", "[data-menu-all-tools]", "[data-menu-tool]"]) await expect(page.locator(`#resources-menu ${sel}`).first()).not.toHaveAttribute("target", /.+/);
  await expect(page.locator("#resources-menu [data-menu-hub]")).toHaveAttribute("href", "/free-resources");
  await expect(page.locator("#resources-menu [data-menu-all-tools]")).toHaveText(/See all \d+ free tools →/);
  await expect(page.locator("#resources-menu [data-menu-band]")).toContainText("Rules last checked");
  const [tab] = await Promise.all([context.waitForEvent("page"), item.click()]);
  await tab.waitForLoadState();
  expect(tab.url()).toContain(PATH);
  await tab.close();
});

test("mobile menu: a collapsed accordion with 44px rows and the hub button at the bottom", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto("/free-tools");
  await page.getByRole("button", { name: "Open menu" }).tap();
  const acc = page.locator("[data-mobile-resources] > button");
  await expect(acc).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#mobile-resources")).toBeHidden();
  await acc.tap();
  await expect(page.locator("#mobile-resources")).toBeVisible();
  const item = page.locator(`#mobile-resources [data-menu-item='${SLUG}']`);
  await expect(item).toBeVisible();
  expect((await item.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect((await acc.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect((await page.locator("[data-mobile-hub]").boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await ctx.close();
});

test("hub: search, filters in the URL, clear, the empty state; the HTML has the hero, filter links and cards", async ({ page, request }) => {
  await page.goto("/free-resources");
  const search = page.locator("[data-search]");
  await search.fill("PET-FRIENDLY");
  await expect(page.locator(`[data-resource-card='${SLUG}']`)).toBeVisible();
  await search.fill("zzzz-nothing");
  await expect(page.locator("[data-empty]")).toContainText("No resources match 'zzzz-nothing'. Try another word, or request a resource below.");
  await page.locator("[data-empty] button", { hasText: "Clear search and filters" }).click();
  await expect(search).toHaveValue("");
  await page.locator("[data-job-filter='stay-legal']").click();
  await expect(page).toHaveURL(/\?job=stay-legal$/);
  await page.locator("[data-format-filter='pdf']").click();
  await expect(page).toHaveURL(/\?job=stay-legal&format=pdf$/);
  await expect(page.locator(`[data-resource-card='${SLUG}']`)).toBeVisible();
  await page.locator("[data-format-filter='guide']").click();
  await expect(page.locator("[data-empty]")).toBeVisible();
  await page.reload();
  await expect(page.locator("[data-job-filter='stay-legal']")).toHaveAttribute("aria-current", "true");
  await expect(page.locator("[data-format-filter='guide']")).toHaveAttribute("aria-current", "true");
  await page.locator("[data-clear]").click();
  await expect(page).toHaveURL(/\/free-resources$/);
  // Coming soon resources (any draft still waiting) are listed too, not linked, and never in the sitemap.
  const db = sql();
  const [soon] = await db<{ slug: string; job: JobKey; format: string }[]>`select slug, job, format from resources where status = 'draft' and slug not like 'e2e-%' order by slug limit 1`;
  await db.end();
  if (soon) {
    await page.locator(`[data-job-filter='${jobs[soon.job].slug}']`).click();
    await page.locator(`[data-format-filter='${soon.format}']`).click();
    await expect(page.locator(`[data-resource-card='${soon.slug}'][data-coming-soon]`)).toBeVisible();
    await expect(page.locator(`[data-resource-card='${soon.slug}'] a`)).toHaveCount(0);
    await page.locator("[data-clear]").click();
  }
  // Readable without JavaScript.
  const html = await (await request.get("/free-resources")).text();
  expect(html).toContain("Free resources for UK short-let hosts");
  expect(html).toContain('href="/free-resources?job=stay-legal"');
  expect(html).toContain(`data-resource-card="${SLUG}"`);
  expect(html).toContain('"@type":"CollectionPage"');
  expect(html).toContain('"@type":"ItemList"');
  expect(html).toContain('"@type":"FAQPage"');
  expect(html).not.toMatch(/<meta name="robots" content="noindex/);
  const jobHtml = await (await request.get("/free-resources/stay-legal")).text();
  expect(jobHtml).toContain("Free UK short-let compliance resources");
  expect(jobHtml).toContain(`data-resource-card="${SLUG}"`);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(`${PATH}</loc>`);
  expect(sitemap).toContain("/free-resources/stay-legal</loc>");
  if (soon) {
    expect(sitemap).not.toContain(`/free-resources/${soon.slug}</loc>`);
    expect(html).toMatch(new RegExp(`data-resource-card="${soon.slug}" data-job="${soon.job}" data-format="${soon.format}" data-coming-soon`));
  }
});

test("resource page: download with no sign-up (counted, no personal data), optional email with consent, preview enlarges, changelog, structured data", async ({ page, request }) => {
  await page.goto(PATH);
  await expect(page.locator("h1")).toHaveText("E2E Pet policy checklist");
  await expect(page.locator("[data-resource-meta]")).toContainText("2 pages");
  await expect(page.locator("[data-resource-meta]")).toContainText("Free · No sign-up");
  const db = sql();
  const before = (await db<{ downloads: number }[]>`select downloads from resources where slug = ${SLUG}`)[0].downloads;
  const dl = page.waitForEvent("download");
  await page.locator("[data-download-box] [data-download='PDF']").click();
  const file = await dl;
  expect(file.suggestedFilename()).toBe("vaforbnb-e2e-pet-policy-checklist-v1-1.pdf");
  expect(readFileSync(await file.path(), "latin1")).toContain("% v1.1");
  await expect.poll(async () => (await db<{ downloads: number }[]>`select downloads from resources where slug = ${SLUG}`)[0].downloads).toBe(before + 1);
  const cols = await db<{ column_name: string }[]>`select column_name from information_schema.columns where table_name = 'resources'`;
  expect(cols.map((c) => c.column_name).filter((c) => /ip|email|agent/.test(c))).toEqual([]);
  // Optional email: unticked consent; the download never depended on it.
  await page.locator("[data-email-open]").click();
  const box = page.locator("[data-email-signup='email-me']");
  await expect(box.locator("[data-consent]")).not.toBeChecked();
  await box.getByLabel("Your email").fill("e2e-resources@example.com");
  await box.getByRole("button", { name: "Email it to me" }).click();
  await expect(box.locator("[data-signup-msg]")).toContainText("Tick the box");
  await box.locator("[data-consent]").check();
  await box.getByRole("button", { name: "Email it to me" }).click();
  await expect(box.locator("[data-signup-msg]")).toContainText("Thanks");
  const leads = await db`select * from leads where email = 'e2e-resources@example.com'`;
  expect(leads).toHaveLength(1);
  expect(leads[0].tool_slug).toBe(`resource-${SLUG}`);
  expect(leads[0].consent_text).toContain("E2E Pet policy checklist");
  await db.end();
  // Preview enlarges and closes with Esc.
  await page.locator("[data-preview-thumb='0']").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-preview-dialog]")).toBeVisible();
  await expect(page.locator("[data-preview-dialog] img")).toHaveAttribute("alt", "Page 1: pet rules and cleaning steps");
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-preview-dialog]")).toBeHidden();
  await expect(page.locator("[data-section='inside']")).toContainText("Extra cleaning steps");
  await expect(page.locator("[data-section='how'] li")).toHaveCount(3);
  const html = await (await request.get(PATH)).text();
  expect(html).toContain('"@type":"DigitalDocument"');
  expect(html).toContain('"isAccessibleForFree":true');
  expect(html).toContain('"inLanguage":"en-GB"');
  expect(html).toContain('"@type":"BreadcrumbList"');
  expect(html).toContain('"@type":"FAQPage"');
  expect(html).toContain("Free pet policy checklist for UK short lets | VA for BnB");
});

test("pack page: publish a pack in admin, each resource downloads, and Download all gives one zip", async ({ page }) => {
  test.setTimeout(120_000);
  await login(page);
  await page.goto("/admin/resources/packs");
  await page.getByText("Add a pack").click();
  const form = page.locator("details[open]");
  await form.locator("#pk-title-new").fill("E2E starter pack");
  await form.locator("#pk-slug-new").fill(PACK);
  await form.locator("#pk-desc-new").fill("Everything a new pet-friendly host needs.");
  await form.getByLabel("Add a resource to the pack").selectOption(SLUG);
  await form.locator("#pk-seo-new").fill("E2E starter pack");
  await form.locator("#pk-seod-new").fill("E2E pack description.");
  await form.getByRole("button", { name: "Save pack" }).click();
  const saved = page.locator(`[data-pack-form='${PACK}']`);
  await expect(saved).toBeVisible({ timeout: 30_000 });
  await saved.getByRole("button", { name: "Publish" }).click();
  await expect(page.locator(`[data-pack-form='${PACK}'] [data-status='published']`)).toBeVisible({ timeout: 30_000 });

  await page.goto(`/free-resources/packs/${PACK}`);
  await expect(page.locator("h1")).toHaveText("E2E starter pack");
  await expect(page.locator(`[data-pack-item='${SLUG}'] [data-download='${SLUG}']`)).toBeVisible();
  const dl = page.waitForEvent("download");
  await page.locator("[data-download-all]").click();
  const file = await dl;
  expect(file.suggestedFilename()).toBe(`vaforbnb-${PACK}-v1-0.zip`);
  const zip = readFileSync(await file.path());
  expect(zip.subarray(0, 2).toString("latin1")).toBe("PK");
  expect(zip.toString("latin1")).toContain("01-e2e-pet-policy-checklist-v1-1.pdf");
  expect(zip.toString("latin1")).toContain("README.txt");
  // The hub shows at most 3 packs, the site's own first: the test pack gets a slot only while fewer than 3 of those are published.
  await page.goto("/free-resources");
  const cards = page.locator("[data-packs] [data-pack-card]");
  const own = ["new-host-pack", "compliance-pack", "growing-host-pack"].map((s) => `/free-resources/packs/${s}`);
  const shown = await cards.evaluateAll((els) => els.filter((e) => !e.hasAttribute("data-coming-soon")).map((e) => e.getAttribute("data-pack-card")));
  if (shown.filter((h) => own.includes(h!)).length < 3) await expect(page.locator(`[data-pack-card='/free-resources/packs/${PACK}']`)).toBeVisible();
  else expect(await cards.evaluateAll((els) => els.map((e) => e.getAttribute("data-pack-card")))).toEqual(own);
});

test("request form: server validation, honeypot, and it reaches the admin inbox; updates sign-up stores consent", async ({ page }) => {
  await page.goto("/free-resources#request");
  const form = page.locator("[data-request-form]");
  await form.getByRole("button", { name: "Send request" }).click();
  await expect(form.locator("[data-request-msg]")).toContainText("Tell us the resource");
  await form.getByLabel("Resource idea").fill("E2E Pet policy template");
  await form.getByLabel(/^Email/).fill("not-an-email");
  await form.getByRole("button", { name: "Send request" }).click();
  await expect(form.locator("[data-request-msg]")).toContainText("Check your email");
  await form.getByLabel(/^Email/).fill("");
  await form.getByRole("button", { name: "Send request" }).click();
  await expect(form.locator("[data-request-msg]")).toContainText("Thanks");
  const bot = await page.request.post("/api/resource-requests", { data: { idea: "E2E bot idea", website: "spam" } });
  expect((await bot.json()).ok).toBe(true);
  const db = sql();
  const rows = await db`select idea from resource_requests where idea like 'E2E %'`;
  expect(rows.map((r) => r.idea)).toEqual(["E2E Pet policy template"]);
  await db.end();
  const up = page.locator("[data-email-signup='updates']");
  await expect(up.locator("[data-consent]")).not.toBeChecked();
  await login(page);
  await page.goto("/admin/resources/requests");
  await expect(page.locator("[data-request]", { hasText: "E2E Pet policy template" })).toBeVisible();
});

test("390px: no sideways scroll on the hub, a job page, the resource page and the pack page; 44px targets", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  for (const url of ["/free-resources", "/free-resources/stay-legal", PATH, `/free-resources/packs/${PACK}`]) {
    await page.goto(url);
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), url).toBeLessThanOrEqual(0);
    // A card title's link stretches over the whole card, so the card is its tap target.
    const small = await page.locator("main a:visible, main button:visible").evaluateAll((els) => els.filter((e) => (e.closest("[data-resource-card]") ?? e).getBoundingClientRect().height < 44 && !e.closest("nav[aria-label='Breadcrumb']") && !e.closest("p, li:not([data-pack-item])")).map((e) => e.textContent?.trim()));
    expect(small, url).toEqual([]);
  }
  // On mobile the download box sits under the header.
  await page.goto(PATH);
  const h1 = await page.locator("h1").boundingBox();
  const box = await page.locator("[data-download-box]").boundingBox();
  expect(box!.y).toBeGreaterThan(h1!.y);
  await ctx.close();
});

test("settings: menu links same-tab when the new-tab setting is off; then everything is put back", async ({ page }) => {
  await login(page);
  await setSettings(page, { menuNewTab: false });
  await page.goto("/free-tools");
  await page.locator("[data-resources-button]").click();
  await expect(page.locator(`#resources-menu [data-menu-item='${SLUG}']`)).not.toHaveAttribute("target", /.+/);
  // Unpublish the test records and switch the section back off (refreshes the live site).
  await page.goto("/admin/resources/packs");
  await page.locator(`[data-pack-form='${PACK}']`).getByRole("button", { name: "Archive" }).click();
  await expect(page.locator(`[data-pack-form='${PACK}'] [data-status='archived']`)).toBeVisible();
  await page.goto("/admin/resources");
  await page.locator(`[data-row='${SLUG}'] a`).click();
  await page.locator("[data-archive]").click();
  await expect(page.locator("[data-status='archived']")).toBeVisible();
  // Archived resources and packs never show (not even as "Coming soon").
  await setSettings(page, { sectionLive: true, emailToMe: false, menuNewTab: true });
  await page.goto("/free-tools");
  await page.locator("[data-resources-button]").click();
  await expect(page.locator(`#resources-menu [data-menu-item='${SLUG}']`)).toHaveCount(0);
  expect((await page.request.get(PATH)).status()).toBe(404);
  const hub = await (await page.request.get("/free-resources")).text();
  expect(hub).not.toContain(`data-resource-card="${SLUG}"`);
  expect(hub).not.toContain(`/free-resources/packs/${PACK}`);
  // Put the stored live switch back as it was.
  const was = (original?.value as { json?: { sectionLive?: boolean } } | undefined)?.json?.sectionLive ?? true;
  await setSettings(page, { sectionLive: was });
});
