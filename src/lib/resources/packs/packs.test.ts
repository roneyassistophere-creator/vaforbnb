import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { pdfMeasure, renderPdf, type Item } from "@/lib/tools/print-layout";
import { pdfPages } from "../fileInfo";
import { findCard } from "../rulesLink";
import { summaryLine } from "../guide";
import { cleanPackContent } from "../logic";
import { readZipEntry } from "../zip";
import { emptyContent, type FileVersion, type Pack, type Resource } from "../types";
import { record as guidebook } from "../docs/ukHostGuidebook.record";
import { buildHash, nextVersion, PLAN_IN_ZIP, rootFile, runBuild, zipEntries, type BuildDeps } from "./build";
import { allSteps, nationNote, packCounts, stepLinks, stepTime } from "./plan";
import { planLayout } from "./planPdf";
import * as nh from "./newHostPack";

const file = (id: string, label: string, filename: string, contentType: string, version = "1.0"): FileVersion => ({ id, kind: "file", formatLabel: label, version, key: `k/${id}`, filename, contentType, size: 1000, pages: null, width: null, height: null, alt: null, sortOrder: 0, archived: false, uploadedAt: "2026-11-28T10:00:00Z", uploadedBy: "t" });
const PDF = "application/pdf";
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const res = (slug: string, title: string, format: Resource["format"], files: FileVersion[], status: Resource["status"] = "published"): Resource => ({ id: slug, slug, title, job: "time", format, status, featured: false, menuColumn: null, menuOrder: 0, content: emptyContent(), publishedAt: null, newUntil: null, lastUpdated: "2026-11-28", downloads: 0, files, createdAt: "", createdBy: "", updatedAt: "", updatedBy: "" });

const members = (houseRulesVersion = "1.0") => [
  { ...res("uk-host-guidebook", "UK host guidebook", "guide", [file("g1", "PDF guidebook", "vaforbnb-uk-host-guidebook-v1-1.pdf", PDF, "1.1"), file("g2", "My launch plan (editable)", "vaforbnb-uk-host-launch-plan-v1-1.docx", DOCX, "1.1")]), content: { ...emptyContent(), guide: guidebook.content.guide } },
  res("uk-short-let-compliance-checklist", "UK compliance checklist for short lets", "pdf", [file("c1", "PDF", "vaforbnb-uk-short-let-compliance-checklist-v1-0.pdf", PDF), file("c2", "Word", "vaforbnb-uk-short-let-compliance-checklist-v1-0.docx", DOCX)]),
  res("uk-safety-checklist", "UK safety checklist", "pdf", [file("s1", "PDF", "vaforbnb-uk-safety-checklist-v1-0.pdf", PDF)]),
  res("house-rules-template", "House rules template", "template", [file("h1", "Word", `vaforbnb-house-rules-template-v${houseRulesVersion.replace(".", "-")}.docx`, DOCX, houseRulesVersion), file("h2", "PDF", `vaforbnb-house-rules-template-v${houseRulesVersion.replace(".", "-")}.pdf`, PDF, houseRulesVersion)]),
  res("welcome-book-template", "Welcome book template", "template", [file("w1", "PDF guide", "vaforbnb-welcome-book-template-v1-0.pdf", PDF)]),
  res("guest-message-templates", "Guest message templates", "template", [file("m1", "Word", "vaforbnb-guest-message-templates-v1-0.docx", DOCX), file("m2", "PDF", "vaforbnb-guest-message-templates-v1-0.pdf", PDF)]),
  res("check-in-check-out-guide", "Check-in and check-out guide", "guide", [file("i1", "PDF workbook", "vaforbnb-check-in-check-out-guide-v1-0.pdf", PDF)]),
  res("new-listing-launch-checklist", "New listing launch checklist", "pdf", [], "draft"),
  res("short-let-finance-sheet", "Monthly finance sheet", "sheet", [file("f1", "Excel workbook", "vaforbnb-short-let-finance-sheet-v1-0.xlsx", XLSX), file("f2", "PDF quick start", "vaforbnb-short-let-finance-sheet-quick-start-v1-0.pdf", PDF)]),
];
const pack = (status: Pack["status"] = "draft", build: Pack["content"]["build"] = null, changelog: Pack["content"]["changelog"] = []): Pack => ({ id: "p", slug: nh.slug, title: nh.title, status, featured: false, menuColumn: "sheets", menuOrder: 40, content: { ...cleanPackContent(nh.content), build, changelog }, downloads: 0, createdAt: "", createdBy: "", updatedAt: "", updatedBy: "" });
const titles = Object.fromEntries(members().map((m) => [m.slug, m.title]));
const published = () => members().filter((m) => m.status === "published");

function deps(store: Map<string, Uint8Array>, today = "2026-12-04"): BuildDeps {
  return {
    getBytes: async (key) => new TextEncoder().encode(`bytes of ${key}`),
    putBytes: async (key, data) => void store.set(key, data),
    planPdf: () => new TextEncoder().encode("%PDF plan"),
    site: "vaforbnb.co.uk",
    rulesChecked: "17 November 2026",
    titles,
    today,
    now: new Date(`${today}T10:00:00Z`),
  };
}

describe("the pack record", () => {
  const c = cleanPackContent(nh.content);
  it("9 members in the plan's order; 13 steps in 4 weeks; 5 free tools", () => {
    expect(c.resources).toEqual(["uk-host-guidebook", "uk-short-let-compliance-checklist", "uk-safety-checklist", "house-rules-template", "welcome-book-template", "guest-message-templates", "check-in-check-out-guide", "new-listing-launch-checklist", "short-let-finance-sheet"]);
    expect(c.plan!.stages.map((s) => s.steps.length)).toEqual([4, 3, 3, 3]);
    expect(packCounts(c.plan, c.resources.length)).toEqual({ resources: 9, tools: 5, stages: 4, steps: 13 });
    expect(c.serviceLine).toEqual({ text: "Not sure where to start? Book a free listing audit", linkText: "Book a free listing audit", href: "brand:freeAudit" });
  });
  it("SEO and FAQ", () => {
    expect(`${c.seoTitle} | VA for BnB`).toBe("New Airbnb Host Checklist & Starter Pack (UK) | VA for BnB");
    expect(`${c.seoTitle} | VA for BnB`.length).toBeLessThanOrEqual(60);
    expect(c.seoDescription.length).toBeLessThanOrEqual(155);
    expect(c.faq.map((f) => f.q)).toEqual(["What do I need to start an Airbnb in the UK?", "What should a new Airbnb host do first?", "How long does it take to set up an Airbnb?", "What’s in the new host starter pack?", "Do I need to download everything?", "Is the starter pack really free?"]);
    for (const f of c.faq) {
      const n = f.a.split(/\s+/).length;
      expect(n, f.q).toBeGreaterThanOrEqual(40);
      expect(n, f.q).toBeLessThanOrEqual(80);
    }
    expect(JSON.stringify(c)).not.toMatch(/24\/7|guarantee|you will earn|earn £|background check/i);
  });
  it("step times only as given: the guidebook's own reading time for chapters 1 and 2, and about 2 minutes", () => {
    const steps = allSteps(c.plan!);
    const times = steps.map((s) => stepTime(s, published()));
    expect(times[0]).toMatch(/^\d+ min read$/);
    expect(times[1]).toBe("about 2 minutes");
    expect(times.slice(2).every((t) => t === "")).toBe(true);
  });
  it("step buttons: tools open their pages, unpublished resources say coming soon (with step 12's fallback)", () => {
    const steps = allSteps(c.plan!);
    expect(stepLinks(steps[1], published())[0]).toMatchObject({ href: "/free-tools/uk-short-let-compliance-checker", live: true });
    expect(steps.flatMap((s) => stepLinks(s, published())).filter((l) => l.kind === "tool").every((l) => l.live && l.href?.startsWith("/free-tools/"))).toBe(true);
    expect(stepLinks(steps[11], published(), titles)[0]).toMatchObject({ live: false, title: "New listing launch checklist" });
    expect(steps[11].fallback).toEqual({ label: "Meanwhile, read chapter 4 of the UK host guidebook", href: "/free-resources/uk-host-guidebook#listing" });
    expect(stepLinks(steps[9], published()).map((l) => l.label)).toEqual(["Messages", "Check-in guide"]);
  });
  it("nation notes come from the live Rules Hub cards", () => {
    const n = Object.fromEntries(c.nations.map((x) => [x.key, nationNote(x)]));
    const line = (a: string) => ({ status: findCard(a)!.status, line: summaryLine(findCard(a)!) });
    expect(n.england.cards.map((x) => x.anchor)).toEqual(["england-register"]);
    expect(n.england.cards[0]).toMatchObject(line("england-register"));
    expect(n.england.links.map((l) => l.href)).toEqual(["/uk-short-let-rules#planning-permission"]);
    expect(n.london.cards.map((x) => x.anchor)).toEqual(["england-register", "london-90-nights"]);
    expect(n.london.tools).toEqual([{ label: "London 90-night counter", href: "/free-tools/london-90-night-counter" }]);
    expect(n.scotland.cards.map((x) => x.anchor)).toEqual(["scotland-licence"]);
    expect(findCard("scotland-licence-number")!.anchor).toBe("scotland-licence");
    expect(n.wales.cards.map((x) => x.anchor)).toEqual(["wales-register"]);
    expect(findCard("visitor-levy")!.a).toMatch(/In Wales/);
    expect(n.wales.links.map((l) => l.href)).toEqual(["/uk-short-let-rules#visitor-levy"]);
    expect(n.ni.cards[0]).toMatchObject(line("ni-certificate"));
  });
});

describe("Download all", () => {
  it("zip contents: the lead file of each published member, numbered in pack order; other PDFs numbered; editable files in editable/; drafts left out", () => {
    const { entries, soon } = zipEntries(pack(), published(), titles);
    expect(entries.filter((e) => e.root).map((e) => e.name)).toEqual([
      "01-uk-host-guidebook-v1-1.pdf",
      "02-uk-short-let-compliance-checklist-v1-0.pdf",
      "03-uk-safety-checklist-v1-0.pdf",
      "04-house-rules-template-v1-0.pdf",
      "05-welcome-book-template-v1-0.pdf",
      "06-guest-message-templates-v1-0.pdf",
      "07-check-in-check-out-guide-v1-0.pdf",
      "09-short-let-finance-sheet-v1-0.xlsx",
    ]);
    expect(entries.filter((e) => !e.root).map((e) => e.name)).toEqual(["editable/vaforbnb-uk-host-launch-plan-v1-1.docx", "editable/vaforbnb-uk-short-let-compliance-checklist-v1-0.docx", "editable/vaforbnb-house-rules-template-v1-0.docx", "editable/vaforbnb-guest-message-templates-v1-0.docx", "09-short-let-finance-sheet-quick-start-v1-0.pdf"]);
    expect(soon).toEqual([{ slug: "new-listing-launch-checklist", title: "New listing launch checklist" }]);
    expect(rootFile(published().find((m) => m.slug === "short-let-finance-sheet")!)!.contentType).toBe(XLSX);
  });
  it("a draft builds as v1.0 with no changelog; the zip has the plan, the files and a README listing them and what's coming soon", async () => {
    const store = new Map<string, Uint8Array>();
    const r = await runBuild(pack(), published(), deps(store));
    expect(r).toMatchObject({ changed: true, changelog: [] });
    expect(r.build).toMatchObject({ version: "1.0", published: false, zipName: "vaforbnb-new-host-starter-pack-v1-0.zip", planName: "vaforbnb-new-host-starter-pack-plan-v1-0.pdf" });
    const zip = store.get(r.build.zipKey)!;
    expect(readZipEntry(zip, PLAN_IN_ZIP)).not.toBeNull();
    for (const f of r.build.files) expect(new TextDecoder().decode(readZipEntry(zip, f.name)!)).toContain("bytes of k/");
    const readme = new TextDecoder().decode(readZipEntry(zip, "README.txt")!);
    for (const f of r.build.files) expect(readme).toContain(`${f.name}  ${f.title}, v${f.version}`);
    expect(readme).toContain("COMING SOON");
    expect(readme).toContain("- New listing launch checklist");
    expect(readme).toContain("https://www.vaforbnb.co.uk/free-resources/packs/new-host-pack");
  });
  it("cached: nothing changed, nothing rebuilt", async () => {
    const store = new Map<string, Uint8Array>();
    const first = await runBuild(pack("published"), published(), deps(store));
    store.clear();
    const again = await runBuild(pack("published", first.build, first.changelog), published(), deps(store, "2026-12-05"));
    expect(again.changed).toBe(false);
    expect(store.size).toBe(0);
    expect(again.build).toEqual(first.build);
  });
  it("versions: first publish v1.0 (first version); a member's new version v1.1; a member published v1.2; each with a changelog line", async () => {
    const store = new Map<string, Uint8Array>();
    const v10 = await runBuild(pack("published", null), published(), deps(store));
    expect(v10.build.version).toBe("1.0");
    expect(v10.changelog).toEqual([{ date: "2026-12-04", version: "1.0", note: "first version" }]);
    const updated = members("1.1").filter((m) => m.status === "published");
    const v11 = await runBuild(pack("published", v10.build, v10.changelog), updated, deps(store, "2027-01-12"));
    expect(v11.build.version).toBe("1.1");
    expect(v11.changelog[0]).toEqual({ date: "2027-01-12", version: "1.1", note: "House rules template updated to v1.1" });
    expect(v11.build.files.find((f) => f.slug === "house-rules-template" && f.root)!.name).toBe("04-house-rules-template-v1-1.pdf");
    const launch = res("new-listing-launch-checklist", "New listing launch checklist", "pdf", [file("n1", "PDF", "vaforbnb-new-listing-launch-checklist-v1-0.pdf", PDF)]);
    const v12 = await runBuild(pack("published", v11.build, v11.changelog), [...updated, launch], deps(store, "2027-02-01"));
    expect(v12.build.version).toBe("1.2");
    expect(v12.changelog[0].note).toBe("New listing launch checklist added");
    expect(v12.build.files.find((f) => f.root && f.slug === launch.slug)!.name).toBe("08-new-listing-launch-checklist-v1-0.pdf");
    expect(v12.build.soon).toEqual([]);
    expect(v12.changelog.map((c) => c.version)).toEqual(["1.2", "1.1", "1.0"]);
  });
  it("drafts never move the version; a card change changes the build", () => {
    expect(nextVersion(null, false, [], [], {})).toEqual({ version: "1.0", notes: [] });
    const { entries, soon } = zipEntries(pack(), published());
    expect(buildHash(pack(), entries, soon, "17 November 2026")).not.toBe(buildHash(pack(), entries, soon, "1 December 2026"));
  });
});

describe("the plan PDF", () => {
  it("exactly 2 pages: 13 tick-box steps with web addresses and a QR code; what's in the pack matches the zip; nation notes with Checked [date]", async () => {
    const store = new Map<string, Uint8Array>();
    const p = pack();
    const r = await runBuild(p, published(), deps(store));
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    const doc = planLayout(pdfMeasure(pdf), { pack: p, published: published(), titles, version: "1.0", updated: "4 December 2026", rulesChecked: "17 November 2026", site: "vaforbnb.co.uk", files: r.build.files, soon: r.build.soon });
    renderPdf(pdf, doc);
    expect(pdfPages(new Uint8Array(pdf.output("arraybuffer")))).toBe(2);
    const text = (i: number) => doc.pages[i].items.filter((x): x is Extract<Item, { k: "text" }> => x.k === "text").map((x) => x.text).join(" ");
    expect(text(0)).toContain("New host starter pack: your 4-week launch plan");
    for (const s of allSteps(p.content.plan!)) expect(text(0)).toContain(`${s.n}. ${s.title}`);
    expect(text(0)).toContain("vaforbnb.co.uk/free-tools/uk-short-let-compliance-checker");
    expect(text(0)).toContain("New listing launch checklist (coming soon)");
    expect(doc.pages[0].items.filter((x) => x.k === "qr")).toHaveLength(1);
    for (const f of r.build.files.filter((f) => f.root)) expect(text(1)).toContain(f.name);
    expect(text(1)).toContain("00-start-here-launch-plan.pdf");
    expect(text(1)).toContain("Coming soon: added once published");
    expect(text(1)).toContain("Checked 17 November 2026");
    expect(text(1).replace(/\s+/g, "")).toContain(findCard("ni-certificate")!.status.replace(/\s+/g, ""));
  });
});
