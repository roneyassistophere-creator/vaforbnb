import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const PATH = "/free-tools/welcome-guide-builder";
const tool = (page: Page) => page.locator("[data-tool='welcome-guide-builder'][data-ready]");

test.use({ locale: "en-GB", timezoneId: "Europe/London" });

async function open(page: Page, query = "", seed?: () => void) {
  await page.goto(PATH);
  await expect(tool(page)).toBeVisible();
  await page.evaluate(() => Object.keys(localStorage).filter((k) => k.includes("welcome-guide") || k.includes("handoff")).forEach((k) => localStorage.removeItem(k)));
  if (seed) await page.evaluate(seed);
  await page.goto(PATH + query);
  await expect(tool(page)).toBeVisible();
}
const section = (page: Page, id: string) => tool(page).locator(`[data-open-section='${id}']:visible`).click();

/** Cover, Wi-Fi, Check-in, Safety and Contact. */
async function fillCore(page: Page) {
  await section(page, "cover");
  await page.locator("#wg-propertyName").fill("Canal View Flat");
  await page.locator("#wg-hostName").fill("Kazi");
  await page.locator("#wg-nation").selectOption("england");
  await section(page, "wifi");
  await page.locator("#wg-wifiName").fill("CanalView");
  await page.getByLabel("Wi-Fi password").fill("Sunny2026");
  await section(page, "arrival");
  await page.locator("#wg-accessMethod").selectOption("key safe");
  await section(page, "safety");
  await page.locator("#wg-address").fill("Flat 2, 10 Lock Lane, Manchester");
  await page.locator("#wg-postcode").fill("M4 6DE");
  await page.locator("#wg-fireEscapeConfirmed").check();
  await section(page, "contact");
  await page.getByLabel("Booking messages (Airbnb, Booking.com)").check();
  await page.locator("#wg-hours").fill("8am to 8pm");
}

test("complete the core sections: the preview paginates live, strength and questions update", async ({ page }) => {
  await open(page);
  await expect(page.locator("[data-strength]")).toHaveText(/^\d+%$/);
  const before = Number((await page.locator("[data-strength]").innerText()).replace("%", ""));
  await expect(page.locator("[data-questions-count]")).toHaveText("1 of 12");
  await expect(page.locator("[data-download='print']")).toBeDisabled();
  await expect(page.locator("[data-missing-item='postcode']")).toBeVisible();
  await fillCore(page);
  await expect(page.locator("[data-questions-count]")).toHaveText("5 of 12");
  expect(Number((await page.locator("[data-strength]").innerText()).replace("%", ""))).toBeGreaterThan(before);
  await expect(page.locator("[data-missing]")).toHaveCount(0);
  await expect(page.locator("[data-download='print']")).toBeEnabled();
  // Opening a section jumps the preview to its page: the cover is page 1.
  await section(page, "cover");
  await expect(page.locator("[data-page-count]")).toHaveText(/^Page 1 of (\d+)$/);
  const pages = Number((await page.locator("[data-page-count]").innerText()).split(" of ")[1]);
  expect(pages).toBeGreaterThan(5);
  await page.locator("[data-next-page]").click();
  await expect(page.locator("[data-page-count]")).toHaveText(`Page 2 of ${pages}`);
  await page.locator("[data-text-toggle]").check();
  await expect(page.locator("[data-text-mode]")).toContainText("Canal View Flat");
  await expect(page.locator("[data-text-mode]")).toContainText("Safety and emergencies");
  await expect(page.locator("[data-text-mode]")).toContainText("0800 111 999");
  // A Fix link opens the right field.
  await page.locator("[data-questions] summary").click();
  await page.locator("[data-fix-question='park']").click();
  await expect(page.locator("#wg-parking")).toBeFocused();
});

test("import from House rules through the shared format, with Undo", async ({ page }) => {
  await open(page, "", () => {
    localStorage.setItem(
      "vaforbnb:handoff:house-rules",
      JSON.stringify({
        format: "vaforbnb-handoff",
        version: 1,
        kind: "house-rules",
        source: "house-rules-generator",
        createdAt: "2026-11-27T10:00:00Z",
        data: {
          title: "House rules",
          sections: [
            { key: "arrival", heading: "Arrival and departure", lines: ["Check-in is from 3pm.", "Please check out by 11am."] },
            { key: "pets", heading: "Pets", lines: ["Pets are welcome (up to 1)."] },
          ],
          profile: { propertyName: "Canal View Flat", quietFrom: "22:00", quietTo: "08:00" },
          checkoutTasks: ["Load the dishwasher", "Take out the rubbish", "Strip the beds", "Close the windows", "Turn off the lights"],
        },
      }),
    );
  });
  await expect(page.locator("[data-import-banner]")).toContainText("We found details from your House rules");
  await page.locator("[data-import-all]").click();
  await expect(page.locator("[data-imported]")).toContainText("Imported from the House rules generator");
  await section(page, "rules");
  await expect(page.locator("[data-rules-imported]")).toContainText("House rules imported (3 rules)");
  await page.locator("[data-text-toggle]").check();
  await expect(page.locator("[data-text-mode]")).toContainText("Assistance dogs are always welcome.");
  await expect(page.locator("[data-text-mode]")).toContainText("No parties or events.");
  await section(page, "checkout");
  await expect(page.locator("[data-word-warning='tooManyTasks']")).toBeVisible();
  await page.getByRole("button", { name: "Undo import" }).click();
  await section(page, "rules");
  await expect(page.locator("[data-rules-imported]")).toHaveCount(0);
});

test("a key safe code blocks export, the fix replaces it, then every output downloads as a PDF", async ({ page }) => {
  await open(page);
  await fillCore(page);
  await section(page, "arrival");
  await page.getByRole("textbox", { name: "Arrival step 2" }).fill("Key safe code 4821 by the door");
  await expect(page.locator("[data-code-warning]")).toBeVisible();
  await expect(page.locator("[data-codes-blocking]")).toContainText("Don't print door, key safe or alarm codes");
  for (const k of ["print", "phone", "quick", "wifi"]) await expect(page.locator(`[data-download='${k}']`)).toBeDisabled();
  await page.locator("[data-fix-code]").click();
  await expect(page.getByRole("textbox", { name: "Arrival step 2" })).toHaveValue("Key safe code See your arrival message by the door");
  await expect(page.locator("[data-codes-blocking]")).toHaveCount(0);
  for (const k of ["print", "phone", "quick", "wifi"]) {
    const dl = page.waitForEvent("download");
    await page.locator(`[data-download='${k}']`).click();
    const file = await dl;
    expect(file.suggestedFilename()).toMatch(/^canal-view-flat-.*\.pdf$/);
    const bytes = readFileSync(await file.path(), "latin1");
    expect(bytes.startsWith("%PDF")).toBe(true);
    expect(bytes).toContain("%%EOF");
  }
});

test("reorder and toggle sections: the preview follows", async ({ page }) => {
  await open(page);
  await fillCore(page);
  await page.locator("[data-text-toggle]").check();
  await expect(page.locator("[data-text-mode]")).toContainText("Local guide");
  await page.locator("[data-toggle='local']").uncheck();
  await expect(page.locator("[data-text-mode]")).not.toContainText("Local guide");
  // Safety can't be switched off.
  await expect(page.locator("[data-toggle='safety']")).toHaveCount(0);
  const contents = async () => (await page.locator("[data-text-mode] section").nth(1).innerText()).split("\n");
  const before = await contents();
  expect(before.indexOf("Contact us")).toBeGreaterThan(before.indexOf("Safety and emergencies"));
  await page.locator("[data-move-down='safety']").click();
  await expect.poll(async () => {
    const after = await contents();
    return after.indexOf("Contact us") < after.indexOf("Safety and emergencies");
  }).toBe(true);
});

test("project file round trip and Duplicate guide", async ({ page }) => {
  await open(page);
  await fillCore(page);
  await page.locator("[data-style='bold']").check();
  const dl = page.waitForEvent("download");
  await page.locator("[data-project-save]").click();
  const path = await (await dl).path();
  const json = JSON.parse(readFileSync(path, "utf8"));
  expect(json.format).toBe("vaforbnb-welcome-guide");
  await page.locator("[data-duplicate]").click();
  await expect(page.getByRole("status").filter({ hasText: "(copy)" })).toBeVisible();
  await section(page, "cover");
  await page.locator("#wg-propertyName").fill("Second Flat");
  await tool(page).locator("select").first().selectOption({ label: "My property" });
  await expect(page.locator("#wg-propertyName")).toHaveValue("Canal View Flat");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(tool(page)).toBeVisible();
  await page.locator("[data-project-open]").setInputFiles(path);
  await expect(page.getByRole("status").filter({ hasText: "Opened 1 guide" })).toBeVisible();
  await section(page, "cover");
  await expect(page.locator("#wg-propertyName")).toHaveValue("Canal View Flat");
  await expect(page.locator("[data-style='bold']")).toBeChecked();
});

test("no network request contains guide content or photos", async ({ page }) => {
  const seen: string[] = [];
  page.on("request", (r) => {
    if (!r.url().includes("/_next/")) seen.push(decodeURIComponent(r.url()) + (r.postData() ?? ""));
  });
  await open(page);
  await fillCore(page);
  await section(page, "cover");
  await page.locator("#wg-photo").setInputFiles({ name: "cover.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64") });
  await expect(page.getByAltText("Your cover photo")).toBeVisible();
  expect(seen.filter((u) => u.includes("/api/"))).toHaveLength(0);
  for (const u of seen) for (const x of ["Canal View", "Lock Lane", "Sunny2026", "M4 6DE", "data:image"]) expect(u).not.toContain(x);
});

test("the page HTML has the H1, How it works, Limits, the disclaimer and FAQ", async ({ request }) => {
  const html = await (await request.get(PATH)).text();
  expect(html).toContain("What goes in my");
  expect(html).toContain("Why the emergency page matters");
  expect(html).toContain("Never print door, key safe or alarm codes");
  expect(html).toContain("Should I print the door code?");
  expect(html).toContain("Rules last checked");
  expect(html).toContain('"@type":"WebApplication"');
});

test("in the New host kit: badge, house rules imported, next is Certificate reminders", async ({ page }) => {
  await open(page, "?kit=new-host", () => {
    localStorage.setItem("vaforbnb:handoff:house-rules", JSON.stringify({ format: "vaforbnb-handoff", version: 1, kind: "house-rules", source: "house-rules-generator", createdAt: "2026-11-27T10:00:00Z", data: { title: "House rules", sections: [{ key: "noise", heading: "Noise and parties", lines: ["No parties or events."] }] } }));
  });
  await expect(page.locator("[data-kit-badge]")).toHaveText("New host kit · step 4");
  await expect(page.locator("[data-imported]")).toContainText("House rules imported");
  await expect(page.locator("[data-kit-next-title]")).toContainText("Next in your kit: Certificate reminders");
});

test.describe("phone (390px)", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("sections list → form → preview, sticky bar, no sideways scroll, 44px targets", async ({ page }) => {
    await open(page);
    await expect(page.locator("[data-box='sections']")).toBeVisible();
    await expect(page.locator("[data-box='form']")).toBeHidden();
    await section(page, "wifi");
    await expect(page.locator("[data-box='form']")).toBeVisible();
    await expect(page.locator("[data-box='sections']")).toBeHidden();
    await page.locator("#wg-wifiName").fill("CanalView");
    await page.locator("[data-box='form']").getByRole("button", { name: "Preview" }).click();
    await expect(page.locator("[data-box='preview']")).toBeVisible();
    await expect(page.locator("[data-page]")).toBeVisible();
    await expect(page.locator("[data-sticky-bar]")).toContainText(/Guide strength \d+%/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const small = await page.locator("[data-tool] button:visible").evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().height < 44).map((e) => e.textContent?.trim()));
    expect(small).toEqual([]);
  });
});

test("live: 3rd in Save time; linked from Guest communication, the compliance checker, Guest messages, related tools and the sitemap", async ({ page, request }) => {
  await page.goto("/free-tools?job=save-time");
  const hub = page.locator("#welcome-guide-builder");
  await expect(hub).toHaveAttribute("href", PATH);
  await expect(hub).not.toContainText("Coming soon");
  await expect.poll(async () => (await page.locator("#all [id] [data-tool-name]").allTextContents()).slice(0, 3)).toEqual(["Hosting time calculator", "Guest message generator", "Welcome guide builder"]);
  await page.goto("/services/guest-communication");
  await expect(page.locator("[data-guide-link]")).toHaveAttribute("href", PATH);
  await page.goto("/free-tools/uk-short-let-compliance-checker");
  await page.getByRole("button", { name: "Try an example" }).click();
  await expect(page.locator("[data-extra-link='fire-risk-assessment']")).toHaveAttribute("href", PATH);
  await page.goto("/free-tools/guest-message-generator");
  const gm = page.locator("[data-tool='guest-message-generator'][data-ready]");
  await gm.waitFor();
  await gm.locator("[data-situation='check-in-day']").click();
  await expect(gm.locator("[data-guide-link]")).toHaveAttribute("href", PATH);
  for (const url of ["/free-tools/house-rules-generator", "/free-tools/guest-register-template", "/free-tools/guest-message-generator"]) {
    await page.goto(url);
    await expect(page.locator("[data-related='welcome-guide-builder']:visible").first()).toHaveAttribute("href", PATH);
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(`${PATH}</loc>`);
  expect(await (await request.get(PATH)).text()).not.toMatch(/<meta name="robots" content="noindex/);
});
