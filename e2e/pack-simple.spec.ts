import { execSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";
import { readZipEntry, zipNames } from "../src/lib/resources/zip";
import * as compliance from "../src/lib/resources/packs/compliancePack";
import * as growing from "../src/lib/resources/packs/growingHostPack";

/**
 * The simple packs (no launch plan): the Compliance pack and the Growing host
 * pack. Their members in order, each downloadable, the related tools, and
 * Download all (members' files and a README, no plan). Run
 * `npm run resources:apply-pack -- compliance-pack` (and growing-host-pack) first.
 */
try {
  process.loadEnvFile();
} catch {
  // CI: environment already set.
}

const PASSWORD = "e2e-Test-password-1";
const ADMIN = "e2e-resources-admin@example.com";
const packs = [compliance, growing];
const rows: Record<string, { id: string; status: string }> = {};

test.describe.configure({ mode: "serial" });
test.use({ locale: "en-GB", timezoneId: "Europe/London" });

test.beforeAll(async () => {
  execSync(`npm run -s admin:create -- ${ADMIN} "E2E Resources" admin`, { env: { ...process.env, ADMIN_PASSWORD: PASSWORD }, stdio: "pipe" });
  const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
  for (const r of await sql<{ slug: string; id: string; status: string }[]>`select slug, id, status from resource_packs`) rows[r.slug] = { id: r.id, status: r.status };
  await sql.end();
});

async function login(page: Page) {
  await page.context().clearCookies();
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(ADMIN);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

for (const p of packs) {
  test.describe(p.title, () => {
    test("while it's a draft: the page 404s and the hub shows it as a Coming soon pack", async ({ page, request }) => {
      test.skip(rows[p.slug].status === "published", "Already published");
      expect((await request.get(`/free-resources/packs/${p.slug}`)).status()).toBe(404);
      await page.goto("/free-resources");
      await expect(page.locator(`[data-pack-card='/free-resources/packs/${p.slug}'][data-coming-soon]`)).toBeVisible();
    });

    test("the page: title, members in order with downloads, related tools; Download all matches", async ({ page }) => {
      await login(page);
      await page.goto(`/free-resources/preview/pack/${rows[p.slug].id}`);
      await expect(page.locator("h1")).toHaveText(p.title);
      await expect(page.getByText(p.content.description)).toBeVisible();
      const items = page.locator("[data-pack-item]");
      expect(await items.evaluateAll((els) => els.map((e) => e.getAttribute("data-pack-item")))).toEqual(p.content.resources);
      for (const s of p.content.resources) {
        await expect(page.locator(`[data-pack-item='${s}'] h2 a`)).toHaveAttribute("href", `/free-resources/${s}`);
        await expect(page.locator(`[data-pack-item='${s}'] a[href*='/download/']`)).toHaveCount(1);
      }
      await expect(page.locator("#pack-tools")).toBeVisible();
      await expect(page.locator("[data-download-all]")).toBeVisible();
      const res = await page.request.get(`/free-resources/packs/${p.slug}/download`);
      expect(res.status()).toBe(200);
      expect(res.headers()["content-disposition"]).toContain(`vaforbnb-${p.content.fileBase}-v`);
      const zip = new Uint8Array(await res.body());
      const names = zipNames(zip);
      expect(names).not.toContain("00-start-here-launch-plan.pdf");
      expect(names.at(-1)).toBe("README.txt");
      const leads = names.filter((n) => /^\d\d-/.test(n) && !n.includes("quick-start"));
      expect([...new Set(leads.map((n) => n.slice(0, 2)))]).toEqual(p.content.resources.map((_, i) => String(i + 1).padStart(2, "0")));
      const readme = new TextDecoder().decode(readZipEntry(zip, "README.txt")!);
      for (const n of names.filter((n) => n !== "README.txt")) expect(readme).toContain(n);
      expect(readme).not.toContain("COMING SOON");
      const html = await page.content();
      expect(html).not.toMatch(/24\/7|vaforbnb\.co\.uk|VERIFY/);
    });

    test("phone: no sideways scroll", async ({ page }) => {
      await login(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`/free-resources/preview/pack/${rows[p.slug].id}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    });

    test("live: the page, the hub card, Download all for everyone, the sitemap", async ({ page, request }) => {
      test.skip(rows[p.slug].status !== "published", "Not published yet");
      const res = await request.get(`/free-resources/packs/${p.slug}`);
      expect(res.status()).toBe(200);
      const html = await res.text();
      expect(html).not.toMatch(/<meta name="robots" content="noindex/);
      expect(html).toContain(`<title>${p.content.seoTitle} | VA for BnB</title>`);
      const zip = await request.get(`/free-resources/packs/${p.slug}/download`);
      expect(zip.status()).toBe(200);
      expect(zip.headers()["content-type"]).toBe("application/zip");
      await page.goto("/free-resources");
      const card = page.locator(`[data-pack-card='/free-resources/packs/${p.slug}']`);
      await expect(card).not.toHaveAttribute("data-coming-soon");
      expect(await (await request.get("/sitemap.xml")).text()).toContain(`/free-resources/packs/${p.slug}</loc>`);
    });
  });
}
