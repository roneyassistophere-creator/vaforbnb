import { expect, test } from "@playwright/test";

/** Non-sheet pages whose Excel download was tested in Excel and Google Sheets show "Spreadsheet works in". */
const excel = "Does the Excel version work in Google Sheets?";
/** Each page and its Google Sheets FAQ question. */
const pages: Record<string, string> = {
  "cleaning-checklist": excel,
  "uk-safety-checklist": excel,
  "inventory-checklist": excel,
  "maintenance-checklist": excel,
  "uk-short-let-compliance-checklist": excel,
  "fire-safety-pack": "Does the fire safety log book work in Google Sheets?",
  "guest-register-template-printable": excel,
  "damage-incident-report": excel,
  "cleaner-onboarding-pack": "Does the turnover and pay log work in Google Sheets?",
  "sop-starter-pack": "Does the SOP tracker work in Google Sheets?",
  "listing-audit-checklist": excel,
  "new-listing-launch-checklist": excel,
  "photo-shoot-prep-checklist": excel,
  "tax-year-records-checklist": excel,
};
const slugs = Object.keys(pages);

for (const slug of slugs) {
  test(`${slug}: the Google Sheets FAQ is on the page and in the FAQ structured data`, async ({ page, request }) => {
    await page.goto(`/free-resources/${slug}`);
    await expect(page.locator("[data-section='faq']").getByRole("button", { name: pages[slug] })).toBeVisible();
    const html = await (await request.get(`/free-resources/${slug}`)).text();
    const faq = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((j) => j.includes('"FAQPage"'));
    expect(faq).toBeTruthy();
    expect(faq).toContain(pages[slug]);
  });
}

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
