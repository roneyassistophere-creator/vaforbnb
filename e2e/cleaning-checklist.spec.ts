import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const PATH = "/free-tools/cleaning-checklist-generator";
const tool = (page: Page) => page.locator("[data-tool='cleaning-checklist-generator'][data-ready]");

test.use({ locale: "en-GB", timezoneId: "Europe/London" });

async function open(page: Page) {
  await page.goto(PATH);
  await expect(tool(page)).toBeVisible();
  await page.evaluate(() => Object.keys(localStorage).filter((k) => k.includes("cleaning-checklist") || k.includes("handoff")).forEach((k) => localStorage.removeItem(k)));
  await page.goto(PATH);
  await expect(tool(page)).toBeVisible();
}
const kitchenTexts = (page: Page) => page.locator("[data-section='kitchen'] [data-item] p.m-0.text-\\[15px\\]").allInnerTexts();

test("example: edit a task, add a custom task, reorder, then download the PDF and copy the text", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page);
  await page.locator("[data-example]").click();
  await expect(page.locator("[data-example-banner]")).toContainText("Example data");
  await expect(page.locator("[data-section='bedroom-1'] summary")).toContainText("Bedroom 1 (king)");
  await expect(page.locator("[data-section='bedroom-2'] summary")).toContainText("Bedroom 2 (twin singles)");
  await expect(page.locator("[data-item='kit-dishwasher@kitchen']")).toBeVisible();
  const counts = await page.locator("[data-counts]").innerText();
  expect(counts).toMatch(/^\d+ tasks · \d+ photo points · \d+ safety checks · about /);
  // Edit.
  await page.locator("[data-edit='kit-fridge@kitchen']").click();
  await page.locator("[data-edit-input]").fill("Empty, wipe and air the fridge");
  await page.locator("[data-save-edit]").click();
  await expect(page.locator("[data-item='kit-fridge@kitchen']")).toContainText("Empty, wipe and air the fridge");
  // Add a custom task with a photo point.
  await page.locator("[data-add-task='kitchen']").click();
  await page.locator("[data-new-task]").fill("Wipe the wine fridge");
  await page.locator("[data-add-form] select").selectOption("after");
  await page.locator("[data-new-minutes]").fill("4");
  await page.locator("[data-add-save]").click();
  await expect(page.locator("[data-section='kitchen']")).toContainText("Wipe the wine fridge");
  // Reorder, then reset.
  await page.locator("[data-up='kit-hob@kitchen']").click();
  expect((await kitchenTexts(page))[0]).toContain("Clean the hob");
  await page.reload();
  await expect(tool(page)).toBeVisible();
  expect((await kitchenTexts(page))[0]).toContain("Clean the hob");
  await page.locator("[data-reset-order]").click();
  expect((await kitchenTexts(page))[0]).toContain("Empty, wipe and air the fridge");
  // Quirks, then outputs.
  await page.locator("[data-quirks]").fill("Tumble dryer filter is behind the panel");
  const dl = page.waitForEvent("download");
  await page.locator("[data-download-pdf]").click();
  const file = await dl;
  expect(file.suggestedFilename()).toBe("canal-view-flat-turnover-checklist.pdf");
  expect(readFileSync(await file.path(), "latin1").startsWith("%PDF")).toBe(true);
  await page.locator("[data-copy-text]").click();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text).toContain("PROPERTY QUIRKS\nTumble dryer filter is behind the panel");
  expect(text).toContain("[ ] Wipe the wine fridge [Photo: after]");
  expect(text).toContain("[Safety check]");
});

test("removing a safety check asks first and shows in the summary", async ({ page }) => {
  await open(page);
  await page.locator("[data-example]").click();
  page.once("dialog", (d) => {
    expect(d.message()).toBe("This is a safety check. Remove anyway?");
    void d.accept();
  });
  await page.locator("[data-remove='saf-alarms@safety']").click();
  await expect(page.locator("[data-removed-safety]")).toContainText("Safety checks removed: 1");
  await page.getByRole("button", { name: "Restore removed items" }).click();
  await expect(page.locator("[data-removed-safety]")).toHaveCount(0);
});

test("pre-arrival after 10 days empty adds the flushing safety task; before photos off hides them", async ({ page }) => {
  await open(page);
  await page.locator("[data-example]").click();
  await page.locator("[data-step='type'] summary").click();
  await page.locator("[data-clean-type='prearrival']").check();
  await page.locator("[data-empty-days]").fill("10");
  await expect(page.locator("[data-item='saf-flush@safety']")).toContainText("Run all taps and showers");
  await page.locator("[data-empty-days]").fill("3");
  await expect(page.locator("[data-item='saf-flush@safety']")).toHaveCount(0);
  await page.locator("[data-clean-type='turnover']").check();
  await expect(page.locator("[data-photo-icon='before']").first()).toBeVisible();
  await page.locator("[data-option='before']").uncheck();
  await expect(page.locator("[data-photo-icon='before']")).toHaveCount(0);
});

test("phone mode: tick, pause and resume, close and reopen keeps progress; finish and copy the summary", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page);
  await page.locator("[data-example]").click();
  await page.locator("[data-start-phone]").click();
  const phone = page.locator("[data-phone-mode]");
  await expect(phone).toBeVisible();
  await phone.locator("[data-start]").click();
  await phone.locator("[data-phone-task='arr-before@arrival']").click();
  await phone.locator("[data-phone-task='arr-damage@arrival']").click();
  await expect(phone.locator("[data-progress]")).toHaveText(/^Arrival 2\/4 · Overall 2\/\d+$/);
  await phone.locator("[data-pause]").click();
  const t1 = await phone.locator("[data-timer]").innerText();
  await page.waitForTimeout(1500);
  expect(await phone.locator("[data-timer]").innerText()).toBe(t1);
  await phone.locator("[data-start]").click();
  await expect(phone.locator("[data-start]")).toHaveCount(0);
  await phone.locator("[data-next-area]").click();
  await expect(phone.locator("[data-photo-hint]").first()).toContainText(/Take an after photo: name it \d{4}-\d{2}-\d{2}_CanalViewFlat_Kitchen_after/);
  // Close and reopen (and reload): progress is kept.
  await phone.locator("[data-close-phone]").click();
  await page.reload();
  await expect(tool(page)).toBeVisible();
  await page.locator("[data-start-phone]").click();
  await expect(phone.locator("[data-progress]")).toHaveText(/Overall 2\/\d+$/);
  await expect(phone.locator("[data-phone-task='arr-before@arrival']")).toHaveAttribute("aria-checked", "true");
  // Report: an issue and low stock, then finish.
  for (let i = 0; i < 30; i++) {
    if (await phone.locator("[data-report-fields]").isVisible()) break;
    await phone.locator("[data-next-area]").click();
  }
  await phone.locator("[data-report='damage']").fill("Broken mug (kitchen)");
  await phone.locator("[data-low='Kitchen roll']").check();
  await phone.getByRole("button", { name: "Finish", exact: true }).first().click();
  await expect(phone.locator("[data-summary]")).toHaveText(/^Turnover complete – Canal View Flat – \w{3} \d{1,2} \w{3} \d{4}, \d{2}:\d{2}–\d{2}:\d{2}\. Tasks: 2 of \d+ done\. After photos: 0 of \d+\. Issues: Broken mug \(kitchen\)\. Low stock: Kitchen roll\.$/);
  await expect(phone.locator("[data-unticked-safety]")).toContainText("Safety checks not ticked:");
  await phone.locator("[data-copy-summary]").click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("Turnover complete – Canal View Flat");
  await expect(phone.locator("[data-history] tbody tr")).toHaveCount(1);
  await phone.locator("[data-new-run]").click();
  await expect(phone.locator("[data-start]")).toHaveText("Start");
});

test("send the time estimate to the Cleaning fee calculator through the shared format", async ({ page }) => {
  await open(page);
  await page.locator("[data-example]").click();
  await page.locator("[data-send-fee]").click();
  await page.waitForURL(/airbnb-cleaning-fee-calculator/);
  const h = await page.evaluate(() => JSON.parse(localStorage.getItem("vaforbnb:handoff:cleaning-checklist") ?? "null"));
  expect(h.data.hours).toBeGreaterThan(1);
  await expect(page.locator("[data-tool='airbnb-cleaning-fee-calculator'][data-ready] [data-imported]")).toContainText("Imported from Cleaning checklist generator: cleaner hours");
});

test("imports rooms from the Photo shot list planner, with Undo", async ({ page }) => {
  await open(page);
  await page.evaluate(() =>
    localStorage.setItem("vaforbnb:handoff:property-rooms", JSON.stringify({ format: "vaforbnb-handoff", version: 1, kind: "property-rooms", source: "airbnb-photo-shot-list", createdAt: "2026-11-27T10:00:00Z", data: { bedrooms: 3, beds: ["king", "double", "bunks"], ensuites: [true, false, false], bathrooms: 2, rooms: ["living", "kitchen"], appliances: ["dishwasher"], extras: ["hotTub"] } })),
  );
  await page.reload();
  await expect(tool(page)).toBeVisible();
  await page.locator("[data-import-all]").click();
  await expect(page.locator("[data-imported]")).toContainText("Imported from the Photo shot list planner");
  await expect(page.locator("[data-section='bedroom-3'] summary")).toContainText("Bedroom 3 (bunk beds)");
  await expect(page.locator("[data-section='hottub']")).toBeVisible();
  await page.getByRole("button", { name: "Undo import" }).click();
  await expect(page.locator("[data-section='bedroom-3']")).toHaveCount(0);
});

test("no network request contains property details, tasks, notes or run data", async ({ page }) => {
  const seen: string[] = [];
  page.on("request", (r) => {
    if (!r.url().includes("/_next/") && !r.url().includes("/fonts/")) seen.push(decodeURIComponent(r.url()) + (r.postData() ?? ""));
  });
  await open(page);
  await page.locator("[data-example]").click();
  await page.locator("[data-quirks]").fill("Spare key under the blue pot");
  await page.locator("[data-start-phone]").click();
  await page.locator("[data-phone-mode] [data-start]").click();
  await page.locator("[data-phone-task='arr-before@arrival']").click();
  expect(seen.filter((u) => u.includes("/api/"))).toHaveLength(0);
  for (const u of seen) for (const x of ["Canal View", "blue pot", "Before photos", "arr-before"]) expect(u).not.toContain(x);
});

test("the page HTML has the H1, sample outline, How it works, the disclaimer and FAQ", async ({ request }) => {
  const html = await (await request.get(PATH)).text();
  expect(html).toContain("What should my cleaner check at");
  expect(html).toContain("A sample turnover checklist");
  expect(html).toContain("Bedroom 1 (king)");
  expect(html).toContain("Why photo evidence matters");
  expect(html).toContain("Safety checks don&#x27;t replace your fire risk assessment");
  expect(html).toContain("What&#x27;s a pre-arrival check?");
  expect(html).toContain('"@type":"WebApplication"');
});

test.describe("phone (390px)", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("setup, room list and phone mode with large targets, sticky bar, no sideways scroll", async ({ page }) => {
    await open(page);
    await page.locator("[data-example]").click();
    await page.locator("[data-step='rooms'] summary").scrollIntoViewIfNeeded();
    await page.locator("[data-plus='bathrooms']").click();
    await expect(page.locator("[data-value='bathrooms']")).toHaveText("2");
    await expect(page.locator("[data-section='bathroom-2']")).toBeVisible();
    await expect(page.locator("[data-sticky-bar]")).toContainText(/\d+ tasks/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const small = await page.locator("[data-tool] button:visible").evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().height < 44).map((e) => e.textContent?.trim()));
    expect(small).toEqual([]);
    await page.locator("[data-start-phone]").click();
    await page.locator("[data-phone-mode] [data-start]").click();
    const tiny = await page.locator("[data-phone-mode] button:visible").evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().height < 56).map((e) => e.textContent?.trim()));
    expect(tiny).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});

test("live: 4th in Save time; linked from Cleaning coordination, Hosting time, Photo shot list, Certificate reminders, Cleaning fee and the sitemap", async ({ page, request }) => {
  await page.goto("/free-tools?job=save-time");
  const hub = page.locator("#cleaning-checklist-generator");
  await expect(hub).toHaveAttribute("href", PATH);
  await expect(hub).not.toContainText("Coming soon");
  await expect.poll(async () => (await page.locator("#all [id] [data-tool-name]").allTextContents()).slice(0, 4)).toEqual(["Hosting time calculator", "Guest message generator", "Welcome guide builder", "Cleaning checklist generator"]);
  await page.goto("/services/cleaning-coordination");
  await expect(page.locator("[data-checklist-link='hero']")).toHaveAttribute("href", PATH);
  await expect(page.locator("[data-checklist-link='checklist']")).toHaveAttribute("href", PATH);
  for (const url of ["/free-tools/holiday-let-certificate-reminders", "/free-tools/airbnb-cleaning-fee-calculator", "/free-tools/airbnb-photo-shot-list"]) {
    await page.goto(url);
    await expect(page.locator("[data-related='cleaning-checklist-generator']:visible").first()).toHaveAttribute("href", PATH);
  }
  // Hosting time: the "turnovers" tip.
  await page.goto("/free-tools/airbnb-hosting-time-calculator");
  const ht = page.locator("[data-tool='airbnb-hosting-time-calculator'][data-ready]");
  await ht.waitFor();
  await ht.locator("[data-example]").click();
  await expect(ht.locator(`[data-tip='turnovers'] a[href="${PATH}"]`)).toBeAttached();
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(`${PATH}</loc>`);
  expect(await (await request.get(PATH)).text()).not.toMatch(/<meta name="robots" content="noindex/);
});
