/**
 * A pack's "Download all": one zip of the latest published files of its
 * members, plus the launch plan PDF and a README. The build is cached in
 * storage and only rebuilt when what goes in changes (a member's new
 * version, a member published, the plan or its Rules Hub lines). Each change
 * to a published pack moves it on one minor version, with a changelog line.
 *
 * No server-only imports: the site and the apply script both run it, passing
 * in how to read and store files.
 */
import { fnv } from "../rulesLink";
import { currentFiles, primaryFile } from "../logic";
import { makeZip } from "../zip";
import type { ChangeEntry, FileVersion, Pack, PackBuild, PackBuildFile, Resource } from "../types";
import { nationNote } from "./plan";

const vtag = (v: string) => `v${v.replace(/\./g, "-")}`;
export const zipName = (base: string, version: string) => `vaforbnb-${base}-${vtag(version)}.zip`;
export const planName = (base: string, version: string) => `vaforbnb-${base}-plan-${vtag(version)}.pdf`;
export const PLAN_IN_ZIP = "00-start-here-launch-plan.pdf";
const pad = (n: number) => String(n).padStart(2, "0");

/** The file a member leads with in the zip: a spreadsheet's workbook, otherwise its PDF (else its main file). */
export function rootFile(r: Pick<Resource, "files" | "format">): FileVersion | null {
  // Spreadsheets lead with the workbook; a pack-format member with its own zip ("Download all").
  if (r.format === "sheet" || r.format === "pack") return primaryFile(r);
  return currentFiles(r.files).find((f) => f.contentType === "application/pdf") ?? primaryFile(r);
}

export type ZipEntry = PackBuildFile & { key: string; fileId: string };

/** What goes in the zip, in pack order: "NN-name" for each member's lead file and other PDFs, editable/ for the rest. */
export function zipEntries(pack: Pick<Pack, "content">, published: Resource[], titles: Record<string, string> = {}): { entries: ZipEntry[]; soon: { slug: string; title: string }[] } {
  const entries: ZipEntry[] = [];
  const soon: { slug: string; title: string }[] = [];
  pack.content.resources.forEach((slug, i) => {
    const r = published.find((x) => x.slug === slug && x.status === "published");
    const root = r ? rootFile(r) : null;
    if (!r || !root) {
      soon.push({ slug, title: r?.title ?? titles[slug] ?? slug });
      return;
    }
    const nn = pad(i + 1);
    const strip = (n: string) => n.replace(/^vaforbnb-/, "");
    // A pack-format member (e.g. the Fire safety pack) goes in as its own zip only: its items are all inside it.
    const rest = r.format === "pack" && root.contentType === "application/zip" ? [] : currentFiles(r.files).filter((f) => f.id !== root.id);
    for (const f of [root, ...rest]) {
      const isRoot = f.id === root.id;
      const name = isRoot || f.contentType === "application/pdf" ? `${nn}-${strip(f.filename)}` : `editable/${f.filename}`;
      entries.push({ name, slug, title: r.title, version: f.version, size: f.size, root: isRoot, key: f.key, fileId: f.id });
    }
  });
  return { entries, soon };
}

/** Everything that changes the zip or the plan PDF (never the pack's own version). */
export function buildHash(pack: Pick<Pack, "content" | "title">, entries: ZipEntry[], soon: { slug: string }[], rulesChecked: string): string {
  const nations = pack.content.nations.map((n) => nationNote(n));
  return fnv(JSON.stringify([pack.title, entries.map((e) => [e.name, e.fileId, e.version]), soon.map((s) => s.slug), pack.content.plan, nations, rulesChecked]));
}

const minorUp = (v: string) => {
  const [a, b] = v.split(".").map((x) => Number(x) || 0);
  return `${a || 1}.${b + 1}`;
};

/**
 * The next build's version and changelog lines. Drafts stay v1.0 with no lines. A published pack's first build is
 * v1.0 ("first version"); after that, each change moves it on one minor version with a line per change.
 */
export function nextVersion(prev: PackBuild | null, published: boolean, files: PackBuildFile[], soon: { slug: string; title: string }[], titles: Record<string, string>): { version: string; notes: string[] } {
  if (!published) return { version: "1.0", notes: [] };
  if (!prev || !prev.published) return { version: "1.0", notes: ["first version"] };
  const lead = (list: PackBuildFile[]) => new Map(list.filter((f) => f.root).map((f) => [f.slug, f]));
  const before = lead(prev.files);
  const after = lead(files);
  const notes: string[] = [];
  for (const [slug, f] of after) {
    const b = before.get(slug);
    if (!b) notes.push(`${f.title} added`);
    else if (b.version !== f.version) notes.push(`${f.title} updated to v${f.version}`);
  }
  for (const [slug, b] of before) if (!after.has(slug)) notes.push(`${titles[slug] ?? b.title} removed${soon.some((s) => s.slug === slug) ? " (no longer published)" : ""}`);
  if (!notes.length) notes.push("Launch plan updated");
  return { version: minorUp(prev.version), notes };
}

export function readme(o: { title: string; version: string; date: string; pageUrl: string; files: PackBuildFile[]; soon: { title: string }[]; plan?: boolean }): string {
  const lines = [
    `${o.title} · v${o.version} · ${o.date}`,
    "From VA for BnB. Free to use for your own properties. Please don't resell.",
    "",
    `The pack page, with the launch plan and every resource: ${o.pageUrl}`,
    "",
    "WHAT'S IN THIS FOLDER",
    ...(o.plan === false ? [] : [`${PLAN_IN_ZIP}  Your launch plan (start here)`]),
    ...o.files.map((f) => `${f.name}  ${f.title}, v${f.version}`),
    "README.txt  This file",
  ];
  if (o.soon.length) lines.push("", "COMING SOON (added to the pack automatically once published)", ...o.soon.map((s) => `- ${s.title}`));
  lines.push("", "Files in editable/ are the Word, text and spreadsheet versions you can change.", "General guidance for UK short-let hosts, not legal, tax or financial advice.");
  return lines.join("\r\n") + "\r\n";
}

export type BuildDeps = {
  getBytes: (key: string) => Promise<Uint8Array>;
  putBytes: (key: string, data: Uint8Array, contentType: string) => Promise<void>;
  /** Draws the plan PDF for this version (kept separate so jsPDF loads only when building); null for a pack without a plan. */
  planPdf: (o: { version: string; date: string; files: PackBuildFile[]; soon: { slug: string; title: string }[] }) => Uint8Array | null;
  site: string;
  rulesChecked: string;
  /** Every member's title (drafts too), for "Coming soon" lines. */
  titles: Record<string, string>;
  /** "YYYY-MM-DD" and the time of the build. */
  today: string;
  now: Date;
};

/** Is the stored build out of date? */
export function needsBuild(pack: Pack, members: Resource[], rulesChecked: string): boolean {
  const { entries, soon } = zipEntries(pack, members);
  return !pack.content.build || pack.content.build.hash !== buildHash(pack, entries, soon, rulesChecked) || pack.content.build.published !== (pack.status === "published");
}

/** Build (or keep) the pack's zip and plan. Returns the build and changelog to save, and whether anything changed. */
export async function runBuild(pack: Pack, members: Resource[], deps: BuildDeps, force = false): Promise<{ changed: boolean; build: PackBuild; changelog: ChangeEntry[] }> {
  const { entries, soon } = zipEntries(pack, members, deps.titles);
  const hash = buildHash(pack, entries, soon, deps.rulesChecked);
  const prev = pack.content.build;
  const published = pack.status === "published";
  if (prev && prev.hash === hash && prev.published === published && !force) return { changed: false, build: prev, changelog: pack.content.changelog };
  const files: PackBuildFile[] = entries.map(({ name, slug, title, version, size, root }) => ({ name, slug, title, version, size, root }));
  const titles = Object.fromEntries(members.map((m) => [m.slug, m.title]));
  // A forced rebuild with nothing new keeps the version.
  const same = prev && prev.hash === hash && prev.published === published;
  const { version, notes } = same ? { version: prev.version, notes: [] as string[] } : nextVersion(prev, published, files, soon, titles);
  const base = pack.content.fileBase || pack.slug;
  const date = deps.today;
  const plan = deps.planPdf({ version, date, files, soon });
  const pageUrl = `https://www.${deps.site}/free-resources/packs/${pack.slug}`;
  const zipFiles = [
    ...(plan ? [{ name: PLAN_IN_ZIP, data: plan }] : []),
    ...(await Promise.all(entries.map(async (e) => ({ name: e.name, data: await deps.getBytes(e.key) })))),
    { name: "README.txt", data: new TextEncoder().encode(readme({ title: pack.title, version, date, pageUrl, files, soon, plan: !!plan })) },
  ];
  const zip = makeZip(zipFiles, deps.now);
  const stamp = deps.now.getTime().toString(36);
  const zipKey = `packs/${pack.slug}/${vtag(version)}-${stamp}.zip`;
  const planKey = `packs/${pack.slug}/${vtag(version)}-${stamp}-plan.pdf`;
  await deps.putBytes(zipKey, zip, "application/zip");
  if (plan) await deps.putBytes(planKey, plan, "application/pdf");
  const build: PackBuild = { version, hash, builtAt: deps.now.toISOString(), published, zipKey, zipName: zipName(base, version), zipSize: zip.length, planKey: plan ? planKey : "", planName: plan ? planName(base, version) : "", planSize: plan?.length ?? 0, files, soon };
  const logged = pack.content.changelog.some((c) => c.version === version);
  const changelog = notes.length && !logged ? [{ date, version, note: notes.join("; ") }, ...pack.content.changelog] : pack.content.changelog;
  return { changed: true, build, changelog };
}
