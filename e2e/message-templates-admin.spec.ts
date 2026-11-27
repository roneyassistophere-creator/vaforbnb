import { execSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";

/**
 * Admin › Message templates. An editor validates and saves a template; the
 * free tool uses it straight away. The library row is put back afterwards.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const EDITOR = "e2e-editor@example.com";
const KEY = "guestMessages.library";
let original: { value: unknown; label: string | null; last_checked: string } | null = null;

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  execSync(`npm run -s admin:create -- ${EDITOR} "E2E Editor" editor`, { env: { ...process.env, ADMIN_PASSWORD: PASSWORD }, stdio: "pipe" });
  const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
  const rows = await sql<{ value: unknown; label: string | null; last_checked: string }[]>`select value, label, last_checked::text from figures where key = ${KEY}`;
  original = rows[0] ?? null;
  await sql.end();
});

test.afterAll(async () => {
  const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
  if (original) await sql`update figures set value = ${sql.json(original.value as never)}, label = ${original.label}, last_checked = ${original.last_checked} where key = ${KEY}`;
  else await sql`delete from figures where key = ${KEY}`;
  await sql`delete from audit_log where entity = 'message-templates' and user_email = ${EDITOR}`;
  await sql.end();
});

async function login(page: Page) {
  await page.context().clearCookies();
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(EDITOR);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

test("editor: validation errors, then a saved template shows in the free tool", async ({ page }) => {
  await login(page);
  await expect(page.getByRole("link", { name: "VA for BnB admin" })).toBeVisible();
  await page.getByRole("link", { name: "Message templates" }).click();
  await expect(page.locator("[data-message-admin]")).toBeVisible();
  await page.locator("#mt-situation").selectOption("mid-stay");
  const body = page.locator("#mt-body");
  const before = await body.inputValue();

  await body.fill(before + " {wifiName}");
  await expect(page.locator("[data-template-errors]")).toContainText("{wifiName} is used in the message but missing from the fields.");
  await body.fill(before.replace("message us here", "see www.myflat.co.uk"));
  await expect(page.locator("[data-template-errors]")).toContainText("Platform templates can't contain contact details");
  await page.locator("[data-save-library]").click();
  await expect(page.getByRole("status").filter({ hasText: "Not saved" })).toBeVisible();

  await body.fill("Hi {guestName}, how is everything at {propertyName}? Just reply here if you need us. {hostName}");
  await expect(page.locator("[data-template-errors]")).toContainText("This template passes the checks.");
  await expect(page.locator("[data-admin-preview]")).toHaveText("Hi Sam Jones, how is everything at Canal View Flat? Just reply here if you need us. Kazi");
  await page.locator("[data-save-library]").click();
  await expect(page.getByRole("status").filter({ hasText: /Saved as version \d+/ })).toBeVisible();

  await page.goto("/free-tools/guest-message-generator");
  await expect(page.locator("[data-tool][data-ready]")).toBeVisible();
  await page.locator("[data-example]").click();
  await page.locator("[data-situation='mid-stay']").click();
  await expect(page.locator("[data-preview]")).toHaveText("Hi Sam, how is everything at Canal View Flat? Just reply here if you need us. Kazi");
  // Logged (the audit page itself is for admins).
  const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
  const log = await sql<{ summary: string }[]>`select summary from audit_log where entity = 'message-templates' and user_email = ${EDITOR} order by at desc limit 1`;
  await sql.end();
  expect(log[0]?.summary).toMatch(/^Message templates v\d+: 1 template added or edited$/);
});
