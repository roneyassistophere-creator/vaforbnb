import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const PATH = "/free-tools/airbnb-hosting-time-calculator";
const KEYS = ["vaforbnb:tool:airbnb-hosting-time-calculator:v1", "vaforbnb:tool:airbnb-hosting-time-calculator:scenarios:v1", "vaforbnb:handoff:profit-inputs", "vaforbnb:handoff:booking-performance", "vaforbnb:handoff:stay-mix", "vaforbnb:handoff:hosting-time", "vaforbnb:tool:short-let-vs-long-let-calculator:v1"];

test.use({ locale: "en-GB", timezoneId: "Europe/London" });

function watch(page: Page) {
  const seen: { url: string; body: string }[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/_next/")) return;
    seen.push({ url: decodeURIComponent(r.url()), body: r.postData() ?? "" });
  });
  return seen;
}

async function open(page: Page, query = "") {
  await page.goto(PATH);
  await expect(page.locator("[data-tool][data-ready]")).toBeVisible();
  await page.evaluate((keys) => keys.forEach((k) => localStorage.removeItem(k)), KEYS);
  await page.goto(PATH + query);
  await expect(page.locator("[data-tool][data-ready]")).toBeVisible();
}
const head = (page: Page) => page.locator("[data-headline]");

test("starting assumptions, then two sliders: the headline and charts update live", async ({ page }) => {
  await open(page);
  await page.getByLabel("Bookings per month").fill("8");
  await page.locator("[data-assumptions]").click();
  await expect(head(page).locator("[data-hours]")).toHaveText("17 h 20 m a month");
  await expect(head(page).locator("[data-year]")).toHaveText("208 hours a year · 27.7 working days");
  await expect(head(page).locator("[data-tile='per-booking']")).toContainText("2 h 10 m");
  await expect(head(page).locator("[data-tile='drain']")).toContainText("Guest messages (6 h a month)");
  await page.getByRole("textbox", { name: "Messages per booking" }).fill("30");
  await page.getByRole("textbox", { name: "Pricing and calendar per week" }).fill("120");
  await expect(head(page).locator("[data-hours]")).toHaveText("19 h 40 m a month");
  await page.locator("[data-tab='where']").click();
  await expect(page.locator("[data-category-table]")).toContainText("Pricing");
  await expect(page.getByRole("button", { name: /Use the default for Messages per booking/ })).toBeVisible();
});

test("Detailed: values carry over, and a custom weekly task updates the totals", async ({ page }) => {
  await open(page);
  await page.locator("[data-example]").click();
  await expect(page.locator("[data-example-banner]")).toContainText("Example data");
  await page.locator("[data-mode='detailed']").click();
  await expect(head(page).locator("[data-hours]")).toHaveText("17 h 20 m a month");
  await page.getByLabel("Task name").fill("Social media");
  await page.getByLabel("Minutes", { exact: true }).last().fill("30");
  await page.locator("[data-add-custom]").click();
  await expect(page.locator("[data-custom='Social media']")).toBeVisible();
  await expect(head(page).locator("[data-hours]")).toHaveText("19 h 30 m a month");
  // Out-of-hours: interruptions shown.
  await page.locator("[data-task='ooh'] input[type=checkbox]").check();
  await expect(head(page).locator("[data-tile='ooh']")).toContainText("4 interruptions a month");
});

test("portfolio with 2 named properties and the shared toggle", async ({ page }) => {
  await open(page);
  await page.locator("[data-example]").click();
  await page.getByLabel("I have several properties").check();
  await page.getByLabel("Property name").first().fill("Flat 1");
  await page.locator("[data-add-property]").click();
  await page.getByLabel("Property name").nth(1).fill("Flat 2");
  await page.getByLabel("Flat 2: bookings a month").fill("8");
  // 2 × (1,040 − 120) + 120 = 1,960 min.
  await expect(head(page).locator("[data-hours]")).toHaveText("32 h 40 m a month");
  await page.getByLabel("Admin time is shared across properties").uncheck();
  await expect(head(page).locator("[data-hours]")).toHaveText("34 h 40 m a month");
  await page.locator("[data-tab='overview']").click();
  await expect(page.locator("[data-portfolio-table]")).toContainText("Flat 2");
});

test("Hand it over and What it’s worth", async ({ page }) => {
  await open(page);
  await page.locator("[data-example]").click();
  await page.getByLabel("My monthly profit (optional)").fill("1500");
  await expect(head(page).locator("[data-effective]")).toHaveText("Your hosting pays you £86.54 an hour");
  await page.locator("[data-tab='handover']").click();
  await expect(page.locator("[data-handover]")).toHaveText("About 16.3 hours a month could be handed over · 1 hours stay with you (decisions and approvals)");
  await expect(page.locator("[data-service-hours]")).toContainText("Monday to Saturday, 8am–8pm UK time");
  await page.locator("[data-tab='worth']").click();
  await expect(page.locator("[data-effective-line]")).toContainText("above the National Living Wage");
});

test("save Now and With help, compare, copy summary, PDF; only the lead is sent", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const seen = watch(page);
  await open(page);
  await page.getByLabel("Bookings per month").fill("7.77");
  await page.getByLabel("Scenario name").fill("Now");
  await page.locator("[data-save-scenario]").click();
  await page.getByRole("textbox", { name: "Messages per booking" }).fill("5");
  await page.getByLabel("Scenario name").fill("With help");
  await page.locator("[data-save-scenario]").click();
  await expect(page.locator("[data-compare] tr[data-differs]").filter({ hasText: "Hours a month" })).toBeVisible();
  await page.getByRole("button", { name: "Copy summary" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("Default minutes are our starting assumptions, not statistics.");
  await page.locator("[data-pdf]").click();
  const dl = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download the PDF" }).click();
  expect(readFileSync(await (await dl).path(), "latin1").startsWith("%PDF")).toBe(true);
  expect(seen.filter((r) => r.url.includes("/api/"))).toHaveLength(0);
  for (const r of seen) expect(r.url + r.body).not.toContain("7.77");
});

test("Compare with long-letting passes the hours, and the long-let tool reads them", async ({ page }) => {
  await open(page);
  await page.locator("[data-example]").click();
  await page.locator("[data-tab='worth']").click();
  await page.locator("[data-to-longlet]").click();
  const svl = page.locator("[data-tool='short-let-vs-long-let-calculator'][data-ready]");
  await expect(svl).toBeVisible();
  await expect(svl.locator("[data-imported]")).toContainText("Imported from Hosting time calculator: hosting hours (17.33 hours a month).");
  await expect(svl.getByLabel("Hosting hours per month (optional)")).toHaveValue("17.33");
});

test("kit badge and next step", async ({ page }) => {
  await open(page, "?kit=growing");
  await expect(page.locator("[data-kit-badge]")).toHaveText("Growing host kit · step 2");
  await expect(page.locator("[data-next-step='kit']")).toContainText("Next in your kit: Booking performance calculator");
  await expect(page.locator("[data-kit-next]")).toHaveAttribute("href", "/free-tools/occupancy-adr-revpar-calculator?kit=growing");
});

test("the page HTML has the H1, assumptions table, How it works and FAQ", async ({ request }) => {
  const html = await (await request.get(PATH)).text();
  expect(html).toContain("How many hours does my listing");
  expect(html).toContain("Our starting assumptions");
  expect(html).toContain("ASSUMPTION");
  expect(html).toContain("How “hand it over” is worked out");
  expect(html).toContain("Which tasks can I hand over?");
  expect(html).toContain('"@type":"WebApplication"');
});

test.describe("phone (390px)", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("no sideways scroll, sticky hours bar, charts with text alternatives, 44px targets", async ({ page }) => {
    await open(page);
    await page.locator("[data-example]").click();
    await expect(page.locator("[data-mobile-bar]")).toContainText("17 h 20 m a month · 208 h a year");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    await page.locator("[data-tab='where']").click();
    await expect(page.locator("[data-category-table]")).toBeAttached();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const small = await page.locator("[data-tool] button:visible").evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().height < 44).map((e) => e.textContent?.trim()));
    expect(small).toEqual([]);
  });
});

test("live: 1st in Save time; linked from Home, Services, Pricing, Guest communication, Cleaning coordination, Who we help, the long-let tool and the sitemap", async ({ page, request }) => {
  await page.goto("/free-tools?job=save-time");
  const hub = page.locator("#hosting-time-calculator");
  await expect(hub).toHaveAttribute("href", PATH);
  await expect(hub).not.toContainText("Coming soon");
  await expect.poll(async () => (await page.locator("#all [id] p.font-extrabold").allTextContents())[0]).toBe("Hosting time calculator");
  for (const url of ["/services", "/pricing", "/services/guest-communication", "/services/cleaning-coordination"]) {
    await page.goto(url);
    await expect(page.locator("[data-hosting-link]").first()).toHaveAttribute("href", PATH);
  }
  await page.goto("/");
  await expect(page.locator("[data-hosting-link]").first()).toHaveAttribute("href", PATH);
  await page.goto("/who-we-help");
  for (const tab of ["tab-side", "tab-pm"]) {
    await page.locator(`#${tab}`).click();
    await expect(page.locator(`#persona-panel a[href="${PATH}"]`)).toBeVisible();
  }
  await page.goto("/free-tools/short-let-vs-long-let-calculator");
  await page.locator("[data-tool='short-let-vs-long-let-calculator'][data-ready]").waitFor();
  await page.locator("[data-example]").click();
  await page.locator("[data-tab='time']").click();
  await expect(page.locator("[data-hours-prompt] a")).toHaveAttribute("href", PATH);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(`${PATH}</loc>`);
  expect(await (await request.get(PATH)).text()).not.toMatch(/<meta name="robots" content="noindex/);
});
