/** Free resources: pure logic (filters, search, badges, menu, links, validation, file versions). */
import {
  emptyContent,
  emptyPackContent,
  formatOrder,
  formats,
  hubPath,
  jobOrder,
  jobs,
  menuColumns,
  packPath,
  reservedSlugs,
  resourcePath,
  type FileVersion,
  type FormatKey,
  type JobKey,
  type MenuColumn,
  type Pack,
  type PackContent,
  type Resource,
  type ResourceContent,
  type ResourceSettings,
  type SheetCompare,
  type Upcoming,
} from "./types";

/* ---- Dates --------------------------------------------------------------------------- */

const DAY = 86_400_000;
const toDay = (iso: string) => Date.parse(`${iso.slice(0, 10)}T00:00:00Z`);
export const addDays = (iso: string, n: number) => new Date(toDay(iso) + n * DAY).toISOString().slice(0, 10);
export const daysBetween = (from: string, to: string) => Math.round((toDay(to) - toDay(from)) / DAY);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "Mar 2027" */
export const monthYear = (iso: string) => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
/** "14 Mar 2027" */
export const dayMonthYear = (iso: string) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;

/* ---- What the public can see --------------------------------------------------------- */

/** Only published resources and packs ever reach the menu, hub, packs or sitemap. */
export const isPublic = (x: { status: string }) => x.status === "published";

/** The current (newest, not archived) download for each format label, newest upload first. */
export function currentFiles(files: FileVersion[]): FileVersion[] {
  const out = new Map<string, FileVersion>();
  for (const f of [...files].filter((f) => f.kind === "file" && !f.archived).sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))) if (!out.has(f.formatLabel)) out.set(f.formatLabel, f);
  return [...out.values()];
}

/** The main download: the first current file whose label matches the format (PDF for checklists), else the newest. */
export function primaryFile(r: Pick<Resource, "files" | "format">): FileVersion | null {
  const cur = currentFiles(r.files);
  const want: Record<FormatKey, string[]> = { pdf: ["PDF"], guide: ["PDF"], template: ["Word", "DOCX", "PDF"], sheet: ["Excel", "XLSX", "Google Sheets"], pack: ["ZIP", "PDF"] };
  const byLabel = cur.find((f) => want[r.format].some((w) => f.formatLabel.toLowerCase() === w.toLowerCase()));
  // PDFs and guides: any PDF file leads (e.g. "PDF guidebook"), ahead of an editable extra.
  const pdf = r.format === "pdf" || r.format === "guide" ? cur.find((f) => f.contentType === "application/pdf") : undefined;
  // Spreadsheets: the workbook leads (e.g. "Excel workbook"), ahead of a PDF quick start.
  const xlsx = r.format === "sheet" ? cur.find((f) => f.contentType === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") : undefined;
  return byLabel ?? pdf ?? xlsx ?? cur[0] ?? null;
}

export const previews = (files: FileVersion[]) => files.filter((f) => f.kind === "preview" && !f.archived).sort((a, b) => a.sortOrder - b.sortOrder);

/** "4 pages" / "3 sheets", from the main file or the hand-typed count. */
export function countLabel(r: Pick<Resource, "files" | "format" | "content">): string | null {
  const n = primaryFile(r)?.pages ?? r.content.countOverride;
  if (!n) return null;
  const unit = formats[r.format].unit;
  return `${n} ${n === 1 ? unit.slice(0, -1) : unit}`;
}

export function fileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, "")} MB`;
}

/* ---- Badges ---------------------------------------------------------------------------- */

/** "New" until the stored date (set to publish date + the "New" badge days on first publish). */
export const isNew = (r: Pick<Resource, "newUntil" | "status">, today: string) => r.status === "published" && !!r.newUntil && today <= r.newUntil;

/** "Updated [Mon YYYY]" when the last update is within the window, after the first publish, and the resource isn't still "New". */
export function updatedBadge(r: Pick<Resource, "newUntil" | "status" | "lastUpdated" | "publishedAt">, today: string, windowDays: number): string | null {
  if (!r.lastUpdated || isNew(r, today)) return null;
  const age = daysBetween(r.lastUpdated, today);
  if (age < 0 || age > windowDays) return null;
  if (r.publishedAt && r.lastUpdated < r.publishedAt.slice(0, 10)) return null;
  return `Updated ${monthYear(r.lastUpdated)}`;
}

/* ---- Filters and search ---------------------------------------------------------------- */

export type Filters = { job: JobKey | null; format: FormatKey | null };

export const jobFromSlug = (s: string | null | undefined): JobKey | null => jobOrder.find((k) => jobs[k].slug === s || k === s) ?? null;
export const formatFromSlug = (s: string | null | undefined): FormatKey | null => formatOrder.find((k) => k === s) ?? null;

/** Reads ?job=stay-legal&format=pdf (unknown values are ignored). */
export function parseFilters(search: string | URLSearchParams): Filters {
  const p = typeof search === "string" ? new URLSearchParams(search) : search;
  return { job: jobFromSlug(p.get("job")), format: formatFromSlug(p.get("format")) };
}

/** "?job=stay-legal&format=pdf", or "" for no filters. */
export function filterQuery(f: Filters): string {
  const p = new URLSearchParams();
  if (f.job) p.set("job", jobs[f.job].slug);
  if (f.format) p.set("format", f.format);
  const s = p.toString();
  return s ? `?${s}` : "";
}

export const filterHref = (f: Filters) => `${hubPath}${filterQuery(f)}`;

export const applyFilters = <T extends Pick<Resource, "job" | "format">>(list: T[], f: Filters) => list.filter((r) => (!f.job || r.job === f.job) && (!f.format || r.format === f.format));

/** Search text for a resource: title, "for…" line, short answer, keywords, job and format names. */
export const searchText = (r: Pick<Resource, "title" | "job" | "format" | "content">) =>
  [r.title, r.content.forLine, r.content.shortAnswer, ...r.content.keywords, jobs[r.job].t, formats[r.format].label, formats[r.format].chip].join(" ").toLowerCase();

/** Every word of the query must appear (case ignored). */
export function matchesQuery(r: Pick<Resource, "title" | "job" | "format" | "content">, query: string): boolean {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const t = searchText(r);
  return words.every((w) => t.includes(w));
}

/** Counts for each job chip (with the format filter applied) and each format chip (with the job filter applied). */
export function filterCounts<T extends Pick<Resource, "job" | "format" | "title" | "content">>(list: T[], f: Filters, query = "") {
  const q = list.filter((r) => matchesQuery(r, query));
  const job = Object.fromEntries([["all", applyFilters(q, { ...f, job: null }).length], ...jobOrder.map((k) => [k, applyFilters(q, { ...f, job: k }).length])]) as Record<"all" | JobKey, number>;
  const format = Object.fromEntries(formatOrder.map((k) => [k, applyFilters(q, { ...f, format: k }).length])) as Record<FormatKey, number>;
  return { job, format };
}

/* ---- Menu -------------------------------------------------------------------------------- */

export type MenuItem = { kind: "resource" | "pack"; slug: string; title: string; forLine: string; chip: string; format: FormatKey; href: string; badge: string | null; comingSoon?: boolean };
export type MenuData = { columns: { key: MenuColumn; title: string; items: MenuItem[] }[] };

/** Published resources and packs that have a menu column, in the set order per column. */
export function buildMenu(resources: Resource[], packs: Pack[], settings: Pick<ResourceSettings, "updatedDays" | "showComingSoon">, today: string, upcoming: Upcoming[] = []): MenuData {
  const items: (MenuItem & { column: MenuColumn; order: number })[] = [
    ...resources
      .filter((r) => isPublic(r) && r.menuColumn)
      .map((r) => ({
        kind: "resource" as const,
        slug: r.slug,
        title: r.title,
        forLine: r.content.forLine,
        chip: formats[r.format].chip,
        format: r.format,
        href: resourcePath(r.slug),
        // The menu stays calm: only "New" (everyday resources show just "Free"); "Updated" shows on the cards and pages.
        badge: isNew(r, today) ? "New" : null,
        column: r.menuColumn!,
        order: r.menuOrder,
      })),
    ...packs
      .filter((p) => isPublic(p) && p.menuColumn)
      .map((p) => ({ kind: "pack" as const, slug: p.slug, title: p.content.menuLabel || p.title, forLine: p.content.forLine, chip: "Pack", format: "pack" as const, href: packPath(p.slug), badge: null, column: p.menuColumn!, order: p.menuOrder })),
    // Not published yet: shown (not linked) only while "Show coming soon" is on.
    ...(settings.showComingSoon ? upcoming : [])
      .filter((u) => u.menuColumn)
      .map((u) => ({ kind: u.kind, slug: u.slug, title: u.title, forLine: u.forLine, chip: u.kind === "pack" ? "Pack" : formats[u.format].chip, format: u.format, href: "", badge: null, comingSoon: true, column: u.menuColumn!, order: u.menuOrder })),
  ];
  return {
    columns: menuColumns.map((c) => ({
      ...c,
      items: items
        .filter((i) => i.column === c.key)
        .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
        .map((i): MenuItem => ({ kind: i.kind, slug: i.slug, title: i.title, forLine: i.forLine, chip: i.chip, format: i.format, href: i.href, badge: i.badge, ...(i.comingSoon ? { comingSoon: true } : {}) })),
    })),
  };
}

/** Link settings for a menu resource link: a new tab (with safe settings and accessible text) when the setting is on. */
export function menuLinkProps(title: string, newTab: boolean): { target?: "_blank"; rel?: string; "aria-label"?: string } {
  return newTab ? { target: "_blank", rel: "noopener noreferrer", "aria-label": `${title}, opens in a new tab` } : {};
}

/* ---- Validation ---------------------------------------------------------------------------- */

export const slugOk = (s: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) && s.length <= 80;

export type Problems = Record<string, string>;

/** Checks for saving any draft (slug, title). */
export function draftProblems(r: Pick<Resource, "slug" | "title">, others: Pick<Resource, "slug" | "id">[] = [], id?: string): Problems {
  const p: Problems = {};
  if (!r.title.trim()) p.title = "Add a title.";
  if (!slugOk(r.slug)) p.slug = "Use lower-case letters, numbers and single hyphens.";
  else if (reservedSlugs.includes(r.slug)) p.slug = `“${r.slug}” is used by another page. Choose another slug.`;
  else if (others.some((o) => o.slug === r.slug && o.id !== id)) p.slug = "Another resource already uses this slug.";
  return p;
}

/** Publishing needs: title, short answer, "for…" line, job, format, at least one current file, and the SEO title and description. */
export function publishProblems(r: Pick<Resource, "slug" | "title" | "job" | "format" | "content" | "files">, others: Pick<Resource, "slug" | "id">[] = [], id?: string): Problems {
  const p = draftProblems(r, others, id);
  if (!r.content.shortAnswer.trim()) p.shortAnswer = "Add the short answer.";
  if (!r.content.forLine.trim()) p.forLine = "Add the one-line “for…” description.";
  if (!jobOrder.includes(r.job)) p.job = "Choose a job.";
  if (!formatOrder.includes(r.format)) p.format = "Choose a format.";
  if (!currentFiles(r.files).length) p.files = "Upload at least one file.";
  if (!r.content.seoTitle.trim()) p.seoTitle = "Add the SEO title.";
  if (!r.content.seoDescription.trim()) p.seoDescription = "Add the meta description.";
  for (const s of r.content.sources) if (s.url && !/^https:\/\//.test(s.url)) p.sources = "Source links must start https:// (or leave the link empty for a text-only source).";
  if (r.content.verify.length) p.verify = `Confirm the ${r.content.verify.length} VERIFY ${r.content.verify.length === 1 ? "item" : "items"} first, then clear the list.`;
  return p;
}

export function packProblems(p: Pick<Pack, "slug" | "title" | "content">, publish: boolean, resources: Pick<Resource, "slug" | "status">[]): Problems {
  const out: Problems = {};
  if (!p.title.trim()) out.title = "Add a title.";
  if (!slugOk(p.slug)) out.slug = "Use lower-case letters, numbers and single hyphens.";
  if (publish) {
    if (!p.content.description.trim()) out.description = "Add a description.";
    if (!p.content.resources.length) out.resources = "Add at least one resource.";
    if (!p.content.resources.some((s) => resources.find((r) => r.slug === s && isPublic(r)))) out.resources = "Publish at least one of its resources first.";
    if (!p.content.seoTitle.trim()) out.seoTitle = "Add the SEO title.";
    if (!p.content.seoDescription.trim()) out.seoDescription = "Add the meta description.";
  }
  return out;
}

/** What a resource looks like once published: first publish sets the publish date and the "New" end date. */
export function publish<T extends Pick<Resource, "publishedAt" | "newUntil" | "lastUpdated" | "status">>(r: T, now: string, newDays: number): T {
  const day = now.slice(0, 10);
  return { ...r, status: "published", publishedAt: r.publishedAt ?? now, newUntil: r.publishedAt ? r.newUntil : addDays(day, newDays), lastUpdated: r.lastUpdated ?? day };
}

/* ---- File versions ----------------------------------------------------------------------------- */

/** "1.0" → "1.1"; nothing yet → "1.0". */
export function nextVersion(files: FileVersion[], formatLabel: string): string {
  const v = files
    .filter((f) => f.kind === "file" && f.formatLabel === formatLabel)
    .map((f) => f.version.split(".").map(Number))
    .filter((a) => a.every(Number.isFinite))
    .sort((a, b) => b[0] - a[0] || (b[1] ?? 0) - (a[1] ?? 0))[0];
  return v ? `${v[0]}.${(v[1] ?? 0) + 1}` : "1.0";
}

export const extFor = (filename: string) => (/\.([a-z0-9]{1,6})$/i.exec(filename)?.[1] ?? "bin").toLowerCase();

/** "vaforbnb-cleaning-checklist-v1-2.pdf" */
export const downloadName = (slug: string, version: string, ext: string) => `vaforbnb-${slug}-v${version.replace(/[^0-9]+/g, "-")}.${ext}`;

/**
 * A new file version: older files with the same label are archived, "last
 * updated" moves to today and the changelog gets the note.
 */
export function addFileVersion(r: Pick<Resource, "files" | "content" | "lastUpdated">, file: FileVersion, note: string, today: string): { files: FileVersion[]; content: ResourceContent; lastUpdated: string } {
  const files = [...r.files.map((f) => (f.kind === "file" && f.formatLabel === file.formatLabel && !f.archived ? { ...f, archived: true } : f)), file];
  const content = { ...r.content, changelog: [{ date: today, version: file.version, note: note.trim() }, ...r.content.changelog] };
  return { files, content, lastUpdated: today };
}

/* ---- Cleaning stored values (never trust the browser or the database blindly) ------------------ */

const s = (v: unknown, max = 2000) => (typeof v === "string" ? v.slice(0, max) : "");
const list = (v: unknown, max = 40, len = 600) => (Array.isArray(v) ? v.filter((x) => typeof x === "string").map((x) => (x as string).slice(0, len)).slice(0, max) : []);

export function cleanContent(x: unknown): ResourceContent {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  const d = emptyContent();
  const pairs = <K extends string>(v: unknown, keys: [K, K], max = 30) =>
    (Array.isArray(v) ? v : [])
      .filter((p) => p && typeof p === "object")
      .map((p) => Object.fromEntries(keys.map((k) => [k, s((p as Record<string, unknown>)[k], 1500).trim()])) as Record<K, string>)
      .filter((p) => keys.some((k) => p[k]))
      .slice(0, max);
  const count = Number(o.countOverride);
  return {
    ...d,
    h1: s(o.h1, 200),
    shortAnswer: s(o.shortAnswer, 800),
    forLine: s(o.forLine, 160),
    keywords: list(o.keywords, 30, 60),
    inside: list(o.inside),
    howTo: list(o.howTo),
    whoFor: list(o.whoFor, 10, 40),
    relatedTool: s(o.relatedTool, 80) || null,
    relatedResources: list(o.relatedResources, 4, 80),
    relatedService: s(o.relatedService, 40) || null,
    sources: pairs(o.sources, ["title", "url"], 60).filter((x) => x.title),
    // (a source with an empty link is shown as text)
    rulesAnchors: pairs(o.rulesAnchors, ["label", "anchor"], 60),
    faq: pairs(o.faq, ["q", "a"], 12),
    disclaimer: s(o.disclaimer, 600),
    changelog: (Array.isArray(o.changelog) ? o.changelog : [])
      .filter((c) => c && typeof c === "object")
      .map((c) => ({ date: s((c as Record<string, unknown>).date, 10), version: s((c as Record<string, unknown>).version, 12), note: s((c as Record<string, unknown>).note, 300) }))
      .filter((c) => /^\d{4}-\d{2}-\d{2}$/.test(c.date))
      .slice(0, 200),
    seoTitle: s(o.seoTitle, 120),
    seoDescription: s(o.seoDescription, 320),
    countOverride: Number.isInteger(count) && count > 0 && count < 1000 ? count : null,
    alsoTools: list(o.alsoTools, 5, 80),
    serviceLine: s(o.serviceLine, 160),
    nationNotes: (Array.isArray(o.nationNotes) ? o.nationNotes : [])
      .filter((n) => n && typeof n === "object")
      .map((n) => ({ nation: s((n as Record<string, unknown>).nation, 40).trim(), note: s((n as Record<string, unknown>).note, 600).trim(), anchor: s((n as Record<string, unknown>).anchor, 60).trim().replace(/^#/, "") }))
      .filter((n) => n.nation || n.note)
      .slice(0, 6),
    verify: list(o.verify, 30, 300).map((v) => v.trim()).filter(Boolean),
    notes: (Array.isArray(o.notes) ? o.notes : [])
      .filter((n) => n && typeof n === "object")
      .map((n) => ({ text: s((n as Record<string, unknown>).text, 400).trim(), linkText: s((n as Record<string, unknown>).linkText, 80).trim(), href: s((n as Record<string, unknown>).href, 200).trim() }))
      .filter((n) => n.text)
      .map((n) => (/^\/[a-z0-9/#?=&-]*$/i.test(n.href) && n.linkText && n.text.includes(n.linkText) ? n : { ...n, linkText: "", href: "" }))
      .slice(0, 4),
    rulesSnapshot: (Array.isArray(o.rulesSnapshot) ? o.rulesSnapshot : [])
      .filter((x) => x && typeof x === "object")
      .map((x) => ({ anchor: s((x as Record<string, unknown>).anchor, 60), hash: s((x as Record<string, unknown>).hash, 16) }))
      .filter((x) => x.anchor && x.hash)
      .slice(0, 80),
    linkedSnapshot: (Array.isArray(o.linkedSnapshot) ? o.linkedSnapshot : [])
      .filter((x) => x && typeof x === "object")
      .map((x) => ({ key: s((x as Record<string, unknown>).key, 80), label: s((x as Record<string, unknown>).label, 120), hash: s((x as Record<string, unknown>).hash, 16) }))
      .filter((x) => x.key && x.hash)
      .slice(0, 10),
    showRulesDate: o.showRulesDate === true,
    ...(list(o.spreadsheetWorksIn, 6, 40).length ? { spreadsheetWorksIn: list(o.spreadsheetWorksIn, 6, 40) } : {}),
    templates: cleanTemplates(o.templates),
    guide: cleanGuide(o.guide),
    sheet: cleanSheet(o.sheet),
    pack: cleanResourcePack(o.pack),
  };
}

/** A pack-format resource's own block (see ResourcePack). */
export function cleanResourcePack(x: unknown): ResourceContent["pack"] {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  const base = cleanPackContent({ plan: o.plan, nations: o.nations });
  const items = (Array.isArray(o.items) ? o.items : [])
    .filter((i) => i && typeof i === "object")
    .map((i) => {
      const r = i as Record<string, unknown>;
      return { key: str(r.key, 4).replace(/[^a-z0-9]/g, ""), title: str(r.title, 120), what: str(r.what, 300), files: list(r.files, 4, 40) };
    })
    .filter((i) => i.key && i.title)
    .slice(0, 20);
  return { counts: str(o.counts, 80), warning: str(o.warning, 400), fitsTitle: str(o.fitsTitle, 120), fits: str(o.fits, 900), plan: base.plan, nations: base.nations, items, ...(str(o.planTitle, 120) ? { planTitle: str(o.planTitle, 120) } : {}), ...(str(o.pickerHint, 300) ? { pickerHint: str(o.pickerHint, 300) } : {}) };
}

/** A spreadsheet resource's page blocks (see SheetBlock). */
export function cleanSheet(x: unknown): ResourceContent["sheet"] {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  const tabs = (Array.isArray(o.tabs) ? o.tabs : [])
    .filter((t) => t && typeof t === "object")
    .map((t) => {
      const r = t as Record<string, unknown>;
      const kind = r.kind === "read" || r.kind === "fill" || r.kind === "auto" || r.kind === "edit" ? r.kind : "fill";
      return { name: str(r.name, 60), job: str(r.job, 300), kind, image: str(r.image, 120).replace(/[^a-z0-9._-]/gi, "") } as const;
    })
    .filter((t) => t.name)
    .slice(0, 16);
  return {
    takeaways: list(o.takeaways, 8, 300),
    worksIn: list(o.worksIn, 6, 40),
    tabs: tabs.map((t) => ({ ...t })),
    steps: list(o.steps, 10, 400),
    numbers: (Array.isArray(o.numbers) ? o.numbers : []).map((row) => list(row, 3, 300)).filter((r) => r.length === 3 && r[0]).slice(0, 20),
    extrasTitle: str(o.extrasTitle, 120),
    extras: list(o.extras, 12, 200),
    heroImage: str(o.heroImage, 120).replace(/[^a-z0-9._-]/gi, ""),
    dataNote: str(o.dataNote, 200),
    quickCheck: o.quickCheck === true,
    ...(cleanCompare(o.compare) ? { compare: cleanCompare(o.compare) } : {}),
    ...(o.intervals === true ? { intervals: true } : {}),
    ...(typeof o.numbersNote === "string" && o.numbersNote ? { numbersNote: o.numbersNote.slice(0, 200) } : {}),
  };
}

function cleanCompare(x: unknown): SheetCompare | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  const columns = list(o.columns, 4, 60);
  const rows = (Array.isArray(o.rows) ? o.rows : []).map((r) => list(r, 4, 300)).filter((r) => r.length === columns.length && r[0]).slice(0, 6);
  return columns.length && rows.length ? { title: str(o.title, 120), columns, rows, note: str(o.note, 300) } : null;
}

const guideKinds = ["text", "steps", "tip", "compare", "problems", "dodont", "plan", "checklist", "callout", "templates", "rule", "link", "list", "links", "rules", "rulecards", "service"] as const;

/** A guide article: key takeaways and sections of blocks (see GuideItem). */
export function cleanGuide(x: unknown): ResourceContent["guide"] {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  const sections = (Array.isArray(o.sections) ? o.sections : [])
    .filter((s) => s && typeof s === "object")
    .map((s) => {
      const r = s as Record<string, unknown>;
      return {
        id: str(r.id, 60).replace(/[^a-z0-9-]/g, ""),
        title: str(r.title, 160),
        lead: str(r.lead, 300),
        items: (Array.isArray(r.items) ? r.items : [])
          .filter((i) => i && typeof i === "object")
          .map((i) => {
            const g = i as Record<string, unknown>;
            const k = guideKinds.includes(g.k as (typeof guideKinds)[number]) ? (g.k as (typeof guideKinds)[number]) : "text";
            const href = str(g.href, 300);
            return {
              k,
              text: str(g.text, 2000),
              title: str(g.title, 160),
              items: list(g.items, 20, 600),
              extra: list(g.extra, 20, 600),
              columns: list(g.columns, 6, 80),
              rows: (Array.isArray(g.rows) ? g.rows : []).map((row) => list(row, 6, 600)).slice(0, 20),
              numbered: g.numbered === true,
              resource: str(g.resource, 80),
              refs: list(g.refs, 12, 80),
              label: str(g.label, 160),
              href: /^(\/[a-z0-9/#?=&_-]*|https:\/\/\S+)$/i.test(href) ? href : "",
            };
          })
          .slice(0, 30),
      };
    })
    .filter((s) => s.id && s.title)
    .slice(0, 20);
  if (!sections.length) return null;
  return { takeaways: list(o.takeaways, 8, 300), sections, journey: o.journey === true, progress: o.progress === true, unit: str(o.unit, 20) || "section" };
}

export function cleanPackContent(x: unknown): PackContent {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  const obj = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : null);
  const plan = obj(o.plan);
  const kinds = ["read", "tool", "resource"] as const;
  const nationKeys = ["england", "london", "scotland", "wales", "ni"] as const;
  const href = (v: unknown) => {
    const h = s(v, 300);
    return /^(\/[a-z0-9/#?=&_-]*|https:\/\/\S+|brand:freeAudit|brand:bookCall)$/i.test(h) ? h : "";
  };
  const sl = obj(o.serviceLine);
  const b = obj(o.build);
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0);
  return {
    ...emptyPackContent(),
    menuLabel: s(o.menuLabel, 80),
    description: s(o.description, 800),
    forLine: s(o.forLine, 160),
    whoFor: list(o.whoFor, 10, 40),
    resources: list(o.resources, 40, 80),
    relatedTools: list(o.relatedTools, 6, 80),
    seoTitle: s(o.seoTitle, 120),
    seoDescription: s(o.seoDescription, 320),
    h1: s(o.h1, 160),
    shortAnswer: s(o.shortAnswer, 600),
    whoForLine: s(o.whoForLine, 300),
    keywords: list(o.keywords, 30, 60),
    fileBase: s(o.fileBase, 60).replace(/[^a-z0-9-]/g, ""),
    plan: plan
      ? {
          intro: s(plan.intro, 300),
          doneText: s(plan.doneText, 300),
          stages: (Array.isArray(plan.stages) ? plan.stages : [])
            .map((st) => obj(st))
            .filter((st): st is Record<string, unknown> => !!st)
            .map((st) => ({
              title: s(st.title, 120),
              steps: (Array.isArray(st.steps) ? st.steps : [])
                .map((x) => obj(x))
                .filter((x): x is Record<string, unknown> => !!x)
                .map((x) => {
                  const fb = obj(x.fallback);
                  return {
                    title: s(x.title, 160),
                    why: s(x.why, 300),
                    kind: kinds.includes(x.kind as (typeof kinds)[number]) ? (x.kind as (typeof kinds)[number]) : "resource",
                    refs: list(x.refs, 4, 120).filter((r) => /^(resource|tool|item):[a-z0-9-]+$/.test(r)),
                    labels: list(x.labels, 4, 60),
                    time: s(x.time, 120),
                    fallback: fb && s(fb.label, 160) && href(fb.href) ? { label: s(fb.label, 160), href: href(fb.href) } : null,
                    nationNote: x.nationNote === true,
                  };
                })
                .filter((x) => x.title)
                .slice(0, 20),
            }))
            .filter((st) => st.title && st.steps.length)
            .slice(0, 8),
        }
      : null,
    nations: (Array.isArray(o.nations) ? o.nations : [])
      .map((n) => obj(n))
      .filter((n): n is Record<string, unknown> => !!n && nationKeys.includes(n.key as (typeof nationKeys)[number]))
      .map((n) => ({
        key: n.key as (typeof nationKeys)[number],
        label: s(n.label, 40),
        cards: list(n.cards, 6, 60),
        brief: list(n.brief, 6, 60),
        links: list(n.links, 6, 60),
        tools: list(n.tools, 4, 80),
        extra: (Array.isArray(n.extra) ? n.extra : [])
          .map((e) => obj(e))
          .filter((e): e is Record<string, unknown> => !!e)
          .map((e) => ({ text: s(e.text, 400), source: s(e.source, 200), href: href(e.href) }))
          .filter((e) => e.text && e.source)
          .slice(0, 4),
        external: (Array.isArray(n.external) ? n.external : [])
          .map((e) => obj(e))
          .filter((e): e is Record<string, unknown> => !!e)
          .map((e) => ({ label: s(e.label, 160), href: href(e.href) }))
          .filter((e) => e.label && e.href.startsWith("https://"))
          .slice(0, 4),
      })),
    howTo: list(o.howTo, 6, 400),
    faq: (Array.isArray(o.faq) ? o.faq : [])
      .map((f) => obj(f))
      .filter((f): f is Record<string, unknown> => !!f)
      .map((f) => ({ q: s(f.q, 300).trim(), a: s(f.a, 1500).trim() }))
      .filter((f) => f.q && f.a)
      .slice(0, 12),
    serviceLine: sl && s(sl.text, 200) && s(sl.linkText, 120) && href(sl.href) && s(sl.text, 200).includes(s(sl.linkText, 120)) ? { text: s(sl.text, 200), linkText: s(sl.linkText, 120), href: href(sl.href) } : null,
    disclaimer: s(o.disclaimer, 600),
    changelog: (Array.isArray(o.changelog) ? o.changelog : [])
      .map((c) => obj(c))
      .filter((c): c is Record<string, unknown> => !!c)
      .map((c) => ({ date: s(c.date, 10), version: s(c.version, 12), note: s(c.note, 300) }))
      .filter((c) => /^\d{4}-\d{2}-\d{2}$/.test(c.date))
      .slice(0, 200),
    preview: (() => {
      const pv = obj(o.preview);
      const src = pv ? s(pv.src, 200) : "";
      return pv && /^\/images\/[a-z0-9/_-]+\.(png|jpg|webp)$/.test(src) && s(pv.alt, 200) ? { src, alt: s(pv.alt, 200) } : null;
    })(),
    build:
      b && s(b.zipKey, 300) && s(b.version, 12)
        ? {
            version: s(b.version, 12),
            hash: s(b.hash, 40),
            builtAt: s(b.builtAt, 40),
            published: b.published === true,
            zipKey: s(b.zipKey, 300),
            zipName: s(b.zipName, 160),
            zipSize: num(b.zipSize),
            planKey: s(b.planKey, 300),
            planName: s(b.planName, 160),
            planSize: num(b.planSize),
            files: (Array.isArray(b.files) ? b.files : [])
              .map((f) => obj(f))
              .filter((f): f is Record<string, unknown> => !!f)
              .map((f) => ({ name: s(f.name, 200), slug: s(f.slug, 80), title: s(f.title, 160), version: s(f.version, 12), size: num(f.size), root: f.root === true }))
              .slice(0, 100),
            soon: (Array.isArray(b.soon) ? b.soon : [])
              .map((f) => obj(f))
              .filter((f): f is Record<string, unknown> => !!f)
              .map((f) => ({ slug: s(f.slug, 80), title: s(f.title, 160) }))
              .slice(0, 40),
          }
        : null,
  };
}

/** SEO field lengths shown under the fields. */
export const seoLimits = { title: 60, description: 160 };

/** Stored settings merged over the defaults, with every value checked. */
export function cleanSettings(x: unknown, d: ResourceSettings): ResourceSettings {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  const bool = (k: keyof ResourceSettings) => (typeof o[k] === "boolean" ? (o[k] as boolean) : (d[k] as boolean));
  const days = (k: "newDays" | "updatedDays") => {
    const n = Number(o[k]);
    return Number.isInteger(n) && n >= 0 && n <= 365 ? n : d[k];
  };
  const text = (v: unknown, def: string, max = 400) => (typeof v === "string" && v.trim() ? v.slice(0, max) : def);
  const hero = (o.hero && typeof o.hero === "object" ? o.hero : {}) as Record<string, unknown>;
  const jp = (o.jobPages && typeof o.jobPages === "object" ? o.jobPages : {}) as Record<string, Record<string, unknown> | undefined>;
  const faq = Array.isArray(o.faq) ? cleanContent({ faq: o.faq }).faq : d.faq;
  return {
    sectionLive: bool("sectionLive"),
    menuNewTab: bool("menuNewTab"),
    newDays: days("newDays"),
    updatedDays: days("updatedDays"),
    bandLeft: text(o.bandLeft, d.bandLeft, 200),
    bandRight: text(o.bandRight, d.bandRight, 200),
    popularTools: Array.isArray(o.popularTools) ? list(o.popularTools, 6, 80) : d.popularTools,
    pairTools: Array.isArray(o.pairTools) ? list(o.pairTools, 4, 80) : d.pairTools,
    hero: { h1: text(hero.h1, d.hero.h1, 120), answer: text(hero.answer, d.hero.answer, 600), searchPlaceholder: text(hero.searchPlaceholder, d.hero.searchPlaceholder, 120) },
    faq: faq.length ? faq : d.faq,
    showComingSoon: bool("showComingSoon"),
    emailToMe: bool("emailToMe"),
    updatesSignup: bool("updatesSignup"),
    jobPages: Object.fromEntries(jobOrder.map((k) => [k, { title: text(jp[k]?.title, d.jobPages[k].title, 120), intro: text(jp[k]?.intro, d.jobPages[k].intro, 600) }])) as ResourceSettings["jobPages"],
  };
}

/** The packs a resource belongs to, and the published resources of a pack in order. */
export const packResources = <T extends Pick<Resource, "slug" | "status">>(p: Pick<Pack, "content">, all: T[]) => p.content.resources.map((s) => all.find((r) => r.slug === s && isPublic(r))).filter((r): r is T => !!r);

/** What visitors may see: no storage keys, no admin emails, no archived files, no download counts. */
export function publicResource(r: Resource): Resource {
  return { ...r, downloads: 0, createdBy: "", updatedBy: "", content: { ...r.content, verify: [] }, files: r.files.filter((f) => !f.archived).map((f) => ({ ...f, key: "", uploadedBy: "" })) };
}
/** Storage keys stay on the server: the routes read the build from the database. */
export const publicPack = (p: Pack): Pack => ({ ...p, downloads: 0, createdBy: "", updatedBy: "", content: { ...p.content, build: p.content.build ? { ...p.content.build, zipKey: "", planKey: "" } : null } });

/** The only thing a download records: one more for this resource (or pack). No IP, email or time per download. */
export const downloadIncrement = (current: number) => current + 1;

/** What a card needs (hub grid, related resources, packs, job pages). */
export type CardData = {
  slug: string;
  title: string;
  forLine: string;
  job: JobKey;
  format: FormatKey;
  count: string | null;
  updated: string | null;
  isNew: boolean;
  featured: boolean;
  keywords: string[];
  shortAnswer: string;
  href: string;
  preview: { src: string; width: number; height: number; alt: string } | null;
  /** Not published yet: shown, not linked. */
  comingSoon?: boolean;
};

/** A "Coming soon" card for a resource that isn't published yet. */
export const upcomingCard = (u: Upcoming): CardData => ({
  slug: u.slug,
  title: u.title,
  forLine: u.forLine,
  job: u.job ?? "time",
  format: u.format,
  count: null,
  updated: null,
  isNew: false,
  featured: false,
  keywords: [],
  shortAnswer: "",
  href: "",
  preview: null,
  comingSoon: true,
});

export function toCard(r: Resource, today: string): CardData {
  const p = previews(r.files)[0];
  return {
    slug: r.slug,
    title: r.title,
    forLine: r.content.forLine,
    job: r.job,
    format: r.format,
    count: countLabel(r),
    updated: r.lastUpdated ? `Updated ${monthYear(r.lastUpdated)}` : null,
    isNew: isNew(r, today),
    featured: r.featured,
    keywords: r.content.keywords,
    shortAnswer: r.content.shortAnswer,
    href: resourcePath(r.slug),
    preview: p ? { src: `${resourcePath(r.slug)}/preview/${p.id}`, width: p.width ?? 1240, height: p.height ?? 1754, alt: p.alt ?? `${r.title}: first page` } : null,
  };
}

/** Search and filter over cards (same rules as resources). */
export const cardMatches = (c: CardData, query: string) => matchesQuery({ title: c.title, job: c.job, format: c.format, content: { ...emptyContent(), forLine: c.forLine, shortAnswer: c.shortAnswer, keywords: c.keywords } }, query);

/** Chip counts over cards: each job chip with the format filter applied, each format chip with the job filter applied. */
export function cardCounts(cards: CardData[], f: Filters, query = "") {
  const q = cards.filter((c) => cardMatches(c, query));
  const job = Object.fromEntries([["all", applyFilters(q, { ...f, job: null }).length], ...jobOrder.map((k) => [k, applyFilters(q, { ...f, job: k }).length])]) as Record<"all" | JobKey, number>;
  const format = Object.fromEntries(formatOrder.map((k) => [k, applyFilters(q, { ...f, format: k }).length])) as Record<FormatKey, number>;
  return { job, format };
}

/** Template blocks from the database or the admin editor, checked field by field. */
export function cleanTemplates(x: unknown): ResourceContent["templates"] {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  const messages = (Array.isArray(o.messages) ? o.messages : [])
    .filter((m) => m && typeof m === "object")
    .map((m) => {
      const r = m as Record<string, unknown>;
      return {
        kind: r.kind === "reply" ? ("reply" as const) : r.kind === "version" ? ("version" as const) : r.kind === "section" ? ("section" as const) : ("message" as const),
        number: Number.isInteger(r.number) ? (r.number as number) : 0,
        title: str(r.title, 160),
        when: str(r.when, 200),
        timeline: str(r.timeline, 60),
        order: Number.isFinite(r.order) ? (r.order as number) : 0,
        purpose: str(r.purpose, 400),
        subject: str(r.subject, 200),
        important: str(r.important, 600),
        text: str(r.text, 8000),
        tip: str(r.tip, 600),
      };
    })
    .filter((m) => m.title && m.text)
    .slice(0, 40);
  if (!messages.length) return null;
  const extras = (v: unknown) =>
    (Array.isArray(v) ? v : [])
      .filter((e) => e && typeof e === "object")
      .map((e) => {
        const r = e as Record<string, unknown>;
        const kind: "table" | "list" | "numbered" | "example" | "questions" = r.kind === "list" || r.kind === "numbered" || r.kind === "example" || r.kind === "questions" ? r.kind : "table";
        return {
          kind,
          title: str(r.title, 160),
          intro: str(r.intro, 600),
          columns: list(r.columns, 6, 80),
          rows: (Array.isArray(r.rows) ? r.rows : []).map((row) => list(row, 6, 400)).slice(0, 30),
          items: list(r.items, 20, 400),
          note: str(r.note, 400),
          label: str(r.label, 80),
          text: str(r.text, 3000),
        };
      })
      .filter((e) => e.title)
      .slice(0, 10);
  const b = o.banner && typeof o.banner === "object" ? (o.banner as Record<string, unknown>) : null;
  return {
    cardsTitle: str(o.cardsTitle, 120),
    banner: b && str(b.text, 800) && /^\d{4}-\d{2}-\d{2}$/.test(str(b.until, 10)) ? { text: str(b.text, 800), until: str(b.until, 10) } : null,
    before: extras(o.before),
    after: extras(o.after),
    messages,
    placeholders: (Array.isArray(o.placeholders) ? o.placeholders : [])
      .filter((p) => p && typeof p === "object")
      .map((p) => ({ placeholder: str((p as Record<string, unknown>).placeholder, 160), meaning: str((p as Record<string, unknown>).meaning, 400) }))
      .filter((p) => p.placeholder)
      .slice(0, 60),
    beforeList: list(o.beforeList, 20, 400),
    fillFields: list(o.fillFields, 12, 60),
    emergency: o.emergency && typeof o.emergency === "object" && Number.isInteger((o.emergency as Record<string, unknown>).section) ? { section: (o.emergency as { section: number }).section } : null,
  };
}
