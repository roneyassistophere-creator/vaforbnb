import { expect, test } from "@playwright/test";

/** /contact: every way to reach us works, the form opens an email, the footer links here, structured data. */

test("contact details, links, form, office, socials, structured data", async ({ page, request }) => {
  await page.goto("/contact");
  await expect(page.locator("h1")).toHaveText("Get in touch");
  await expect(page.locator("[data-contact='email']")).toHaveAttribute("href", "mailto:kazi.vaforbnb@gmail.com");
  await expect(page.locator("[data-contact='phone']")).toHaveAttribute("href", "tel:+447868782100");
  await expect(page.locator("[data-contact='phone'] [data-contact-value]")).toHaveText("+44 7868 782100");
  await expect(page.locator("[data-contact='whatsapp']")).toHaveAttribute("href", "https://wa.me/8801612944000");
  await expect(page.locator("[data-office]")).toContainText("Savar 1340");
  await expect(page.locator("[data-social]")).toHaveCount(3);
  await expect(page.locator("[data-book-link]")).toHaveAttribute("href", /^mailto:kazi\.vaforbnb@gmail\.com\?subject=Book/);
  // The form builds an email; nothing is sent to the site.
  const posts: string[] = [];
  page.on("request", (r) => r.method() === "POST" && posts.push(r.url()));
  const form = page.locator("[data-contact-form] form");
  await form.getByLabel("Your name").fill("Test Host");
  await form.getByLabel("Your email").fill("host@example.com");
  await form.getByLabel("How can we help?").fill("Guest messages for two flats");
  await page.evaluate(() => {
    Object.defineProperty(window, "location", { value: { href: "" }, writable: true });
  }).catch(() => undefined);
  await form.getByRole("button", { name: "Write the email" }).click();
  await expect(form.getByRole("status")).toContainText("Your email app should open");
  expect(posts).toEqual([]);
  const html = await page.content();
  expect(html).toContain('"@type":"ContactPage"');
  expect(html).toContain('"telephone":"+447868782100"');
  expect(html.match(/"@type":"Question"/g)).toHaveLength(3);
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/contact</loc>");
  await page.goto("/");
  await expect(page.locator("footer").getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/contact");
  await expect(page.locator("[data-footer-contact]")).toContainText("+44 7868 782100");
});

test.describe("phone (360px)", () => {
  test.use({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true });
  test("no sideways scroll", async ({ page }) => {
    await page.goto("/contact");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});
