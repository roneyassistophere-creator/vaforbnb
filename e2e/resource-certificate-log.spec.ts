import { execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";

/**
 * The Certificate and renewal log: hero, Works in, compare, tab tour, usual
 * intervals (stored figures), steps, the numbers, downloads, structured data, phone layout.
 * Run `npm run resources:apply -- certificate-and-renewal-log` first.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const ADMIN = "e2e-resources-admin@example.com";
const SLUG = "certificate-and-renewal-log";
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

async function open(page: Page) {
  await page.context().clearCookies();
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(ADMIN);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto(`/free-resources/preview/${id}`);
  await page.waitForLoadState("networkidle");
}

test("while it's a draft: the page 404s", async ({ request }) => {
  test.skip(status === "published", "Already published");
  expect((await request.get(`/free-resources/${SLUG}`)).status()).toBe(404);
});

test("the page: hero, Works in, compare, tab tour (6), intervals from stored figures, steps, numbers, FAQ, structured data", async ({ page }) => {
  await open(page);
  await expect(page.locator("h1")).toHaveText("Holiday let certificate tracker and renewal log");
  await expect(page.locator("[data-short-answer]")).toContainText("keeps every UK holiday let check in one place");
  await expect(page.locator("[data-resource-chips]")).toContainText("Stay legal");
  await expect(page.locator("[data-works-in-app]")).toHaveText(["Microsoft Excel"]);
  await expect(page.locator("[data-key-takeaways] li")).toHaveCount(5);
  // Log or reminders? Use both
  await expect(page.locator("[data-section='compare'] h2")).toHaveText("Log or reminders? Use both");
  await expect(page.locator("[data-section='compare'] tbody tr")).toHaveCount(2);
  await expect(page.locator("[data-section='compare']")).toContainText("import it into the reminders tool to get calendar alerts");
  // Tab tour: 6 cards with screenshots; Lists is "You can edit".
  await expect(page.locator("[data-tab-card]")).toHaveCount(6);
  await expect(page.locator("[data-tab-card] img")).toHaveCount(6);
  await expect(page.locator("[data-tab-card='Lists'] [data-tab-kind]")).toHaveText("You can edit");
  // Usual intervals: 20 rows in the workbook's order, months from the stored figures.
  const rows = page.locator("[data-interval-row]");
  await expect(rows).toHaveCount(20);
  await expect(rows.first()).toHaveAttribute("data-interval-row", "Gas safety record");
  await expect(page.locator("[data-interval-row='Gas safety record'] [data-interval]")).toHaveText("12 months");
  await expect(page.locator("[data-interval-row='Electrical installation report (EICR)'] [data-interval]")).toHaveText("5 years");
  await expect(page.locator("[data-interval-row='Legionella risk assessment review'] [data-interval]")).toHaveText("2 years");
  await expect(page.locator("[data-interval-row='Smoke and heat alarm replacement'] [data-interval]")).toHaveText("10 years");
  await expect(page.locator("[data-interval-row='Energy Performance Certificate (EPC)'] [data-interval]")).toHaveText("10 years");
  for (const item of ["Carbon monoxide alarm replacement", "Scotland short-term let licence", "Wales visitor accommodation registration", "Tourism NI certificate", "Mortgage or lease consent", "Other"])
    await expect(page.locator(`[data-interval-row='${item}'] [data-interval]`), item).toHaveText("Use the date on your document");
  await expect(page.locator("[data-interval-rules='epc']")).toHaveAttribute("href", "/uk-short-let-rules#epc");
  // How to use it, How the numbers work.
  await expect(page.locator("[data-section='how'] [data-step]")).toHaveCount(5);
  await expect(page.locator("[data-guide-table='numbers'] tbody tr")).toHaveCount(4);
  await expect(page.locator("[data-numbers-note]")).toHaveText("Example figures from the template as at 4 December 2026.");
  // Related, service, disclaimer, rules date.
  await expect(page.locator("[data-related-service]")).toHaveAttribute("href", "/services/laundry-and-maintenance");
  await expect(page.locator("[data-disclaimer]")).toContainText("It doesn't replace your fire risk assessment.");
  await expect(page.locator("[data-rules-date]")).toBeVisible();
  await expect(page.locator("[data-changelog]")).toContainText(/v1\.0, \d+ \w{3} \d{4}: first version/);
  const html = await page.content();
  expect(html.match(/"@type":"Question"/g)).toHaveLength(6);
  expect(html).toContain('"encodingFormat":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"');
  expect(html).not.toMatch(/24\/7|guarantee|you(&#x27;|’|')re (compliant|covered)/i);
  expect(await page.title()).toBe("Holiday Let Certificate Tracker & Renewal Log | VA for BnB");
});

test("downloads with no sign-up: the workbook (the supplied file, byte for byte) and the quick start", async ({ page }) => {
  await open(page);
  const box = page.locator("[data-download-box]");
  let dl = page.waitForEvent("download");
  await box.locator("[data-download='Excel workbook']").click();
  let file = await dl;
  expect(file.suggestedFilename()).toBe("vaforbnb-certificate-and-renewal-log-v1-0.xlsx");
  expect(createHash("sha256").update(readFileSync(await file.path())).digest("hex")).toBe("7fd1a3205950b01388c1ac3dc7307269fa42c06daf446480926911c02b1ff071");
  dl = page.waitForEvent("download");
  await box.locator("[data-download='PDF quick start']").click();
  file = await dl;
  expect(file.suggestedFilename()).toBe("vaforbnb-certificate-and-renewal-log-quick-start-v1-0.pdf");
  await expect(page.locator("[data-email-signup]")).toHaveCount(0);
});

test("admin record: Sheets and packs 3, two current files, seven previews, the VERIFY item blocks publishing", async ({ page }) => {
  await open(page);
  await page.goto(`/admin/resources/${id}`);
  await expect(page.locator("#r-col")).toHaveValue("sheets");
  await expect(page.locator("#r-order")).toHaveValue("3");
  await expect(page.locator("[data-files] [data-current]")).toHaveCount(2);
  await expect(page.locator("[data-preview-row]")).toHaveCount(7);
  await expect(page.locator("[data-interval-change]")).toHaveCount(0);
  await expect(page.locator("[data-rule-change]")).toHaveCount(0);
  test.skip(status === "published", "Already published");
  await expect(page.locator("[data-publish-needs]")).toContainText(/VERIFY|verify|FAQ 4/);
});

test.describe("phone (360px)", () => {
  test.use({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true });
  test("no sideways scroll", async ({ page }) => {
    await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});

test("live: the page and its place in the menu (Sheets and packs, 3rd)", async ({ page, request }) => {
  test.skip(status !== "published", "Not published yet");
  expect((await request.get(`/free-resources/${SLUG}`)).status()).toBe(200);
  await page.goto("/free-resources");
  await page.locator("[data-resources-button]").click();
  await expect(page.locator(`#resources-menu [data-menu-column='sheets'] [data-menu-item]`).nth(2)).toHaveAttribute("data-menu-item", SLUG);
});
