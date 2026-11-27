import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";

/**
 * Admin › Cleaning checklist: validation, then approving the Polish draft so
 * the free tool and its PDF use it. The library row is put back afterwards.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const EDITOR = "e2e-editor@example.com";
const KEY = "cleaningChecklist.library";
let original: { value: unknown; label: string | null; last_checked: string } | null = null;

test.describe.configure({ mode: "serial" });
test.use({ locale: "en-GB", timezoneId: "Europe/London" });

test.beforeAll(async () => {
  execSync(`npm run -s admin:create -- ${EDITOR} "E2E Editor" editor`, { env: { ...process.env, ADMIN_PASSWORD: PASSWORD }, stdio: "pipe" });
  const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
  original = (await sql<{ value: unknown; label: string | null; last_checked: string }[]>`select value, label, last_checked::text from figures where key = ${KEY}`)[0] ?? null;
  await sql.end();
});

test.afterAll(async () => {
  const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
  if (original) await sql`update figures set value = ${sql.json(original.value as never)}, label = ${original.label}, last_checked = ${original.last_checked} where key = ${KEY}`;
  else await sql`delete from figures where key = ${KEY}`;
  await sql`delete from audit_log where entity = 'cleaning-checklist' and user_email = ${EDITOR}`;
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

async function setApproved(page: Page, on: boolean) {
  await page.goto("/admin/cleaning-checklist");
  await expect(page.locator("[data-checklist-admin]")).toBeVisible();
  await page.locator("[data-admin-tab='languages']").click();
  const box = page.locator("[data-approve='pl']");
  if (on) await box.check();
  else await box.uncheck();
  await page.locator("[data-save-library]").click();
  await expect(page.getByRole("status").filter({ hasText: /Saved as version \d+/ })).toBeVisible();
}

test("editor: an unknown appliesWhen key is an error; coverage shows; approving Polish changes the tool and its PDF", async ({ page }) => {
  await login(page);
  await page.getByRole("link", { name: "Cleaning checklist" }).click();
  await expect(page.locator("[data-checklist-admin]")).toBeVisible();
  await page.locator("#cl-area").selectOption("kitchen");
  await page.locator("[data-admin-item='kit-dishwasher']").click();
  const applies = page.locator("#cl-applies");
  await applies.fill('{"swimmingPool": true}');
  await applies.blur();
  await expect(page.locator("[data-item-errors]")).toContainText("“swimmingPool” isn't a known setup key");
  await applies.fill('{"appliance": "dishwasher"}');
  await applies.blur();
  await expect(page.locator("[data-item-errors]")).toContainText("This item passes the checks.");
  await page.locator("[data-admin-tab='languages']").click();
  await expect(page.locator("[data-coverage-of='pl']")).toHaveText(/^\d+%$/);

  await setApproved(page, true);

  await page.goto("/free-tools/cleaning-checklist-generator");
  const tool = page.locator("[data-tool='cleaning-checklist-generator'][data-ready]");
  await expect(tool).toBeVisible();
  await page.evaluate(() => Object.keys(localStorage).filter((k) => k.includes("cleaning-checklist")).forEach((k) => localStorage.removeItem(k)));
  await page.reload();
  await expect(tool).toBeVisible();
  await page.locator("[data-example]").click();
  await page.locator("[data-step='type'] summary").click();
  await page.locator("[data-language]").selectOption("pl");
  await expect(page.locator("[data-section='kitchen'] summary")).toContainText("Kuchnia");
  await expect(page.locator("[data-item='bed-strip@bedroom-1']")).toContainText("Zdejmij pościel");
  await expect(page.getByText("Partly translated: missing items appear in English")).toBeVisible();
  await page.locator("[data-preview-toggle]").click();
  await expect(page.locator("[data-preview] [data-page]")).toBeVisible();
  await expect(page.locator("[data-preview] [data-page]")).toContainText("Kuchnia");
  const dl = page.waitForEvent("download");
  await page.locator("[data-download-pdf]").click();
  const file = await dl;
  expect(file.suggestedFilename()).toBe("canal-view-flat-turnover-checklist-pl.pdf");
  const bytes = readFileSync(await file.path(), "latin1");
  expect(bytes.startsWith("%PDF")).toBe(true);
  expect(bytes).toContain("NotoSans");

  await setApproved(page, false);
});
