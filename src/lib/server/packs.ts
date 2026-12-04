import "server-only";
import { eq } from "drizzle-orm";
import { jsPDF } from "jspdf";
import { figures, resourcePacks } from "@/db/schema";
import { needsBuild, runBuild } from "@/lib/resources/packs/build";
import { planLayout } from "@/lib/resources/packs/planPdf";
import { site } from "@/lib/resources/docs/ukHostGuidebook";
import { pdfMeasure, renderPdf } from "@/lib/tools/print-layout";
import { formatDate, londonToday } from "@/lib/tools/figures";
import type { Pack, Resource } from "@/lib/resources/types";
import { getDb } from "./db";
import { adminPacks, adminResources, packFromRow } from "./resources";
import { currentUser } from "./auth";
import { getFileBytes, putFile } from "./storage";

/**
 * Pack builds on the site: "Download all" zips are rebuilt only when what goes
 * in has changed (see lib/resources/packs/build), then served from storage.
 * Called when a resource is published, unpublished or gets a new file, when a
 * pack is saved or published, from "Rebuild now", and before a download.
 */

async function rulesChecked(): Promise<string> {
  const [r] = await getDb().select().from(figures).where(eq(figures.key, "rulesLastChecked"));
  return r?.value ? formatDate(String(r.value)) : "";
}

const liveOnly = (all: Resource[]) => all.map((r) => ({ ...r, files: r.files.filter((f) => !f.archived) }));

export async function syncPack(pack: Pack, opts: { force?: boolean; all?: Resource[] } = {}) {
  const all = liveOnly(opts.all ?? (await adminResources()));
  const published = all.filter((r) => r.status === "published");
  const titles = Object.fromEntries(all.map((r) => [r.slug, r.title]));
  const checked = await rulesChecked();
  if (!opts.force && !needsBuild(pack, published, checked)) return { changed: false, build: pack.content.build! };
  const result = await runBuild(
    pack,
    published,
    {
      getBytes: getFileBytes,
      putBytes: async (key, data, type) => void (await putFile(key, data, type)),
      planPdf: ({ version, date, files, soon }) => {
        if (!pack.content.plan) return null;
        const pdf = new jsPDF({ unit: "pt", format: "a4" });
        renderPdf(pdf, planLayout(pdfMeasure(pdf), { pack, published, titles, version, updated: formatDate(date), rulesChecked: checked, site, files, soon }));
        pdf.setProperties({ title: `${pack.title}: your launch plan`, author: "VA for BnB", creator: "VA for BnB" });
        pdf.setLanguage("en-GB");
        return new Uint8Array(pdf.output("arraybuffer"));
      },
      site,
      rulesChecked: checked,
      titles,
      today: londonToday(),
      now: new Date(),
    },
    opts.force,
  );
  if (result.changed) await getDb().update(resourcePacks).set({ content: { ...pack.content, build: result.build, changelog: result.changelog } }).where(eq(resourcePacks.id, pack.id));
  return result;
}

/** Rebuild every pack (draft or published) that includes this resource, if its zip is now out of date. */
export async function syncPacksFor(slug: string) {
  const [packs, all] = await Promise.all([adminPacks(), adminResources()]);
  for (const p of packs.filter((p) => p.status !== "archived" && p.content.resources.includes(slug))) {
    try {
      await syncPack(p, { all });
    } catch (error) {
      console.error(`[packs] Rebuilding “${p.slug}” failed:`, error);
    }
  }
}

/** A published pack, or any pack for a signed-in admin user (a draft preview, never counted). */
export async function packForFiles(slug: string): Promise<{ pack: Pack; draftPreview: boolean } | null> {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const [row] = await getDb().select().from(resourcePacks).where(eq(resourcePacks.slug, slug));
  if (!row) return null;
  const pack = packFromRow(row);
  if (pack.status === "published") return { pack, draftPreview: false };
  return (await currentUser()) && pack.status !== "archived" ? { pack, draftPreview: true } : null;
}
