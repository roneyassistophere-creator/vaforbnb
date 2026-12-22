import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const PATH = "/free-tools/linen-and-supplies-calculator";
const tool = (page: Page) => page.locator("[data-tool='linen-and-supplies-calculator'][data-ready]");

test.use({ locale: "en-GB", timezoneId: "Europe/London" });

async function open(page: Page, query = "") {
  await page.goto(PATH);
  await expect(tool(page)).toBeVisible();
  await page.evaluate(() => Object.keys(localStorage).filter((k) => k.includes("linen-and-supplies") || k.includes("handoff")).forEach((k) => localStorage.removeItem(k)));
  await page.goto(PATH + query);
  await expect(tool(page)).toBeVisible();
}

test("example: a 2-day laundry service with back-to-back stays gives par 4, with the why sentence", async ({ page }) => {
  await open(page);
  await page.locator("[data-example]").click();
  await expect(page.locator("[data-example-banner]")).toContainText("Example data");
  await expect(page.locator("[data-par]")).toHaveText("Par: 3 sets per bed");
  await expect(page.locator("[data-line='fitted-king'] [data-qty]")).toHaveText("3");
  await expect(page.locator("[data-line='pillowcase'] [data-qty]")).toHaveText("24");
  await page.locator("[data-radio='laundry-service']").check();
  await expect(page.locator("[data-value='turnaround']")).toHaveText("2");
  await page.locator("[data-radio='b2b-yes']").check();
  await expect(page.locator("[data-par]")).toHaveText("Par: 4 sets per bed");
  await page.locator("[data-why]").click();
  await expect(page.locator("[data-reason]")).toHaveText("1 on the bed + 2 in the wash (your laundry takes 2 days and changeovers can be 1 day apart) + 1 spare = 4 sets.");
  await expect(page.locator("[data-line='fitted-king'] [data-qty]")).toHaveText("4");
  // Own par lower than recommended: a warning in words.
  await page.locator("[data-radio='par-own']").check();
  await page.locator("[data-minus='own-par']").click();
  await expect(page.locator("[data-par-warning]")).toContainText("You may run out on busy weeks.");
  await expect(page.locator("[data-what]")).toContainText("Your par is lower than we'd suggest");
  // Already own.
  await page.locator("[data-radio='par-recommended']").check();
  await page.locator("#own-bath-towel").fill("4");
  await expect(page.locator("[data-line='bath-towel'] [data-buy]")).toHaveText("12");
});

test("supplies: toggle items, change the cycle, on hand amounts, Low labels", async ({ page }) => {
  await open(page);
  await page.locator("[data-example]").click();
  await page.locator("[data-input-tab='supplies']").click();
  await page.locator("[data-result-tab='restock']").click();
  await expect(page.locator("[data-restock-row='toilet-roll'] [data-keep]")).toHaveText("8");
  await expect(page.locator("[data-restock-row='toilet-roll'] [data-to-order]")).toHaveText("19");
  await page.locator("#oh-toilet-roll").fill("5");
  await expect(page.locator("[data-restock-row='toilet-roll'] [data-low]")).toHaveText("Low");
  await expect(page.locator("[data-restock-row='toilet-roll'] [data-to-order]")).toHaveText("14");
  await expect(page.locator("[data-restock-row='toilet-roll'] [data-packs-to-order]")).toHaveText("2");
  await page.locator("[data-radio='cycle-monthly']").check();
  await expect(page.locator("[data-packs]")).toContainText("This month: order");
  await page.locator("[data-supply-on='tea']").uncheck();
  await expect(page.locator("[data-restock-row='tea']")).toHaveCount(0);
  await page.locator("[data-has='dishwasher']").uncheck();
  await expect(page.locator("[data-restock-row='dishwasher-tablets']")).toHaveCount(0);
  // A custom item.
  await page.locator("[data-add-supply-open]").click();
  await page.locator("[data-new-supply]").fill("Coffee filters");
  await page.locator("[data-add-supply-save]").click();
  await expect(page.locator("[data-restock]")).toContainText("Coffee filters");
});

test("downloads: CSV, PDF and restock reminders", async ({ page }) => {
  await open(page);
  await page.locator("[data-example]").click();
  let dl = page.waitForEvent("download");
  await page.locator("[data-csv='both']").click();
  let file = await dl;
  expect(file.suggestedFilename()).toBe("canal-view-flat-shopping-and-restock-list.csv");
  const csv = readFileSync(await file.path(), "utf8");
  expect(csv).toContain("Group,Item,Needed,Already own,To buy");
  expect(csv).toContain("Item,Monthly need,Need this cycle,Keep at least");
  dl = page.waitForEvent("download");
  await page.locator("[data-download-pdf]").click();
  file = await dl;
  expect(readFileSync(await file.path(), "latin1").startsWith("%PDF")).toBe(true);
  await page.locator("[data-result-tab='restock']").click();
  dl = page.waitForEvent("download");
  await page.locator("[data-reminders]").click();
  file = await dl;
  expect(file.suggestedFilename()).toBe("canal-view-flat-restock-reminders.ics");
  const ics = readFileSync(await file.path(), "utf8");
  expect(ics).toContain("BEGIN:VCALENDAR\r\n");
  expect((ics.match(/BEGIN:VEVENT/g) ?? []).length).toBe(7);
  expect(ics).toContain("SUMMARY:Restock – Canal View Flat");
});

test("costs and handoffs: laundry and consumables reach the Cleaning fee calculator; cupboard levels reach the checklist", async ({ page }) => {
  await open(page);
  await page.locator("[data-example]").click();
  await page.locator("[data-card='linen'] summary", { hasText: "Laundry service prices" }).click();
  await page.locator("#lp-king").fill("6");
  await page.locator("#lp-single").fill("4");
  await page.locator("#lp-towel").fill("2");
  await page.locator("#lp-mat").fill("1");
  await page.locator("#lp-tea").fill("0.5");
  await page.locator("[data-input-tab='supplies']").click();
  await page.locator("#pr-toilet-roll").fill("4.50");
  await page.locator("[data-result-tab='costs']").click();
  await expect(page.locator("[data-cost='Laundry cost per turnover'] dd")).toHaveText("£21.00");
  await expect(page.locator("[data-costs-line]")).toContainText("£11.25/month supplies");
  await page.locator("[data-send-fee]").click();
  await page.waitForURL(/airbnb-cleaning-fee-calculator/);
  await expect(page.locator("[data-tool='airbnb-cleaning-fee-calculator'][data-ready] [data-imported]")).toContainText("Imported from Linen and supplies calculator");
  const h = await page.evaluate(() => JSON.parse(localStorage.getItem("vaforbnb:handoff:linen-costs") ?? "null"));
  expect(h.data).toMatchObject({ laundryPerStay: 21, consumablesPerStay: 1.88 });
  await page.goto(PATH);
  await expect(tool(page)).toBeVisible();
  await page.locator("[data-result-tab='cupboard']").click();
  await page.locator("[data-send-checklist]").click();
  await page.waitForURL(/cleaning-checklist-generator/);
  const cl = page.locator("[data-tool='cleaning-checklist-generator'][data-ready]");
  await expect(cl.locator("[data-import-banner]")).toContainText("Linen and supplies");
  await cl.locator("[data-import-all]").click();
  await expect(cl.locator("[data-restock]")).toBeVisible();
  await expect(cl.locator("[data-restock] input[aria-label='Restock item 1']")).toHaveValue("Toilet roll");
});

test("imports beds from the Cleaning checklist, with Undo", async ({ page }) => {
  await open(page);
  await page.evaluate(() =>
    localStorage.setItem("vaforbnb:handoff:property-rooms", JSON.stringify({ format: "vaforbnb-handoff", version: 1, kind: "property-rooms", source: "cleaning-checklist-generator", createdAt: "2026-11-28T10:00:00Z", data: { propertyName: "Harbour Loft", bedrooms: 2, beds: ["super-king", "bunk"], bathrooms: 2, appliances: ["washer"], extras: ["hot-tub"] } })),
  );
  await page.reload();
  await expect(tool(page)).toBeVisible();
  await expect(page.locator("[data-import-banner]")).toContainText("Cleaning checklist");
  await page.locator("[data-import-all]").click();
  await expect(page.locator("[data-imported]")).toContainText("beds");
  await expect(page.locator("[data-value='bed-super-king']")).toHaveText("1");
  await expect(page.locator("[data-value='bed-single']")).toHaveText("2");
  await expect(page.locator("[data-has='dishwasher']")).not.toBeChecked();
  await page.getByRole("button", { name: "Undo import" }).click();
  await expect(page.locator("[data-value='bed-super-king']")).toHaveText("0");
});

test("saved scenarios", async ({ page }) => {
  await open(page);
  await page.locator("[data-example]").click();
  await page.getByLabel("Scenario name").fill("Same-day laundry");
  await page.locator("[data-save-scenario]").click();
  await expect(page.locator("[data-scenarios]")).toContainText("Same-day laundry");
});

test("from the kit: step 5 badge and the kit-complete card", async ({ page }) => {
  await open(page, "?kit=growing");
  await expect(page.locator("[data-kit-badge]")).toHaveText("Growing host kit · step 5");
  await page.locator("[data-example]").click();
  await expect(page.locator("[data-kit-complete]")).toContainText("Kit complete");
  await expect(page.locator("[data-kit-hub]")).toHaveAttribute("href", "/free-tools");
  await expect(page.locator("[data-kit-complete]")).toContainText("Laundry and maintenance");
});

test("no network request contains the host's figures", async ({ page }) => {
  const seen: string[] = [];
  page.on("request", (r) => {
    if (!r.url().includes("/_next/")) seen.push(decodeURIComponent(r.url()) + (r.postData() ?? ""));
  });
  await open(page);
  await page.locator("[data-example]").click();
  await page.locator("[data-property-name]").fill("Zebra Mews");
  await page.locator("#ls-stays").fill("7.77");
  expect(seen.filter((u) => u.includes("/api/"))).toHaveLength(0);
  for (const u of seen) for (const x of ["Zebra Mews", "7.77"]) expect(u).not.toContain(x);
});

test("the page HTML has the H1, How it works, the assumptions table, the disclaimer and FAQ", async ({ request }) => {
  const html = await (await request.get(PATH)).text();
  expect(html).toContain("How much linen and stock");
  expect(html).toContain("Our starting assumptions");
  expect(html).toContain("ASSUMPTION");
  expect(html).toContain("Sets per bed (par)");
  expect(html).toContain("Busy periods, back-to-back stays and larger groups use more");
  expect(html).toContain("What&#x27;s a par level?");
  expect(html).toContain('"@type":"WebApplication"');
});

test.describe("phone (390px)", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("no sideways scroll, sticky bar, tables scroll in their boxes, 44px targets", async ({ page }) => {
    await open(page);
    await page.locator("[data-example]").click();
    await expect(page.locator("[data-sticky-bar]")).toContainText(/3 sets per bed · \d+ rolls a month/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const box = page.locator("[data-results] [data-scroll-box]").first();
    expect(await box.evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true);
    await page.locator("[data-input-tab='supplies']").click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const small = await page.locator("[data-tool] button:visible").evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().height < 44).map((e) => e.textContent?.trim()));
    expect(small).toEqual([]);
  });
});

test("live: 5th in Save time; linked from Laundry and maintenance, Cleaning fee, Cleaning checklist, Direct booking kit, related tools and the sitemap", async ({ page, request }) => {
  await page.goto("/free-tools?job=save-time");
  const hub = page.locator("#linen-and-supplies-calculator");
  await expect(hub).toHaveAttribute("href", PATH);
  await expect(hub).not.toContainText("Coming soon");
  await expect.poll(async () => (await page.locator("#all [id] [data-tool-name]").allTextContents()).slice(0, 5)).toEqual(["Hosting time calculator", "Guest message generator", "Welcome guide builder", "Cleaning checklist generator", "Linen and supplies calculator"]);
  // Service page: a secondary button, after the service's own call to action.
  await page.goto("/services/laundry-and-maintenance");
  await expect(page.locator("[data-linen-link]")).toHaveAttribute("href", PATH);
  await expect(page.locator("[data-linen-link]")).toHaveText("Work out your linen and stock");
  // Cleaning fee: the laundry hint, and related tools.
  await page.goto("/free-tools/airbnb-cleaning-fee-calculator");
  const cf = page.locator("[data-tool='airbnb-cleaning-fee-calculator'][data-ready]");
  await cf.waitFor();
  await expect(cf.locator("[data-linen-link]")).toHaveAttribute("href", PATH);
  await expect(cf.locator("[data-linen-link]")).toHaveText("Work out my laundry cost");
  await expect(page.locator("[data-related='linen-and-supplies-calculator']:visible").first()).toHaveAttribute("href", PATH);
  // Cleaning checklist: the restock section link, and related tools.
  await page.goto("/free-tools/cleaning-checklist-generator");
  const cl = page.locator("[data-tool='cleaning-checklist-generator'][data-ready]");
  await cl.waitFor();
  await expect(page.locator("[data-related='linen-and-supplies-calculator']:visible").first()).toHaveAttribute("href", PATH);
  const opt = cl.locator("[data-option='restock']");
  if (!(await opt.isChecked())) await opt.check();
  await expect(cl.locator("[data-restock] [data-linen-link]").first()).toHaveAttribute("href", PATH);
  // Direct booking kit: the next step goes to this tool, with the kit flag.
  await page.goto("/free-tools/direct-booking-savings-calculator?kit=growing");
  await page.locator("[data-tool='direct-booking-savings-calculator'][data-ready]").waitFor();
  await expect(page.locator("[data-kit-next]")).toHaveAttribute("href", `${PATH}?kit=growing`);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(`${PATH}</loc>`);
  expect(await (await request.get(PATH)).text()).not.toMatch(/<meta name="robots" content="noindex/);
});
