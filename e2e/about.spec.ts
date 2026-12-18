import { expect, test } from "@playwright/test";

/** /about: the founder's story, in the main menu and the footer, structured data, sitemap, phone layout. */

test("the page: story, founder card, links to services, FAQ, structured data", async ({ page, request }) => {
  await page.goto("/about");
  await expect(page.locator("h1")).toHaveText("From SEO to short lets: the story behind VA for BnB");
  await expect(page.locator("[data-founder-card]")).toContainText("Kazi Rajib");
  await expect(page.locator("[data-fact='Team based in']")).toContainText("Dhaka");
  await expect(page.locator("[data-story-step]")).toHaveCount(6);
  await expect(page.locator("[data-help] [data-service-link='guest']")).toHaveAttribute("href", "/services/guest-communication");
  for (const href of await page.locator("main a[href^='/']").evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute("href")!.split("#")[0]))])) expect((await request.get(href)).status(), href).toBe(200);
  const html = await page.content();
  expect(html).toContain('"@type":"AboutPage"');
  expect(html).toContain('"@type":"Person"');
  expect(html.match(/"@type":"Question"/g)).toHaveLength(4);
  expect(html).not.toMatch(/24\/7|guarantee/i);
  expect(await page.title()).toBe("About VA for BnB: The Airbnb VA Team for UK Hosts | VA for BnB");
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/about</loc>");
});

test("in the main menu (marked current) and the footer's Company column", async ({ page }) => {
  await page.goto("/pricing");
  const nav = page.getByRole("navigation", { name: "Main" });
  await nav.getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(nav.getByRole("link", { name: "About" })).toHaveAttribute("aria-current", "page");
  await expect(page.locator("footer").getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
});

test.describe("phone (360px)", () => {
  test.use({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true });
  test("no sideways scroll; About is in the mobile menu", async ({ page }) => {
    await page.goto("/about");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.locator("#mobile-nav").getByRole("link", { name: "About" })).toBeVisible();
  });
});
