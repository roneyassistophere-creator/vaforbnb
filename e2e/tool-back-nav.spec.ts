import { expect, test } from "@playwright/test";

/** Every tool page has a clear way back to the Free tools hub. */

test("from the hub, back returns to the same filter and scroll position", async ({ page }) => {
  await page.goto("/free-tools");
  await page.getByRole("button", { name: /Know my numbers/ }).click();
  const card = page.locator("#short-let-profit-calculator");
  await card.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  await card.click();
  await page.waitForURL(/\/free-tools\/short-let-profit-calculator$/);
  await page.locator("[data-back-link='top']").click();
  await page.waitForURL(/\/free-tools\?job=know-my-numbers$/);
  await expect(page.getByRole("button", { name: /Know my numbers/ })).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before - 200);
});

test("opened directly, the links go to the hub at the tool's card and its group", async ({ page }) => {
  await page.goto("/free-tools/uk-visitor-levy-calculator");
  await expect(page.locator("[data-back-link='top']")).toHaveText("All free tools");
  await expect(page.locator("[data-back-link='top']")).toHaveAttribute("href", "/free-tools#visitor-levy-calculator");
  await expect(page.locator("[data-back-job]")).toHaveAttribute("href", "/free-tools?job=stay-legal#all");
  await expect(page.locator("[data-back-link='end']")).toHaveAttribute("href", "/free-tools#visitor-levy-calculator");
  // The floating button shows when scrolling back up a long page.
  const float = page.locator("[data-back-link='float']");
  await expect(float).toHaveAttribute("aria-hidden", "true");
  await page.evaluate(() => window.scrollTo(0, 2000));
  await page.waitForTimeout(200);
  await page.evaluate(() => window.scrollTo(0, 1800));
  await expect(float).toHaveAttribute("aria-hidden", "false");
  await float.click();
  await page.waitForURL(/\/free-tools#visitor-levy-calculator$/);
  await expect(page.locator("#visitor-levy-calculator")).toBeInViewport();
});

test("event calendar city pages link back to the calendar card; the hub has no back bar", async ({ page }) => {
  await page.goto("/free-tools/uk-event-calendar/edinburgh");
  await expect(page.locator("[data-back-link='top']")).toHaveAttribute("href", "/free-tools#uk-event-calendar");
  await page.goto("/free-tools");
  await expect(page.locator("[data-tool-back]")).toHaveCount(0);
});

test("hub filter: All tools is first and selected; a job shows only its tools right under the filter; All tools shows everything again", async ({ page }) => {
  await page.goto("/free-tools");
  const all = page.getByRole("button", { name: /All tools/ });
  await expect(all).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-job-filter] button").first()).toHaveAttribute("data-job", "all");
  const total = await page.locator("#all [data-tool-name]").count();
  await page.getByRole("button", { name: /Save time/ }).click();
  await expect(all).toHaveAttribute("aria-pressed", "false");
  await expect(page).toHaveURL(/\?job=save-time$/);
  await expect(page.locator("#all h2")).toHaveText("Save time tools");
  // It scrolls down to the results.
  await expect(page.locator("#all h2")).toBeInViewport();
  // Kits are hidden while a job is chosen, so the results start straight after the hero.
  await expect(page.getByRole("link", { name: "Start the kit" })).toHaveCount(0);
  // The chosen job's tools come first, then every other tool under "Explore other tools".
  const chosen = await page.locator("#all [data-group='chosen'] [data-tool-name]").count();
  const others = await page.locator("#all [data-group='other'] [data-tool-name]").count();
  expect(chosen).toBeGreaterThan(0);
  expect(chosen + others).toBe(total);
  await expect(page.locator("[data-other-tools]")).toContainText("Explore other tools");
  await expect(page.locator("#all [data-tool-name]").first()).toHaveText("Hosting time calculator");
  // Clicking the selected job again keeps it selected.
  await page.getByRole("button", { name: /Save time/ }).click();
  await expect(page.getByRole("button", { name: /Save time/ })).toHaveAttribute("aria-pressed", "true");
  await all.click();
  await expect(page).toHaveURL(/\/free-tools$/);
  await expect(page.locator("#all [data-tool-name]")).toHaveCount(total);
  await expect(page.getByRole("link", { name: "Start the kit" })).toHaveCount(3);
  // "Show all tools" also resets a search.
  await page.getByRole("searchbox").fill("levy");
  await expect(page.locator("#all h2")).toContainText("Tools matching");
  await page.locator("[data-show-all]").click();
  await expect(page.locator("#all [data-tool-name]")).toHaveCount(total);
});
