import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const PATH = "/free-tools/guest-message-generator";
const KEYS = ["vaforbnb:tool:guest-message-generator:v1", "vaforbnb:tool:guest-message-generator:saved:v1", "vaforbnb:tool:guest-message-generator:properties:v1", "vaforbnb:handoff:welcome-guide", "vaforbnb:handoff:house-rules"];

test.use({ locale: "en-GB", timezoneId: "Europe/London" });

function watch(page: Page) {
  const seen: { url: string; body: string }[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/_next/")) return;
    seen.push({ url: decodeURIComponent(r.url()), body: r.postData() ?? "" });
  });
  return seen;
}

async function open(page: Page) {
  await page.goto(PATH);
  await expect(page.locator("[data-tool][data-ready]")).toBeVisible();
  await page.evaluate((keys) => keys.forEach((k) => localStorage.removeItem(k)), KEYS);
  await page.goto(PATH);
  await expect(page.locator("[data-tool][data-ready]")).toBeVisible();
}
const preview = (page: Page) => page.locator("[data-preview]");

test("example: check-in day, filled from the sample property, all checks pass", async ({ page }) => {
  await open(page);
  await page.locator("[data-example]").click();
  await expect(page.locator("[data-example-banner]")).toContainText("Example data");
  await expect(preview(page)).toHaveText(
    "Hi Sam, welcome day! You can check in from 3pm. Parking: Free on-street parking on Lock Lane. Access: keypad, code 4821. Wi-Fi: CanalView, password sunny-river-42. The welcome guide in the property has everything else you need. Message us here if anything isn't right and we'll sort it. Enjoy your stay! Kazi",
  );
  await expect(page.locator("[data-check]")).toHaveCount(0);
  await expect(page.locator("[data-pass]").first()).toContainText("No contact details");
  await expect(page.locator("[data-field='accessCode'] input[data-secret]")).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Show access code" }).click();
  await expect(page.locator("[data-field='accessCode'] input[data-secret]")).toHaveAttribute("type", "text");
});

test("late check-out, Yes for a fee: fill the fee, the preview updates, copy works", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page);
  await page.locator("[data-example]").click();
  await page.getByLabel("Search situations").fill("late check-out");
  await page.locator("[data-situation='late-check-out']").click();
  await page.getByRole("radio", { name: "Yes, for a fee" }).check();
  await page.locator("#gm-lateCheckOutTime").fill("13:00");
  await page.locator("#gm-lateFee").fill("£25");
  await expect(preview(page)).toHaveText("Hi Sam, thanks for asking. A late check-out at 1pm is possible for £25. Let us know if you'd like it and we'll arrange it. Kazi");
  await page.locator("[data-copy='main']").click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("possible for £25");
});

test("empty details show as [Label], and copy asks first", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page);
  await page.locator("[data-situation='booking-confirmation']").click();
  await expect(preview(page).locator("mark[data-issue='empty']").first()).toHaveText("[Guest name]");
  await expect(page.locator("[data-check='empty']")).toContainText("details still empty");
  await page.locator("[data-copy='main']").click();
  await expect(page.locator("[data-confirm-empty]")).toContainText("details are still empty. Copy anyway?");
  await page.getByRole("button", { name: "Copy anyway" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("Hi [Guest name]");
});

test("WhatsApp/SMS shows the counter and parts; email shows a subject", async ({ page }) => {
  await open(page);
  await page.locator("[data-example]").click();
  await page.getByRole("radio", { name: "Direct (WhatsApp/SMS)" }).check();
  await expect(page.locator("[data-sms]")).toContainText(/\d+ characters · \d SMS parts? \(GSM/);
  await page.getByRole("radio", { name: "Direct (email)" }).check();
  await expect(page.locator("[data-subject]")).toHaveText("Subject: Your check-in details");
  await expect(preview(page)).toContainText("Best wishes,\nKazi");
});

test("a phone number on Airbnb is highlighted, blocks copy, and Remove fixes it", async ({ page }) => {
  await open(page);
  await page.locator("[data-example]").click();
  await page.locator("[data-edit]").click();
  const box = page.locator("[data-preview-edit]");
  await box.fill((await box.inputValue()).replace("Enjoy your stay!", "Any problems call me on 07700 900123. Enjoy your stay!"));
  await page.locator("[data-edit]").click();
  await expect(preview(page).locator("mark[data-issue='phone']")).toHaveText("07700 900123");
  await expect(page.locator("[data-check='phone']")).toContainText("Phone number found");
  await expect(page.locator("[data-copy='main']")).toBeDisabled();
  await expect(page.locator("[data-copy-anyway]")).toHaveCount(0);
  await page.locator("[data-fix='phone']").click();
  await page.locator("[data-fix='offPlatform']").click();
  await expect(page.locator("[data-check]")).toHaveCount(0);
  await expect(page.locator("[data-copy='main']")).toBeEnabled();
  await expect(preview(page)).not.toContainText("07700");
});

test("public review reply: first name only, and arguing is flagged", async ({ page }) => {
  await open(page);
  await page.locator("[data-situation='review-reply-negative']").click();
  await expect(page.locator("[data-public-reply]")).toBeVisible();
  await page.locator("#gm-guestName").fill("Sam Jones");
  await expect(preview(page)).toContainText("Thank you for your feedback, Sam.");
  await page.locator("[data-edit]").click();
  await page.locator("[data-preview-edit]").fill("Sam Jones is lying about the shower.");
  await expect(page.locator("[data-check='argumentative']")).toBeVisible();
  await expect(page.locator("[data-check='personal']")).toBeVisible();
});

test("message plan with dates: steps dated, copy all, CSV download", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page);
  await page.locator("[data-example]").click();
  await page.locator("[data-plan-checkin]").fill("2027-03-14");
  await page.locator("[data-plan-checkout]").fill("2027-03-17");
  await expect(page.locator("[data-plan-step='pre-arrival'] [data-plan-at]")).toHaveText("Fri 12 Mar, 10am");
  await expect(page.locator("[data-plan-step='mid-stay'] [data-plan-at]")).toHaveText("Mon 15 Mar, 6pm");
  await expect(page.locator("[data-plan-step='review-request'] [data-plan-at]")).toHaveText("Thu 18 Mar, 11am");
  await page.locator("[data-plan-copy-all]").click();
  const all = await page.evaluate(() => navigator.clipboard.readText());
  expect(all).toMatch(/^1\. Booking confirmation \(Straight after booking\)\nHi /);
  expect(all).toContain("3. Check-in day instructions (Sun 14 Mar, 10am)");
  const dl = page.waitForEvent("download");
  await page.locator("[data-plan-csv]").click();
  const csv = readFileSync(await (await dl).path(), "utf8");
  expect(csv).toContain("step,send timing,subject,message");
  expect(csv).toContain("Tue 16 Mar, 6pm");
  await page.locator("[data-plan-checkout]").fill("2027-03-16");
  await expect(page.locator("[data-plan-step='mid-stay']")).toHaveCount(0);
});

test("save as my version, then reuse it with today's details", async ({ page }) => {
  await open(page);
  await page.locator("[data-example]").click();
  await page.locator("[data-situation='check-out-reminder']").click();
  await page.locator("[data-edit]").click();
  const box = page.locator("[data-preview-edit]");
  await box.fill((await box.inputValue()).replace("Safe travels!", "Safe travels, and thanks!"));
  await page.locator("[data-save-version]").click();
  await page.locator("[data-save-name]").fill("My check-out");
  await page.locator("[data-save-confirm]").click();
  await page.locator("[data-tab='saved']").click();
  await expect(page.locator("[data-saved-item='My check-out']")).toContainText("Hi {guestName},");
  await page.locator("#gm-guestName").fill("Alex");
  await page.locator("[data-saved-item='My check-out'] [data-use-saved]").click();
  await expect(preview(page)).toContainText("Hi Alex, we hope you've had a great stay!");
  await expect(preview(page)).toContainText("Safe travels, and thanks! Kazi");
});

test("My property imports from the Welcome guide builder without overwriting", async ({ page }) => {
  await open(page);
  await page.evaluate(() =>
    localStorage.setItem("vaforbnb:handoff:welcome-guide", JSON.stringify({ format: "vaforbnb-handoff", version: 1, kind: "welcome-guide", source: "welcome-guide-builder", createdAt: "2026-11-27T10:00:00Z", data: { profile: { checkInTime: "16:00", wifiName: "Canal5G", parking: "Space 4" } } })),
  );
  await page.reload();
  await expect(page.locator("[data-tool][data-ready]")).toBeVisible();
  await page.locator("[data-my-property] summary").click();
  await page.locator("#mp-checkInTime").fill("15:00");
  await page.locator("[data-import='welcome-guide']").click();
  await expect(page.locator("[data-imported]")).toContainText("Imported from the Welcome guide builder: wi-fi name, parking.");
  await expect(page.locator("#mp-checkInTime")).toHaveValue("15:00");
  await expect(page.locator("#mp-wifiName")).toHaveValue("Canal5G");
});

test("no network request contains message text, details or codes", async ({ page }) => {
  const seen = watch(page);
  await open(page);
  await page.locator("[data-example]").click();
  await page.locator("#gm-guestName").fill("Zebedee");
  await page.locator("[data-tab='plan']").click();
  await page.locator("[data-plan-checkin]").fill("2027-03-14");
  expect(seen.filter((r) => r.url.includes("/api/"))).toHaveLength(0);
  for (const r of seen) for (const secret of ["4821", "sunny-river-42", "Zebedee", "Canal View"]) expect(r.url + r.body).not.toContain(secret);
});

test("the page HTML has the H1, situation list, How it works, Limits and FAQ", async ({ request }) => {
  const html = await (await request.get(PATH)).text();
  expect(html).toContain("What do I say to");
  expect(html).toContain("Review reply: negative");
  expect(html).toContain("What the checker looks for");
  expect(html).toContain("Don&#x27;t share door codes in public places");
  expect(html).toContain("When should I send door codes?");
  expect(html).toContain("Template library version");
  expect(html).toContain('"@type":"WebApplication"');
});

test.describe("phone (390px)", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("three steps, sticky copy, no sideways scroll, 44px targets", async ({ page }) => {
    await open(page);
    await expect(page.locator("[data-step-nav]")).toBeVisible();
    await expect(page.locator("[data-picker]")).toBeVisible();
    await expect(page.locator("[data-fields]")).toBeHidden();
    await page.locator("[data-situation='mid-stay']").click();
    await expect(page.locator("[data-fields]")).toBeVisible();
    await expect(page.locator("[data-picker]")).toBeHidden();
    await page.locator("[data-next]").click();
    await expect(page.locator("[data-message]")).toBeVisible();
    await expect(page.locator("[data-sticky-copy] button")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const small = await page.locator("[data-tool] button:visible").evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().height < 44).map((e) => e.textContent?.trim()));
    expect(small).toEqual([]);
  });
});

test("live: 2nd in Save time; linked from Guest communication, Review management, Hosting time, related tools, Home and the sitemap", async ({ page, request }) => {
  await page.goto("/free-tools?job=save-time");
  const hub = page.locator("#guest-message-generator");
  await expect(hub).toHaveAttribute("href", PATH);
  await expect(hub).not.toContainText("Coming soon");
  await expect.poll(async () => (await page.locator("#all [id] [data-tool-name]").allTextContents()).slice(0, 2)).toEqual(["Hosting time calculator", "Guest message generator"]);
  await page.goto("/services/guest-communication");
  await expect(page.locator("[data-messages-link='hero']")).toHaveAttribute("href", PATH);
  await expect(page.locator("[data-messages-link='templates']")).toHaveAttribute("href", PATH);
  await page.goto("/services/review-management");
  await expect(page.locator("[data-messages-link='reviews']")).toHaveAttribute("href", PATH);
  for (const url of ["/free-tools/house-rules-generator", "/free-tools/guest-register-template", "/free-tools/airbnb-hosting-time-calculator"]) {
    await page.goto(url);
    await expect(page.locator(`[data-related='guest-message-generator']:visible`).first()).toHaveAttribute("href", PATH);
  }
  await page.goto("/free-tools/airbnb-hosting-time-calculator");
  const ht = page.locator("[data-tool='airbnb-hosting-time-calculator'][data-ready]");
  await ht.waitFor();
  await ht.locator("[data-example]").click();
  await expect(ht.locator(`a[href="${PATH}"]`).first()).toBeAttached();
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(`${PATH}</loc>`);
  expect(await (await request.get(PATH)).text()).not.toMatch(/<meta name="robots" content="noindex/);
  expect(await (await request.get("/")).text()).toContain(`href="${PATH}"`);
});
