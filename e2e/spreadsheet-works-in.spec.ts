import { expect, test } from "@playwright/test";

/** Non-sheet pages whose Excel download was tested in Excel and Google Sheets show "Spreadsheet works in". */
const slugs = [
  "cleaning-checklist",
  "uk-safety-checklist",
  "inventory-checklist",
  "maintenance-checklist",
  "uk-short-let-compliance-checklist",
  "fire-safety-pack",
  "guest-register-template-printable",
  "damage-incident-report",
  "cleaner-onboarding-pack",
  "sop-starter-pack",
  "listing-audit-checklist",
  "new-listing-launch-checklist",
  "photo-shoot-prep-checklist",
  "tax-year-records-checklist",
];

for (const slug of slugs) {
  test(`${slug}: Spreadsheet works in Microsoft Excel and Google Sheets`, async ({ page }) => {
    await page.goto(`/free-resources/${slug}`);
    const line = page.locator("[data-works-in]");
    await expect(line).toHaveCount(1);
    await expect(line).toContainText("Spreadsheet works in:");
    await expect(line.locator("[data-works-in-app]")).toHaveText(["Microsoft Excel", "Google Sheets"]);
  });
}

test("sheet pages keep the plain Works in label", async ({ page }) => {
  await page.goto("/free-resources/short-let-finance-sheet");
  await expect(page.locator("[data-works-in] > span").first()).toHaveText("Works in:");
});
