import { expect, test, type Page } from "@playwright/test";

/**
 * "Import from your log" on the Certificate reminders tool: the log's example
 * rows (a CSV saved from its Certificates tab, and pasted rows) become reminders,
 * all on the device: nothing is sent anywhere.
 */
const PATH = "/free-tools/holiday-let-certificate-reminders";
const STORAGE_KEY = "vaforbnb:tool:holiday-let-certificate-reminders:v1";

test.use({ locale: "en-GB", timezoneId: "Europe/London" });

const csv = [
  "Certificates and renewals,,,,,,,,,",
  ",,,,,,,,,",
  ",,,,,,,,,",
  ",,,,,,,,,",
  "Property,Item,Last done or issued,Due date on document (optional),Your interval in months (optional),Interval used (months),Next due,Days left,Status,Basis",
  '"Flat 2, Canal St",Gas safety record,20 Dec 2025,,,12,20 Dec 2026,16,Due soon,Law',
  '"Flat 2, Canal St",Electrical installation report (EICR),01 Mar 2022,01 Mar 2027,,60,01 Mar 2027,87,OK,Use',
  '"Flat 2, Canal St",Fire risk assessment review,01 Nov 2025,,,12,01 Nov 2026,-33,Overdue,Law',
  "Seaview Cottage,Holiday let insurance,01 Mar 2026,,,12,01 Mar 2027,87,OK,Your",
  "Seaview Cottage,Smoke and heat alarm replacement,01 May 2019,,,120,01 May 2029,879,OK,Typically",
  "Seaview Cottage,Carbon monoxide alarm replacement,01 Feb 2024,,,,,,Add a due date,As",
  "Seaview Cottage,Boiler service,15 Dec 2025,,,12,,,,As",
].join("\r\n");

async function open(page: Page) {
  await page.goto(PATH);
  await page.evaluate((k) => localStorage.removeItem(k), STORAGE_KEY);
  await page.reload();
  await expect(page.locator("[data-tool][data-ready]")).toBeVisible();
  await page.locator("[data-import-log] summary").click();
}

test("CSV file: 7 rows → 6 reminders and 1 “Needs a date”; added to the tool; nothing is uploaded", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (r) => {
    const body = r.postData() ?? "";
    if (/Seaview|Canal St|Gas safety record/.test(body + r.url())) sent.push(r.url());
  });
  await open(page);
  await expect(page.locator("[data-import-steps] li")).toHaveCount(3);
  await page.locator("[data-import-file]").setInputFiles({ name: "certificates.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await expect(page.locator("[data-import-row]")).toHaveCount(6);
  await expect(page.locator("[data-import-row]").first()).toContainText("Gas safety record · Flat 2, Canal St");
  await expect(page.locator("[data-import-row]").first()).toContainText("20 December 2026");
  await expect(page.locator("[data-import-row]", { hasText: "Boiler service · Seaview Cottage" })).toContainText("15 December 2026");
  await expect(page.locator("[data-import-need]")).toHaveText(["Needs a date: Carbon monoxide alarm replacement, Seaview Cottage"]);
  await page.locator("[data-import-add]").click();
  await expect(page.locator("[data-import-done]")).toContainText("Added 6 reminders");
  // Both properties now exist, and the table covers all properties.
  await expect(page.locator("#tool select").first().locator("option")).toHaveText(["Flat 2, Canal St", "Seaview Cottage"]);
  await expect(page.getByRole("heading", { name: "Due dates: all properties" })).toBeVisible();
  const saved = await page.evaluate((k) => localStorage.getItem(k), STORAGE_KEY);
  expect(saved).toContain("Seaview Cottage");
  expect(saved).toContain('"fra":"2026-11-01"');
  expect(sent).toEqual([]);
});

test("pasted rows with a date like 2026/12/20 are rejected, naming the row", async ({ page }) => {
  await open(page);
  await page.locator("[data-import-paste]").fill("Property\tItem\tLast done or issued\tInterval used (months)\tNext due\nFlat 2, Canal St\tGas safety record\t20/12/2025\t12\t20/12/2026\nFlat 2, Canal St\tTV licence\t\t\t2026/12/20");
  await page.locator("[data-import-read]").click();
  await expect(page.locator("[data-import-row]")).toHaveCount(1);
  await expect(page.locator("[data-import-error='3']")).toHaveText("Row 3 (TV licence, Flat 2, Canal St): “2026/12/20” in “Next due” isn't a date we can read. Use dd/mm/yyyy or yyyy-mm-dd, then import again.");
});

test("the legionella risk assessment is tagged Required (matching the UK Rules Hub card)", async ({ page }) => {
  await open(page);
  await expect(page.locator("#item-legionella")).toContainText("Required");
  await expect(page.locator("#item-legionella")).not.toContainText("Recommended");
});
