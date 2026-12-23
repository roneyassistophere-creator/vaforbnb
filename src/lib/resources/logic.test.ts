import { describe, expect, it } from "vitest";
import { defaultSettings, menuOrderFor, packSeed, resourceSeed } from "@/data/resources.seed";
import { countFor, docxPages, imageSize, pdfPages, xlsxSheets } from "./fileInfo";
import {
  addFileVersion,
  applyFilters,
  buildMenu,
  cleanContent,
  cleanSettings,
  countLabel,
  currentFiles,
  downloadIncrement,
  downloadName,
  filterCounts,
  filterHref,
  filterQuery,
  isNew,
  matchesQuery,
  menuLinkProps,
  nextVersion,
  packProblems,
  packResources,
  parseFilters,
  primaryFile,
  publicPack,
  publicResource,
  publish,
  publishProblems,
  updatedBadge,
  upcomingCard,
} from "./logic";
import { checkRequest, rateLimiter } from "./requests";
import { emptyContent, emptyPackContent, type FileVersion, type FormatKey, type JobKey, type MenuColumn, type Pack, type Resource } from "./types";
import { crc32, makeZip, readZipEntry } from "./zip";

const file = (over: Partial<FileVersion> = {}): FileVersion => ({ id: "f1", kind: "file", formatLabel: "PDF", version: "1.0", key: "k1", filename: "x.pdf", contentType: "application/pdf", size: 120_000, pages: 4, width: null, height: null, alt: null, sortOrder: 0, archived: false, uploadedAt: "2027-01-10T10:00:00Z", uploadedBy: "a@b.c", ...over });

let n = 0;
const res = (over: Partial<Resource> & { forLine?: string; keywords?: string[] } = {}): Resource => {
  const { forLine, keywords, ...rest } = over;
  n++;
  return {
    id: `r${n}`,
    slug: `res-${n}`,
    title: `Resource ${n}`,
    job: "time",
    format: "pdf",
    status: "published",
    featured: false,
    menuColumn: null,
    menuOrder: 0,
    content: { ...emptyContent(), shortAnswer: "Short answer.", forLine: forLine ?? "For hosts", keywords: keywords ?? [], seoTitle: "SEO title", seoDescription: "SEO description" },
    publishedAt: "2027-01-01T09:00:00Z",
    newUntil: "2027-01-31",
    lastUpdated: "2027-01-01",
    downloads: 0,
    files: [file()],
    createdAt: "2027-01-01T09:00:00Z",
    createdBy: "a@b.c",
    updatedAt: "2027-01-01T09:00:00Z",
    updatedBy: "a@b.c",
    ...rest,
  };
};
const pack = (over: Partial<Pack> = {}): Pack => ({ id: "p1", slug: "new-host-pack", title: "New host pack", status: "published", featured: false, menuColumn: null, menuOrder: 0, content: { ...emptyPackContent(), description: "D", seoTitle: "T", seoDescription: "D" }, downloads: 0, createdAt: "", createdBy: "", updatedAt: "", updatedBy: "", ...over });

describe("1. filters", () => {
  const list = [res({ job: "legal", format: "pdf" }), res({ job: "legal", format: "sheet" }), res({ job: "time", format: "pdf" }), res({ job: "numbers", format: "sheet" })];
  it("job and format combine", () => {
    expect(applyFilters(list, { job: "legal", format: null })).toHaveLength(2);
    expect(applyFilters(list, { job: null, format: "pdf" })).toHaveLength(2);
    expect(applyFilters(list, { job: "legal", format: "sheet" }).map((r) => r.id)).toEqual([list[1].id]);
    expect(applyFilters(list, { job: "bookings", format: "pdf" })).toHaveLength(0);
  });
  it("chip counts match what each chip would show", () => {
    const c = filterCounts(list, { job: "legal", format: null });
    expect(c.job).toMatchObject({ all: 4, legal: 2, bookings: 0, numbers: 1, time: 1 });
    expect(c.format).toMatchObject({ pdf: 1, sheet: 1, template: 0 });
    for (const k of ["legal", "time", "numbers"] as JobKey[]) expect(c.job[k]).toBe(applyFilters(list, { job: k, format: null }).length);
    const withFormat = filterCounts(list, { job: null, format: "sheet" });
    expect(withFormat.job).toMatchObject({ all: 2, legal: 1, numbers: 1, time: 0 });
  });
  it("the URL keeps the filters and restores them", () => {
    expect(filterQuery({ job: "legal", format: "pdf" })).toBe("?job=stay-legal&format=pdf");
    expect(filterHref({ job: null, format: null })).toBe("/free-resources");
    expect(parseFilters("?job=stay-legal&format=pdf")).toEqual({ job: "legal", format: "pdf" });
    expect(parseFilters("?job=nope&format=zzz")).toEqual({ job: null, format: null });
    for (const f of [{ job: "time" as JobKey, format: null }, { job: null, format: "sheet" as FormatKey }, { job: "bookings" as JobKey, format: "guide" as FormatKey }]) expect(parseFilters(filterQuery(f))).toEqual(f);
  });
});

describe("2. search", () => {
  const r = res({ title: "Cleaning checklist", job: "time", format: "pdf", forLine: "Room-by-room turnover tasks with photo points", keywords: ["housekeeping", "changeover"] });
  it("matches title, description, keywords, job and format names, ignoring case", () => {
    for (const q of ["CLEANING", "turnover", "Housekeeping", "save time", "pdf checklist", "PDF", "room photo"]) expect(matchesQuery(r, q)).toBe(true);
    expect(matchesQuery(r, "fire safety")).toBe(false);
    expect(matchesQuery(r, "  ")).toBe(true);
  });
});

describe("3. badges", () => {
  const r = publish({ status: "draft" as const, publishedAt: null, newUntil: null, lastUpdated: null }, "2027-03-01T10:00:00Z", 30);
  it("“New” shows for 30 days after publishing (stored date)", () => {
    expect(r.newUntil).toBe("2027-03-31");
    expect(isNew(r, "2027-03-01")).toBe(true);
    expect(isNew(r, "2027-03-31")).toBe(true);
    expect(isNew(r, "2027-04-01")).toBe(false);
    // Publishing again later keeps the first dates.
    expect(publish(r, "2027-06-01T10:00:00Z", 30)).toMatchObject({ publishedAt: "2027-03-01T10:00:00Z", newUntil: "2027-03-31" });
  });
  it("“Updated [Mon YYYY]” shows when the last update is within 60 days", () => {
    const u = { ...r, lastUpdated: "2027-05-10" };
    expect(updatedBadge(u, "2027-05-20", 60)).toBe("Updated May 2027");
    expect(updatedBadge(u, "2027-07-09", 60)).toBe("Updated May 2027");
    expect(updatedBadge(u, "2027-07-10", 60)).toBeNull();
    // Not while it's still "New".
    expect(updatedBadge({ ...r, lastUpdated: "2027-03-10" }, "2027-03-12", 60)).toBeNull();
  });
});

describe("4. drafts and archived never show", () => {
  it("menu and packs include published records only", () => {
    const list = [res({ status: "draft", menuColumn: "checklists" }), res({ status: "archived", menuColumn: "checklists" }), res({ status: "published", menuColumn: "checklists" })];
    const m = buildMenu(list, [pack({ status: "draft", menuColumn: "sheets" })], defaultSettings, "2027-01-05");
    expect(m.columns[0].items.map((i) => i.slug)).toEqual([list[2].slug]);
    expect(m.columns[2].items).toHaveLength(0);
    expect(packResources({ content: { ...emptyPackContent(), resources: list.map((r) => r.slug) } }, list).map((r) => r.slug)).toEqual([list[2].slug]);
  });
});

describe("4b. coming soon", () => {
  const upcoming = [
    { kind: "resource" as const, slug: "inventory-checklist", title: "Inventory checklist", forLine: "", job: "time" as const, format: "pdf" as const, menuColumn: "checklists" as const, menuOrder: 30 },
    { kind: "pack" as const, slug: "new-host-pack", title: "New host starter pack", forLine: "", job: null, format: "pack" as const, menuColumn: "sheets" as const, menuOrder: 40 },
  ];
  it("drafts show as Coming soon (not linked) only while the setting is on", () => {
    const pub = res({ title: "Cleaning", menuColumn: "checklists", menuOrder: 10 });
    const on = buildMenu([pub], [], { ...defaultSettings, showComingSoon: true }, "2027-01-05", upcoming);
    expect(on.columns[0].items.map((i) => [i.title, !!i.comingSoon, i.href])).toEqual([
      ["Cleaning", false, `/free-resources/${pub.slug}`],
      ["Inventory checklist", true, ""],
    ]);
    expect(on.columns[2].items[0]).toMatchObject({ title: "New host starter pack", comingSoon: true, href: "" });
    const off = buildMenu([pub], [], { ...defaultSettings, showComingSoon: false }, "2027-01-05", upcoming);
    expect(off.columns.flatMap((c) => c.items).some((i) => i.comingSoon)).toBe(false);
    expect(upcomingCard(upcoming[0])).toMatchObject({ comingSoon: true, href: "", preview: null, count: null });
  });
});

describe("5. menu", () => {
  it("only resources with a placement, in the set order per column", () => {
    const a = res({ title: "B item", menuColumn: "checklists", menuOrder: 20 });
    const b = res({ title: "A item", menuColumn: "checklists", menuOrder: 10 });
    const c = res({ title: "Sheet", menuColumn: "sheets", menuOrder: 10 });
    const none = res({ menuColumn: null });
    const p = pack({ menuColumn: "sheets", menuOrder: 5, content: { ...emptyPackContent(), menuLabel: "New host starter pack" } });
    const m = buildMenu([a, b, c, none], [p], defaultSettings, "2027-01-05");
    expect(m.columns.map((x) => x.title)).toEqual(["Checklists", "Templates and guides", "Sheets and packs"]);
    expect(m.columns[0].items.map((i) => i.title)).toEqual(["A item", "B item"]);
    expect(m.columns[2].items.map((i) => i.title)).toEqual(["New host starter pack", "Sheet"]);
    expect(m.columns[2].items[0].href).toBe("/free-resources/packs/new-host-pack");
    expect(m.columns.flatMap((x) => x.items).some((i) => i.slug === none.slug)).toBe(false);
    expect(m.columns[0].items[0]).toMatchObject({ chip: "PDF", badge: "New" });
  });
  it("the menu shows only “New”, never “Updated” (everyday resources show just “Free”)", () => {
    const updated = res({ menuColumn: "checklists", newUntil: null, publishedAt: "2026-11-01T09:00:00Z", lastUpdated: "2027-01-02" });
    expect(buildMenu([updated], [], defaultSettings, "2027-01-05").columns[0].items[0].badge).toBeNull();
  });
  it("the seed puts the brief's items in each column in order", () => {
    const col = (c: MenuColumn) => resourceSeed.filter((r) => r.column === c).sort((x, y) => menuOrderFor(x.slug) - menuOrderFor(y.slug)).map((r) => r.title);
    expect(col("checklists")).toEqual(["Cleaning checklist", "UK safety checklist", "Inventory checklist", "Maintenance checklist", "UK compliance checklist"]);
    expect(col("sheets")).toEqual(["Monthly finance sheet", "Set-up and furnishing budget", "Certificate and renewal log", "Fire safety pack"]);
    expect(menuOrderFor("certificate-and-renewal-log")).toBeLessThan(packSeed[0].order);
    expect(packSeed[0].order).toBeLessThan(menuOrderFor("fire-safety-pack"));
    expect(resourceSeed).toHaveLength(23);
    for (const p of packSeed) for (const s of p.resources) expect(resourceSeed.some((r) => r.slug === s)).toBe(true);
  });
});

describe("6. new-tab links", () => {
  it("menu resource links open a new tab safely, with accessible text; off means same tab", () => {
    expect(menuLinkProps("Cleaning checklist", true)).toEqual({ target: "_blank", rel: "noopener noreferrer", "aria-label": "Cleaning checklist, opens in a new tab" });
    expect(menuLinkProps("Cleaning checklist", false)).toEqual({});
    expect(defaultSettings.menuNewTab).toBe(true);
    expect(cleanSettings({ menuNewTab: false }, defaultSettings).menuNewTab).toBe(false);
  });
});

describe("7. file versions", () => {
  it("a new version updates last updated, adds a changelog entry and archives the old file; the public link is the newest", () => {
    const r = res({ files: [file({ id: "old", version: "1.1" }), file({ id: "word", formatLabel: "Word", version: "1.0", uploadedAt: "2027-01-02T00:00:00Z" })], content: { ...emptyContent(), changelog: [{ date: "2027-01-10", version: "1.1", note: "Fix" }] } });
    expect(nextVersion(r.files, "PDF")).toBe("1.2");
    expect(nextVersion(r.files, "Excel")).toBe("1.0");
    const next = addFileVersion(r, file({ id: "new", version: "1.2", uploadedAt: "2027-03-14T09:00:00Z" }), "Added the hot tub section", "2027-03-14");
    expect(next.lastUpdated).toBe("2027-03-14");
    expect(next.content.changelog[0]).toEqual({ date: "2027-03-14", version: "1.2", note: "Added the hot tub section" });
    expect(next.content.changelog).toHaveLength(2);
    expect(next.files.find((f) => f.id === "old")!.archived).toBe(true);
    expect(next.files.find((f) => f.id === "word")!.archived).toBe(false);
    expect(currentFiles(next.files).map((f) => f.id).sort()).toEqual(["new", "word"]);
    expect(primaryFile({ ...r, files: next.files })!.id).toBe("new");
    // Guides: a PDF with a longer label ("PDF guidebook") leads ahead of an editable extra.
    const guide = [file({ id: "plan", formatLabel: "My launch plan (editable)", contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }), file({ id: "book", formatLabel: "PDF guidebook", contentType: "application/pdf" })];
    expect(primaryFile({ format: "guide", files: guide })!.id).toBe("book");
    expect(primaryFile({ format: "template", files: guide })!.id).toBe("plan");
    expect(downloadName("cleaning-checklist", "1.2", "pdf")).toBe("vaforbnb-cleaning-checklist-v1-2.pdf");
    expect(countLabel({ ...r, files: next.files })).toBe("4 pages");
    expect(countLabel({ ...r, format: "sheet", files: [file({ pages: 1 })] })).toBe("1 sheet");
  });
});

describe("8. publishing validation", () => {
  it("blocks missing required fields", () => {
    const blank = res({ title: "", files: [], content: emptyContent(), slug: "Bad Slug" });
    expect(Object.keys(publishProblems(blank)).sort()).toEqual(["files", "forLine", "seoDescription", "seoTitle", "shortAnswer", "slug", "title"].sort());
    expect(publishProblems(res())).toEqual({});
    expect(publishProblems(res({ slug: "packs" })).slug).toMatch(/used by another page/);
    expect(publishProblems(res({ slug: "save-time" })).slug).toMatch(/used by another page/);
    expect(publishProblems(res({ slug: "taken" }), [{ id: "other", slug: "taken" }]).slug).toMatch(/already uses/);
    expect(publishProblems(res({ files: [file({ archived: true })] })).files).toBeDefined();
    expect(publishProblems(res({ content: { ...res().content, sources: [{ title: "x", url: "http://x" }] } })).sources).toBeDefined();
    expect(packProblems(pack({ content: emptyPackContent() }), true, []).resources).toBeDefined();
  });
});

describe("9. download counts", () => {
  it("count per resource in total only; the public view never carries counts, storage keys or admin emails", () => {
    expect(downloadIncrement(downloadIncrement(0))).toBe(2);
    const r = publicResource(res({ downloads: 12, files: [file(), file({ id: "old", archived: true })] }));
    expect(r.downloads).toBe(0);
    expect(r.createdBy + r.updatedBy).toBe("");
    expect(r.files.map((f) => f.id)).toEqual(["f1"]);
    expect(r.files[0].key + r.files[0].uploadedBy).toBe("");
    expect(publicPack(pack({ downloads: 9 })).downloads).toBe(0);
  });
});

describe("10. request form", () => {
  it("validates on the server", () => {
    expect(checkRequest({ idea: "Pet policy template", email: "", message: "" })).toMatchObject({ ok: true, bot: false, data: { idea: "Pet policy template", email: null, message: null } });
    expect(checkRequest({ idea: "x" })).toMatchObject({ ok: false, field: "idea" });
    expect(checkRequest({ idea: "Pet policy", email: "not-an-email" })).toMatchObject({ ok: false, field: "email" });
    expect(checkRequest({ idea: "Pet policy", extra: "no" })).toMatchObject({ ok: false });
    expect(checkRequest({ idea: "Pet policy", email: "A@B.co" })).toMatchObject({ ok: true, data: { email: "a@b.co" } });
  });
  it("the honeypot marks bots", () => {
    expect(checkRequest({ idea: "Pet policy", website: "spam.example" })).toMatchObject({ ok: true, bot: true });
  });
  it("rate limiting blocks after the limit and resets after the window", () => {
    const limited = rateLimiter(3, 60_000);
    expect([1, 2, 3].map((i) => limited("1.2.3.4", i))).toEqual([false, false, false]);
    expect(limited("1.2.3.4", 4)).toBe(true);
    expect(limited("5.6.7.8", 5)).toBe(false);
    expect(limited("1.2.3.4", 70_000)).toBe(false);
  });
});

describe("files: zip, PDF pages, sheets, image sizes", () => {
  const enc = new TextEncoder();
  it("writes a zip that reads back, with correct CRCs", () => {
    expect(crc32(enc.encode("hello"))).toBe(0x3610a686);
    const z = makeZip([{ name: "a.txt", data: enc.encode("one") }, { name: "a.txt", data: enc.encode("two") }]);
    expect(new TextDecoder().decode(readZipEntry(z, "a.txt")!)).toBe("one");
    expect(new TextDecoder().decode(readZipEntry(z, "a (2).txt")!)).toBe("two");
  });
  it("counts PDF pages, spreadsheet sheets and Word pages", () => {
    expect(pdfPages(enc.encode("%PDF-1.4\n1 0 obj << /Type /Pages /Kids [3 0 R 4 0 R 5 0 R] /Count 3 >> endobj"))).toBe(3);
    expect(pdfPages(enc.encode("%PDF-1.4 << /Type /Page >> << /Type /Page >>"))).toBe(2);
    expect(pdfPages(enc.encode("nope"))).toBeNull();
    const xlsx = makeZip([{ name: "xl/workbook.xml", data: enc.encode('<workbook><sheets><sheet name="A" sheetId="1"/><sheet name="B" sheetId="2"/></sheets></workbook>') }]);
    expect(xlsxSheets(xlsx)).toBe(2);
    const docx = makeZip([{ name: "docProps/app.xml", data: enc.encode("<Properties><Pages>5</Pages></Properties>") }]);
    expect(docxPages(docx)).toBe(5);
    expect(countFor("csv", enc.encode("a,b"))).toBeNull();
  });
  it("reads PNG image sizes", () => {
    const png = new Uint8Array(32);
    png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    new DataView(png.buffer).setUint32(16, 1240);
    new DataView(png.buffer).setUint32(20, 1754);
    expect(imageSize(png)).toEqual({ width: 1240, height: 1754 });
  });
});

describe("spreadsheetWorksIn (Excel downloads on non-sheet pages)", () => {
  it("keeps up to 6 app names, and leaves the field out when there are none", () => {
    expect(cleanContent({ spreadsheetWorksIn: ["Microsoft Excel", "Google Sheets", 3] }).spreadsheetWorksIn).toEqual(["Microsoft Excel", "Google Sheets"]);
    expect("spreadsheetWorksIn" in cleanContent({})).toBe(false);
    expect("spreadsheetWorksIn" in cleanContent({ spreadsheetWorksIn: [] })).toBe(false);
  });
});
