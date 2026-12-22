import { expect, test, type Page } from "@playwright/test";

const PATH = "/free-tools/airbnb-cleaning-fee-calculator";
const KEYS = ["vaforbnb:tool:airbnb-cleaning-fee-calculator:v1", "vaforbnb:tool:airbnb-cleaning-fee-calculator:scenarios:v1", "vaforbnb:handoff:profit-inputs", "vaforbnb:handoff:stay-mix", "vaforbnb:handoff:linen-costs", "vaforbnb:handoff:cleaning-fee", "vaforbnb:tool:short-let-profit-calculator:v1"];

test.use({ locale: "en-GB", timezoneId: "Europe/London" });

function watch(page: Page) {
  const seen: { url: string; body: string }[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/_next/")) return;
    seen.push({ url: decodeURIComponent(r.url()), body: r.postData() ?? "" });
  });
  return seen;
}

async function open(page: Page, seed?: () => void) {
  await page.goto(PATH);
  await expect(page.locator("[data-tool][data-ready]")).toBeVisible();
  await page.evaluate((keys) => keys.forEach((k) => localStorage.removeItem(k)), KEYS);
  if (seed) await page.evaluate(seed);
  await page.goto(PATH);
  await expect(page.locator("[data-tool][data-ready]")).toBeVisible();
}

test("example, then switch the fee chips: the panel updates live", async ({ page }) => {
  await open(page);
  await page.locator("[data-example]").click();
  await expect(page.locator("[data-example-banner]")).toContainText("Example data");
  await expect(page.locator("[data-fee]")).toHaveText("Charge £70");
  await expect(page.locator("[data-covers]")).toHaveText("Covers £55.00 after fees (exact: £65.09)");
  await expect(page.locator("[data-short]")).toHaveText("A £55 fee would only leave you £46.48, which is £8.53 short each turnover.");
  await expect(page.locator("[data-tile='night']")).toContainText("Adds £23.33 a night");
  await expect(page.locator("[data-tile='rate']")).toContainText("Or raise your rate by £21.70");
  await page.getByLabel("Custom").check();
  await page.getByLabel("Platform fee", { exact: true }).fill("0");
  await expect(page.locator("[data-fee]")).toHaveText("Charge £55");
  await page.getByLabel("No rounding").check();
  await page.getByLabel(/Host-only fee/).check();
  await page.getByLabel("I’m VAT registered").check();
  await expect(page.locator("[data-covers]")).toContainText("exact: £78.11");
});

test("build the cost with hours × rate and per-set laundry", async ({ page }) => {
  await open(page);
  await page.getByLabel("Hours × hourly rate").check();
  await page.getByLabel("Hours per clean").fill("2.5");
  await page.getByLabel("Hourly rate", { exact: true }).fill("16");
  await page.getByLabel("Per set").check();
  await page.getByLabel("Bed sets", { exact: true }).fill("2");
  await page.getByLabel("£ per bed set").fill("7");
  await page.getByLabel("Towel sets", { exact: true }).fill("4");
  await page.getByLabel("£ per towel set").fill("2.5");
  await page.getByLabel("Consumables per stay").fill("6");
  await page.getByLabel("Waste collection share").fill("3");
  await page.getByLabel("Breakage and replacement allowance").fill("2");
  await expect(page.locator("[data-live-cost]")).toHaveText("Cost per turnover: £75.00");
  await page.getByRole("button", { name: "Hours: more" }).click();
  await expect(page.locator("[data-live-cost]")).toHaveText("Cost per turnover: £79.00");
});

test("Compare options: table and highlights; Option D appears when switched on", async ({ page }) => {
  await open(page);
  await page.locator("[data-example]").click();
  await page.getByLabel("No rounding").check();
  await page.locator("[data-tab='compare']").click();
  await expect(page.locator("[data-compare-summary]")).toContainText("A separate fee makes a 1-night stay cost guests £165.09. Folding it in makes it £121.70, but you keep £36.67 less on that stay.");
  const one = page.locator("[data-compare-table] [data-row='1']");
  await expect(one).toContainText("Cheapest a night for guests");
  await expect(one).toContainText("You keep most");
  await expect(page.locator("[data-option='D']")).toHaveCount(0);
  await page.getByText("Optional: your stay mix, short-stay fee, hybrid and mid-stay cleans").click();
  await page.getByLabel("My platform lets me set a separate short-stay cleaning fee").check();
  await page.getByLabel("Short-stay cleaning fee", { exact: true }).fill("80");
  await expect(page.locator("[data-option='D']")).toBeVisible();
  await expect(one).toContainText("Guest £180.00");
});

test("Stay mix: enter a mix, see the chart and the average check", async ({ page }) => {
  await open(page);
  await page.locator("[data-example]").click();
  await page.getByText("Optional: your stay mix, short-stay fee, hybrid and mid-stay cleans").click();
  await page.getByLabel("Use my stay mix").check();
  for (const [i, v] of [[0, "30"], [1, "30"], [2, "20"], [3, "10"], [4, "10"], [5, "0"]] as [number, string][]) await page.locator(`#cf-mix-${i}`).fill(v);
  await expect(page.locator("[data-mix-total]")).toHaveText("Stay mix adds up to 100%.");
  await page.locator("[data-tab='mix']").click();
  await expect(page.locator("[data-mix-chart]")).toBeVisible();
  await expect(page.locator("[data-mix-prompt]")).toContainText("Your stay mix averages 2.4 nights, but you entered 3. Use 2.4?");
  await page.getByRole("button", { name: "Use 2.4 nights" }).click();
  await expect(page.getByLabel("Average stay")).toHaveValue("2.4");
  await expect(page.locator("[data-mix-prompt]")).toHaveCount(0);
  await expect(page.locator("[data-what-this-means]")).toContainText("Many of your guests stay 1–2 nights");
});

test("validation: fees of 100% or more show the message and no result", async ({ page }) => {
  await open(page);
  await page.locator("[data-example]").click();
  await page.getByLabel("Custom").check();
  await page.getByLabel("Platform fee", { exact: true }).fill("90");
  await page.getByLabel("Management fee on cleaning fees").fill("10");
  await expect(page.locator("[data-no-result]")).toHaveText("Fees take the whole cleaning fee. Check your percentages.");
  await expect(page.getByText("Fees can’t add up to 100% or more.").first()).toBeVisible();
});

test("imports from the profit calculator, copy summary, scenarios, and the hand-off back", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const seen = watch(page);
  await open(page, () => {
    localStorage.setItem("vaforbnb:handoff:profit-inputs", JSON.stringify({ format: "vaforbnb-handoff", version: 1, kind: "profit-inputs", source: "short-let-profit-calculator", createdAt: new Date().toISOString(), data: { averageStay: 2.5, nightlyRate: 120, platformFeePercent: 14 } }));
  });
  await expect(page.locator("[data-imported]")).toContainText("Imported from Profit calculator: average stay, nightly rate, platform fee.");
  await expect(page.getByLabel("Average stay")).toHaveValue("2.5");
  await page.getByRole("button", { name: "Undo import" }).click();
  await expect(page.getByLabel("Average stay")).toHaveValue("3");
  await page.locator("[data-example]").click();
  await page.getByLabel("Cleaner’s fee per clean").fill("38.77");
  await page.getByRole("button", { name: "Copy summary" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("Cost per turnover: £58.77");
  await page.getByLabel("Scenario name").fill("Now");
  await page.locator("[data-save-scenario]").click();
  await page.getByLabel("Cleaner’s fee per clean").fill("45");
  await page.getByLabel("Scenario name").fill("Dearer cleaner");
  await page.locator("[data-save-scenario]").click();
  await expect(page.locator("[data-compare] tr[data-differs]").filter({ hasText: "Cost per turnover" })).toBeVisible();
  await page.locator("[data-to-profit]").click();
  const profit = page.locator("[data-tool='short-let-profit-calculator'][data-ready]");
  await expect(profit).toBeVisible();
  await expect(profit.locator("[data-imported]")).toContainText("Imported from Cleaning fee calculator: turnover cost £60.00, consumables £5.00 and a £80.00 cleaning fee charged per stay.");
  await expect(profit.getByLabel("Turnover cost per stay")).toHaveValue("60");
  for (const r of seen) expect(r.url + r.body).not.toContain("38.77");
});

test("the page HTML has the H1, all-in pricing from the Rules Hub, How it works and FAQ", async ({ request }) => {
  const html = await (await request.get(PATH)).text();
  expect(html).toContain("cleaning fee");
  expect(html).toContain("All-in pricing");
  expect(html).toContain("Digital Markets, Competition and Consumers Act 2024");
  expect(html).toContain("The gross-up");
  expect(html).toContain("Why is the suggested fee higher than my cleaning cost?");
  expect(html).toContain('"@type":"WebApplication"');
});

test.describe("phone (390px)", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("no sideways scroll, sticky bar, tables scroll inside their boxes, 44px targets", async ({ page }) => {
    await open(page);
    await page.locator("[data-example]").click();
    await expect(page.locator("[data-mobile-bar]")).toContainText("Charge £70 to cover £55");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    await page.locator("[data-tab='compare']").click();
    expect(await page.locator("[data-compare-scroll]").evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const small = await page.locator("[data-tool] button:visible").evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().height < 44).map((e) => e.textContent?.trim()));
    expect(small).toEqual([]);
  });
});

test("live: 5th in Know my numbers; linked from Cleaning coordination, Laundry, the profit calculator, Booking performance, Visitor levy and the sitemap", async ({ page, request }) => {
  await page.goto("/free-tools?job=know-my-numbers");
  const hub = page.locator("#cleaning-fee-calculator");
  await expect(hub).toHaveAttribute("href", PATH);
  await expect(hub).not.toContainText("Coming soon");
  await expect.poll(async () => (await page.locator("#all [id] [data-tool-name]").allTextContents()).slice(0, 5)).toEqual(["Short-let profit calculator", "Direct booking savings", "Booking performance", "Short-let vs long-let", "Cleaning fee calculator"]);
  await page.goto("/services/cleaning-coordination");
  await expect(page.locator("[data-cleaning-tool-link]")).toHaveText("Work out your cleaning fee");
  await page.goto("/services/laundry-and-maintenance");
  await expect(page.locator("[data-cleaning-tool-link]")).toHaveAttribute("href", PATH);
  await page.goto("/free-tools/uk-visitor-levy-calculator");
  await expect(page.locator("[data-related='cleaning-fee-calculator']")).toHaveAttribute("href", PATH);
  await page.goto("/free-tools/short-let-profit-calculator");
  const profit = page.locator("[data-tool='short-let-profit-calculator'][data-ready]");
  await expect(profit.locator("[data-turnover-link]")).toHaveAttribute("href", PATH);
  await expect(page.locator("[data-related='cleaning-fee-calculator']")).toHaveAttribute("href", PATH);
  // Booking performance sends its stay mix here.
  await page.goto("/free-tools/occupancy-adr-revpar-calculator");
  const perf = page.locator("[data-tool='occupancy-adr-revpar-calculator'][data-ready]");
  await expect(perf).toBeVisible();
  await perf.locator("[data-mode='list']").click();
  await perf.locator("[data-example]").click();
  await perf.locator("[data-to-cleaning]").click();
  await expect(page).toHaveURL(new RegExp(PATH));
  await expect(page.locator(`[data-tool='airbnb-cleaning-fee-calculator'][data-ready] [data-imported]`)).toContainText("Imported from Booking performance: stay mix");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(`${PATH}</loc>`);
  expect(await (await request.get(PATH)).text()).not.toMatch(/<meta name="robots" content="noindex/);
});
