import { describe, expect, it } from "vitest";
import { toolBySlug } from "@/content/tools/catalog";
import { packSeed, resourceSeed } from "@/data/resources.seed";
import { cleanPackContent, packProblems } from "../logic";
import { readZipEntry } from "../zip";
import { emptyContent, type FileVersion, type Pack, type Resource } from "../types";
import { PLAN_IN_ZIP, runBuild } from "./build";
import * as compliance from "./compliancePack";
import * as growing from "./growingHostPack";

const PDF = "application/pdf";
const file = (id: string, filename: string, contentType = PDF): FileVersion => ({ id, kind: "file", formatLabel: "PDF", version: "1.0", key: `k/${id}`, filename, contentType, size: 1000, pages: null, width: null, height: null, alt: null, sortOrder: 0, archived: false, uploadedAt: "2026-12-01T10:00:00Z", uploadedBy: "t" });
const member = (slug: string): Resource => {
  const s = resourceSeed.find((r) => r.slug === slug)!;
  return { id: slug, slug, title: s.title, job: s.job, format: s.format, status: "published", featured: false, menuColumn: null, menuOrder: 0, content: emptyContent(), publishedAt: null, newUntil: null, lastUpdated: "2026-12-01", downloads: 0, files: [file(`${slug}-1`, `vaforbnb-${slug}-v1-0.pdf`)], createdAt: "", createdBy: "", updatedAt: "", updatedBy: "" };
};

describe.each([compliance, growing])("$title", (p) => {
  const c = p.content;
  it("members exactly as in the seed; every one is a real resource", () => {
    expect(c.resources).toEqual(packSeed.find((x) => x.slug === p.slug)!.resources);
    for (const s of c.resources) expect(resourceSeed.some((r) => r.slug === s), s).toBe(true);
  });
  it("a simple pack: no plan, no FAQ (the simple page doesn't show one), no menu", () => {
    expect(c.plan).toBeNull();
    expect(c.faq).toEqual([]);
    expect(packSeed.find((x) => x.slug === p.slug)!.column).toBeNull();
  });
  it("related tools are live tools", () => {
    expect(c.relatedTools.length).toBe(4);
    for (const s of c.relatedTools) expect(toolBySlug(s), s).toBeTruthy();
  });
  it("copy: SEO lengths, can publish, no banned phrases", () => {
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    const all = c.resources.map((slug) => ({ slug, status: "published" as const }));
    expect(packProblems({ slug: p.slug, title: p.title, content: c }, true, all)).toEqual({});
    expect(JSON.stringify(c)).not.toMatch(/24\/7|guarantee|background check|you're compliant|you're covered|vaforbnb\.co\.uk|£\s?\d|\d+\s?%/i);
  });
  it("Download all: a zip of every member's file and a README, with no launch plan", async () => {
    const store = new Map<string, Uint8Array>();
    const pack: Pack = { id: p.slug, slug: p.slug, title: p.title, status: "published", featured: false, menuColumn: null, menuOrder: 0, content: cleanPackContent(c), createdAt: "", createdBy: "", updatedAt: "", updatedBy: "" } as Pack;
    const r = await runBuild(pack, c.resources.map(member), {
      getBytes: async (key) => new TextEncoder().encode(`bytes of ${key}`),
      putBytes: async (key, data) => void store.set(key, data),
      planPdf: () => null,
      site: "vaforbnb.com",
      rulesChecked: "17 November 2026",
      titles: {},
      today: "2026-12-22",
      now: new Date("2026-12-22T10:00:00Z"),
    });
    expect(r.build).toMatchObject({ version: "1.0", zipName: `vaforbnb-${c.fileBase}-v1-0.zip`, planName: "", soon: [] });
    const zip = store.get(r.build.zipKey)!;
    expect(readZipEntry(zip, PLAN_IN_ZIP)).toBeNull();
    expect(r.build.files.map((f) => f.name)).toEqual(c.resources.map((s, i) => `${String(i + 1).padStart(2, "0")}-${s}-v1-0.pdf`));
    const readme = new TextDecoder().decode(readZipEntry(zip, "README.txt")!);
    expect(readme).not.toContain("launch plan (start here)");
    expect(readme).toContain(`https://www.vaforbnb.com/free-resources/packs/${p.slug}`);
  });
});
