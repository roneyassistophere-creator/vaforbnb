import { execSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";
import { findCard } from "../src/lib/resources/rulesLink";
import { summaryLine } from "../src/lib/resources/guide";
import { readZipEntry, zipNames } from "../src/lib/resources/zip";

/**
 * Pack 1, the New host starter pack: hero, Personalise (Rules Hub lines),
 * the 4-week launch plan with device-only progress, What's inside, Download
 * all (cached zip matching the table, README), the 2-page plan PDF, admin
 * build panel, structured data and the phone layout.
 * Run `npm run resources:apply-pack -- new-host-pack` first.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const ADMIN = "e2e-resources-admin@example.com";
const SLUG = "new-host-pack";
let id = "";
let status = "";

test.describe.configure({ mode: "serial" });
test.use({ locale: "en-GB", timezoneId: "Europe/London" });

test.beforeAll(async () => {
  execSync(`npm run -s admin:create -- ${ADMIN} "E2E Resources" admin`, { env: { ...process.env, ADMIN_PASSWORD: PASSWORD }, stdio: "pipe" });
  const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
  const [r] = await sql<{ id: string; status: string }[]>`select id, status from resource_packs where slug = ${SLUG}`;
  await sql.end();
  id = r.id;
  status = r.status;
});

async function login(page: Page) {
  await page.context().clearCookies();
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(ADMIN);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
}
async function open(page: Page) {
  await login(page);
  await page.goto(`/free-resources/preview/pack/${id}`);
  await page.waitForLoadState("networkidle");
}

test("while it's a draft: the page 404s and the hub shows it as a Coming soon pack", async ({ page, request }) => {
  test.skip(status === "published", "Already published");
  expect((await request.get(`/free-resources/packs/${SLUG}`)).status()).toBe(404);
  await page.goto("/free-resources");
  await expect(page.locator(`[data-pack-card='/free-resources/packs/${SLUG}'][data-coming-soon]`)).toBeVisible();
});

test("hero: title, who it's for, counts, Download all with size, version and date, Print the plan", async ({ page }) => {
  await open(page);
  await expect(page.locator("h1")).toHaveText("New Airbnb host checklist and starter pack for the UK");
  await expect(page.locator("[data-who-for]")).toContainText("New hosts, people thinking about short-letting, and anyone setting up a first holiday let in the UK");
  await expect(page.locator("[data-pack-counts]")).toHaveText("9 resources · 5 free tools · 4 weeks");
  await expect(page.locator("[data-download-all]")).toHaveText(/^Download all \(ZIP, [\d.]+ MB\)$/);
  await expect(page.locator("[data-pack-meta]")).toHaveText(/^v1\.\d+ · Updated \d{1,2} \w{3} \d{4} · \d+ files, one folder$/);
  await expect(page.locator("[data-print-plan]")).toHaveAttribute("href", `/free-resources/packs/${SLUG}/plan`);
});

test("launch plan: 13 steps in 4 weeks, chips, the given times only, working links, step 12 downloads the launch checklist", async ({ page }) => {
  await open(page);
  await expect(page.locator("[data-stage]")).toHaveCount(4);
  await expect(page.locator("[data-step]")).toHaveCount(13);
  await expect(page.locator("[data-step-time]")).toHaveCount(2);
  await expect(page.locator("[data-step='1'] [data-step-time]")).toHaveText(/^\d+ min read$/);
  await expect(page.locator("[data-step='2'] [data-step-time]")).toHaveText("about 2 minutes");
  await expect(page.locator("[data-step='1'] [data-step-kind]")).toHaveText("Read");
  await expect(page.locator("[data-step='2'] [data-step-kind]")).toHaveText("Free tool");
  await expect(page.locator("[data-step='4'] [data-step-kind]")).toHaveText("Resource");
  await expect(page.locator("[data-step='1'] [data-step-button='read']")).toHaveAttribute("href", "/free-resources/uk-host-guidebook");
  for (const [n, tool] of [[2, "uk-short-let-compliance-checker"], [3, "short-let-profit-calculator"], [6, "holiday-let-certificate-reminders"], [7, "guest-register-template"], [11, "airbnb-ai-readiness-score"]] as const) await expect(page.locator(`[data-step='${n}'] [data-step-button='open']`)).toHaveAttribute("href", `/free-tools/${tool}`);
  await expect(page.locator("[data-step='10'] [data-step-button='download']")).toHaveText(["Messages", "Check-in guide"]);
  await expect(page.locator("[data-step] [data-coming-soon]")).toHaveCount(0);
  await expect(page.locator("[data-step='12'] [data-step-button='download']")).toHaveAttribute("href", /\/free-resources\/new-listing-launch-checklist\/download\//);
  await expect(page.locator("[data-step='12'] [data-step-fallback]")).toHaveCount(0);
  // Every link on the plan works.
  const hrefs = await page.locator("[data-launch-plan] a[href^='/']").evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute("href")!.split("#")[0]))]);
  for (const h of hrefs) expect((await page.request.get(h)).status(), h).toBe(200);
});

test("Personalise: each nation shows the live Rules Hub status lines on steps 2 and 4", async ({ page }) => {
  await open(page);
  const expectLine = async (anchor: string) => {
    const c = findCard(anchor)!;
    const el = page.locator(`[data-step='2'] [data-note-card='${c.anchor}']`);
    await expect(el.locator("[data-note-status]")).toHaveText(c.status);
    await expect(el).toContainText(summaryLine(c));
  };
  await page.locator("[data-nation='england']").click();
  await expectLine("england-register");
  await expect(page.locator("[data-step='4'] [data-nation-note='england']")).toBeVisible();
  await expect(page.locator("[data-step='2'] [data-note-link]")).toHaveAttribute("href", "/uk-short-let-rules#planning-permission");
  await page.locator("[data-nation='london']").click();
  await expectLine("london-90-nights");
  await expect(page.locator("[data-step='2'] [data-note-tool]")).toHaveAttribute("href", "/free-tools/london-90-night-counter");
  await page.locator("[data-nation='scotland']").click();
  await expectLine("scotland-licence");
  await expect(page.locator("[data-step='2'] [data-note-card]")).toHaveCount(1);
  await page.locator("[data-nation='wales']").click();
  await expectLine("wales-register");
  await expect(page.locator("[data-step='2'] [data-note-link]")).toHaveAttribute("href", "/uk-short-let-rules#visitor-levy");
  await page.locator("[data-nation='ni']").click();
  await expectLine("ni-certificate");
  await page.reload();
  await expect(page.locator("[data-nation='ni']")).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("[data-step='3'] [data-nation-note]")).toHaveCount(0);
});

test("progress: counted, remembered on this device, reset, nothing sent, fine with storage blocked; the final box", async ({ page, context }) => {
  await open(page);
  // A fresh browser: nothing saved yet.
  await expect(page.locator("[data-reset-progress]")).toBeDisabled();
  await expect(page.locator("[data-progress-count]")).toHaveText("0 of 13 steps done");
  const sent: string[] = [];
  page.on("request", (r) => sent.push(`${r.method()} ${r.url()} ${r.postData() ?? ""}`));
  for (const n of [1, 2, 3, 4, 5]) await page.locator(`[data-step-tick='${n}']`).check();
  await expect(page.locator("[data-progress-count]")).toHaveText("5 of 13 steps done");
  await expect(page.locator("[role='progressbar']")).toHaveAttribute("aria-valuenow", "5");
  expect(sent.filter((s) => s.startsWith("POST") || /done|step/i.test(s.split(" ")[1]))).toEqual([]);
  await page.reload();
  await expect(page.locator("[data-progress-count]")).toHaveText("5 of 13 steps done");
  await expect(page.locator("[data-plan-done]")).toHaveCount(0);
  // Every step ticked: the final box.
  for (const n of [6, 7, 8, 9, 10, 11, 12, 13]) await page.locator(`[data-step-tick='${n}']`).check();
  await expect(page.locator("[data-plan-done]")).toHaveText("Done all 13? You're ready for your first guests. Keep the guidebook handy for pricing, reviews and growing.");
  await page.locator("[data-reset-progress]").click();
  await expect(page.locator("[data-progress-count]")).toHaveText("0 of 13 steps done");
  await page.reload();
  await expect(page.locator("[data-progress-count]")).toHaveText("0 of 13 steps done");
  const blocked = await context.newPage();
  await blocked.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } });
  });
  await blocked.goto(`/free-resources/preview/pack/${id}`);
  await blocked.locator("[data-step-tick='3']").check();
  await expect(blocked.locator("[data-progress-count]")).toHaveText("1 of 13 steps done");
  await blocked.locator("[data-nation='wales']").click();
  await expect(blocked.locator("[data-step='2'] [data-nation-note='wales']")).toBeVisible();
});

test("What's inside matches the zip; the zip is cached; README; the 2-page plan", async ({ page }) => {
  await open(page);
  const rows = page.locator("[data-inside-row]");
  await expect(rows).toHaveCount(9);
  // Every member is published now: none is "coming soon", and each one downloads.
  await expect(page.locator("[data-inside-row] [data-coming-soon]")).toHaveCount(0);
  await expect(page.locator("[data-inside-row='new-listing-launch-checklist'] a").first()).toBeVisible();
  const table = await rows.evaluateAll((els) => els.map((e) => ({ slug: e.getAttribute("data-inside-row")!, version: e.querySelector("[data-inside-version]")?.textContent ?? null })));
  const res1 = await page.request.get(`/free-resources/packs/${SLUG}/download`);
  expect(res1.status()).toBe(200);
  const res2 = await page.request.get(`/free-resources/packs/${SLUG}/download`);
  expect(res2.headers()["x-pack-built"]).toBe(res1.headers()["x-pack-built"]);
  const version = res1.headers()["x-pack-version"];
  expect(res1.headers()["content-disposition"]).toContain(`vaforbnb-new-host-starter-pack-v${version.replace(".", "-")}.zip`);
  const zip = new Uint8Array(await res1.body());
  const names = zipNames(zip);
  expect(names[0]).toBe("00-start-here-launch-plan.pdf");
  expect(names.at(-1)).toBe("README.txt");
  const roots = names.filter((n) => /^\d\d-/.test(n) && !n.startsWith("00-") && !n.includes("quick-start"));
  const published = table.filter((t) => t.version);
  expect(roots.map((n) => n.slice(0, 2))).toEqual(published.map((t) => String(table.indexOf(t) + 1).padStart(2, "0")));
  for (const [i, t] of published.entries()) expect(roots[i]).toContain(`${t.slug.replace(/^short-let-finance-sheet$/, "short-let-finance-sheet")}-${t.version!.replace(".", "-")}.`);
  expect(names.some((n) => n.includes("new-listing-launch-checklist"))).toBe(true);
  const readme = new TextDecoder().decode(readZipEntry(zip, "README.txt")!);
  for (const n of names.filter((n) => n !== "README.txt")) expect(readme).toContain(n);
  expect(readme).toContain("New listing launch checklist");
  const plan = await page.request.get(`/free-resources/packs/${SLUG}/plan`);
  expect(plan.headers()["content-type"]).toBe("application/pdf");
  const pdf = Buffer.from(await plan.body()).toString("latin1");
  expect(pdf.match(/\/Type\s*\/Page[^s]/g)).toHaveLength(2);
  expect(Buffer.compare(Buffer.from(await plan.body()), Buffer.from(readZipEntry(zip, "00-start-here-launch-plan.pdf")!))).toBe(0);
});

test("admin: members with status and version, the zip's last build and size, Rebuild now", async ({ page }) => {
  await login(page);
  await page.goto("/admin/resources/packs");
  const panel = page.locator(`[data-pack-build='${SLUG}']`);
  await expect(panel.locator("[data-member]")).toHaveCount(9);
  await expect(panel.locator("[data-member='new-listing-launch-checklist']")).toHaveAttribute("data-member-status", "published");
  await expect(panel.locator("[data-member='uk-host-guidebook']")).toContainText(/v1\.\d+/);
  await expect(panel.locator("[data-build-info]")).toContainText(/Download all: v1\.\d+ · vaforbnb-new-host-starter-pack-v1-\d+\.zip · [\d.]+ MB/);
  const before = await panel.locator("[data-build-info]").textContent();
  await panel.locator("[data-rebuild]").click();
  await expect(panel.locator("[role='status']")).toContainText("Rebuilt");
  await expect(panel.locator("[data-build-info]")).not.toHaveText(before!);
  await expect(panel.locator("[data-build-info]")).toContainText(before!.match(/v1\.\d+/)![0]);
});

test("structured data: FAQ (6), ItemList of the members, breadcrumbs; meta title; no banned words", async ({ page }) => {
  await open(page);
  const html = await page.content();
  expect(html.match(/"@type":"Question"/g)).toHaveLength(6);
  expect(html).toContain('"@type":"ItemList"');
  expect(html).toContain('"@type":"BreadcrumbList"');
  expect(await page.title()).toBe("New Airbnb Host Checklist & Starter Pack (UK) | VA for BnB");
  expect(html).not.toMatch(/24\/7|guarantee|you will earn/i);
  await expect(page.locator("[data-service-line] a")).toHaveText("Book a free listing audit");
  await expect(page.locator("[data-email-signup]")).toHaveCount(0);
});

test.describe("phone (360px)", () => {
  test.use({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true });
  test("single-column steps, full-width buttons, no sideways scroll", async ({ page }) => {
    await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const step = await page.locator("[data-step='2']").boundingBox();
    const btn = await page.locator("[data-step='2'] [data-step-button='open']").boundingBox();
    expect(btn!.width).toBeGreaterThan(step!.width - 40);
    const a = await page.locator("[data-step='1']").boundingBox();
    expect(step!.y).toBeGreaterThan(a!.y + a!.height - 1);
  });
});

test("live: the pack page, first on the hub, in the menu, Download all for everyone, and the sitemap", async ({ page, request }) => {
  test.skip(status !== "published", "Not published yet");
  const res = await request.get(`/free-resources/packs/${SLUG}`);
  expect(res.status()).toBe(200);
  expect(await res.text()).toContain("data-launch-plan");
  const zip = await request.get(`/free-resources/packs/${SLUG}/download`);
  expect(zip.status()).toBe(200);
  expect(zip.headers()["content-type"]).toBe("application/zip");
  await page.goto("/free-resources");
  await expect(page.locator("[data-packs] [data-pack-card]").first()).toHaveAttribute("data-pack-card", `/free-resources/packs/${SLUG}`);
  await page.locator("[data-resources-button]").click();
  await expect(page.locator(`#resources-menu [data-menu-column='sheets'] [data-menu-item='${SLUG}']`)).toBeVisible();
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`/free-resources/packs/${SLUG}</loc>`);
});
