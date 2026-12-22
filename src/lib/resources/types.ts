/**
 * Free resources: shared types and fixed lists (jobs, formats, menu columns).
 * The resources themselves (titles, copy, files) only ever come from the
 * database, managed in Admin › Resources.
 */
import { jobOrder, jobs, type JobKey } from "@/content/tools/catalog";

export { jobOrder, jobs, type JobKey };

export const hubPath = "/free-resources";
export const resourcePath = (slug: string) => `${hubPath}/${slug}`;
export const packPath = (slug: string) => `${hubPath}/packs/${slug}`;
export const jobPath = (job: JobKey) => `${hubPath}/${jobs[job].slug}`;
export const downloadPath = (slug: string, fileId: string) => `${resourcePath(slug)}/download/${fileId}`;
export const packDownloadPath = (slug: string) => `${packPath(slug)}/download`;
/** A UK Rules Hub section link, e.g. "fire-safety" → /uk-short-let-rules#fire-safety. */
export const rulesHubHref = (anchor: string) => `/uk-short-let-rules#${anchor.replace(/^#/, "")}`;
export const previewPath = (slug: string, fileId: string) => `${resourcePath(slug)}/preview/${fileId}`;

export type FormatKey = "pdf" | "template" | "sheet" | "guide" | "pack";
export const formatOrder: FormatKey[] = ["pdf", "template", "sheet", "guide", "pack"];
export const formats: Record<FormatKey, { label: string; chip: string; unit: "pages" | "sheets" }> = {
  pdf: { label: "PDF checklist", chip: "PDF", unit: "pages" },
  template: { label: "Editable template", chip: "Template", unit: "pages" },
  sheet: { label: "Spreadsheet", chip: "Sheet", unit: "sheets" },
  guide: { label: "Guide", chip: "Guide", unit: "pages" },
  pack: { label: "Pack", chip: "Pack", unit: "pages" },
};

export type MenuColumn = "checklists" | "templates" | "sheets";
export const menuColumns: { key: MenuColumn; title: string }[] = [
  { key: "checklists", title: "Checklists" },
  { key: "templates", title: "Templates and guides" },
  { key: "sheets", title: "Sheets and packs" },
];

export type Status = "draft" | "published" | "archived";

export const whoForOptions = ["New hosts", "Side-hustle hosts", "Holiday let owners", "SA operators", "Property managers", "Cleaners"] as const;

/** Paths under /free-resources that a resource slug may not use. */
export const reservedSlugs = ["packs", "download", "preview", ...jobOrder.map((k) => jobs[k].slug)];

export type FaqItem = { q: string; a: string };
export type SourceItem = { title: string; url: string };
export type RulesAnchor = { label: string; anchor: string };
export type ChangeEntry = { date: string; version: string; note: string };

/** The editable copy and lists of a resource (stored in `resources.content`). */
export type ResourceContent = {
  h1: string;
  shortAnswer: string;
  forLine: string;
  keywords: string[];
  inside: string[];
  howTo: string[];
  whoFor: string[];
  relatedTool: string | null;
  relatedResources: string[];
  relatedService: string | null;
  sources: SourceItem[];
  rulesAnchors: RulesAnchor[];
  faq: FaqItem[];
  disclaimer: string;
  changelog: ChangeEntry[];
  seoTitle: string;
  seoDescription: string;
  /** Pages or sheets typed in by hand (Word files), used when the file can't tell us. */
  countOverride: number | null;
  /** More free tools for "Make it yours" (after the related tool). */
  alsoTools: string[];
  /** The line under the related service, e.g. "We track your certificate dates and book your checks". */
  serviceLine: string;
  /** "Differences by nation" table on the page (Stay legal resources). */
  nationNotes: NationNote[];
  /** Facts still to confirm. Admin only, never shown on the site; publishing is blocked until this is empty. */
  verify: string[];
  /** Short notes shown after "What's inside"; `linkText` (part of the text) links to `href` (a page on this site). */
  notes: PageNote[];
  /** Fingerprints of linked Rules Hub cards when the files were made (admin notice when one changes). */
  rulesSnapshot: { anchor: string; hash: string }[];
  /** Fingerprints of linked stored content (e.g. the Welcome guide builder's emergency numbers), taken when the files were made. */
  linkedSnapshot: { key: string; label: string; hash: string }[];
  /** Show "Rules last checked [date]" (the Rules Hub date) on the page. */
  showRulesDate: boolean;
  /** Non-sheet pages with an Excel download: the spreadsheet apps that file was tested in (only apps that passed). Sheet pages use sheet.worksIn. */
  spreadsheetWorksIn?: string[];
  /** Template resources: copyable message cards, timeline, placeholder guide and checklist. */
  templates: TemplateBlock | null;
  /** Guide resources: the article on the page (key takeaways, contents, sections). */
  guide: GuideBlock | null;
  /** Spreadsheet resources: tab tour, "Works in", how the numbers work, the Quick month check. */
  sheet: SheetBlock | null;
  /** Pack-format resources made of their own items: routine, Personalise, what's inside. */
  pack: ResourcePack | null;
};

/** One item in a pack-format resource; `files` are its download labels (e.g. "Fire action notice (PDF)"). */
export type ResourcePackItem = { key: string; title: string; what: string; files: string[] };
export type ResourcePack = {
  /** Hero line, e.g. "6 items · 5-step routine". */
  counts: string;
  /** Coral-outline warning under the hero. */
  warning: string;
  fitsTitle: string;
  fits: string;
  /** Steps' refs: "item:a" (downloads the item's first file) or "tool:slug". */
  plan: PackPlan | null;
  nations: PackNation[];
  items: ResourcePackItem[];
  /** Heading over the routine (default: the fire safety pack's). */
  planTitle?: string;
  /** Line under "Where's your property?" (hidden when there are no nation notes). */
  pickerHint?: string;
};

/**
 * One workbook tab on the "Tab tour". `kind`: "read" (Read me), "fill" (You fill in), "auto" (Works out for you).
 * `image` is the preview image's file name (one screenshot per tab, uploaded with the previews).
 */
export type SheetTab = { name: string; job: string; kind: "read" | "fill" | "auto" | "edit"; image: string };
export const sheetTabKinds: Record<SheetTab["kind"], string> = { read: "Read me", fill: "You fill in", auto: "Works out for you", edit: "You can edit" };

/** A "which one to use" table on a sheet page (e.g. the log or the reminders tool). */
export type SheetCompare = { title: string; columns: string[]; rows: string[][]; note: string };

/** A spreadsheet resource's page blocks (reusable by every sheet resource). */
export type SheetBlock = {
  takeaways: string[];
  /** Spreadsheet apps the workbook was tested in (only apps that passed). */
  worksIn: string[];
  tabs: SheetTab[];
  /** "How to use it" steps. */
  steps: string[];
  /** "How the numbers work": rows of [measure, how it's worked out, example]. */
  numbers: string[][];
  /** A line under "How the numbers work", e.g. the date the examples were worked out. */
  numbersNote?: string;
  /** "What it does that a basic sheet doesn't" (ticked list). */
  extrasTitle: string;
  extras: string[];
  /** Preview image (file name) shown in the hero, e.g. the main results tab. */
  heroImage: string;
  /** The line in the download panel, e.g. "Free, no sign-up. Your data stays in your own copy." */
  dataNote: string;
  /** The in-browser Quick month check (finance sheets). */
  quickCheck: boolean;
  /** Shown after the key takeaways. */
  compare?: SheetCompare | null;
  /** The "Usual intervals" table, read from the stored figures when the page is shown (certificate log). */
  intervals?: boolean;
};

/** One message (or ready reply) on a template resource. `text` is exactly what's copied. */
export type TemplateMessage = {
  /** "version": one of several versions of the same text (e.g. short, full, sign). "section": a numbered section of a document (e.g. a welcome book). */
  kind: "message" | "reply" | "version" | "section";
  number: number;
  title: string;
  /** "When to send" (messages) or "Use when" (replies). */
  when: string;
  /** Short label on the timeline (messages only). */
  timeline: string;
  /** Send order on the timeline. */
  order: number;
  purpose: string;
  subject: string;
  /** An "Important" box shown above the message. */
  important: string;
  text: string;
  tip: string;
};

/** A table, list or example shown before or after the template cards. */
export type TemplateExtra = {
  /** "questions": a checklist; each row is [question, "2,4"] (the section cards that answer it). */
  kind: "table" | "list" | "numbered" | "example" | "questions";
  title: string;
  intro: string;
  columns: string[];
  rows: string[][];
  items: string[];
  note: string;
  /** Example only: a label such as "Example: invented property", and the example text. */
  label: string;
  text: string;
};

/**
 * One block in a guide section. Every field is always present (empty when unused):
 * - text, callout, tip: `text` (a tip may link with `label` and `href`)
 * - steps: `items` (numbered step blocks)
 * - compare: `columns` (first is the option) and `rows`
 * - problems: `rows` of [problem, what to do now, how to prevent it]
 * - dodont: `items` (do) and `extra` (don't)
 * - plan: `items` (fill-in fields)
 * - checklist: `title`, `items`, `numbered`
 * - templates: cards from another template resource's stored text: `resource` (its slug) and `refs`
 *   ("message-6", "reply-1"), with an optional link (`label`, `href`)
 * - rule: a UK Rules Hub card shown as it is on the hub: `resource` is the card's anchor
 * - link: `label` and `href`
 * - list: `title` and bullet `items`
 * - links: "Your tools for this step" chips: `refs` ("tool:slug", "resource:slug", "service:id") with labels in `extra`;
 *   anything not published yet shows as plain text with "(coming soon)" and links itself once it's live
 * - rules: a "Rules to check" line of Rules Hub card links (`refs` are anchors)
 * - rulecards: the same cards with their status and summary line, as the hub shows them
 * - service: a quiet "Done for you" line (`refs` are service ids)
 * - callout with `items`: a tinted box with a numbered list (e.g. "Your next 3 steps", `title`)
 */
export type GuideItem = {
  k: "text" | "steps" | "tip" | "compare" | "problems" | "dodont" | "plan" | "checklist" | "callout" | "templates" | "rule" | "link" | "list" | "links" | "rules" | "rulecards" | "service";
  text: string;
  title: string;
  items: string[];
  extra: string[];
  columns: string[];
  rows: string[][];
  numbered: boolean;
  resource: string;
  refs: string[];
  label: string;
  href: string;
};
export type GuideSection = { id: string; title: string; /** "What you'll do" (chapters). */ lead?: string; items: GuideItem[] };
export type GuideBlock = {
  takeaways: string[];
  sections: GuideSection[];
  /** "Your journey" strip: the sections as numbered steps that jump to each one. */
  journey?: boolean;
  /** "Mark chapter as done" ticks, remembered on the visitor's own device only. */
  progress?: boolean;
  /** What a section is called ("chapter"), for the progress line and buttons. */
  unit?: string;
};

export type TemplateBlock = {
  /** Heading above the cards (default: "The N messages"). */
  cardsTitle: string;
  /** A dated notice under the hero; hidden automatically after `until` (YYYY-MM-DD). */
  banner: { text: string; until: string } | null;
  before: TemplateExtra[];
  after: TemplateExtra[];
  messages: TemplateMessage[];
  placeholders: { placeholder: string; meaning: string }[];
  /** "Before you switch them on" checklist. */
  beforeList: string[];
  /** Placeholders the "Fill in your details" panel offers, e.g. "Property Name". */
  fillFields: string[];
  /**
   * The section built from the stored emergency numbers (Welcome guide builder figure): the page rebuilds
   * its text from the live figure and adds a "Nation" choice that fills in the right numbers.
   */
  emergency: { section: number } | null;
};

export type PageNote = { text: string; linkText: string; href: string };

export type NationNote = { nation: string; note: string; anchor: string };

export type FileVersion = {
  id: string;
  kind: "file" | "preview";
  formatLabel: string;
  version: string;
  key: string;
  filename: string;
  contentType: string;
  size: number;
  pages: number | null;
  width: number | null;
  height: number | null;
  alt: string | null;
  sortOrder: number;
  archived: boolean;
  uploadedAt: string;
  uploadedBy: string;
};

export type Resource = {
  id: string;
  slug: string;
  title: string;
  job: JobKey;
  format: FormatKey;
  status: Status;
  featured: boolean;
  menuColumn: MenuColumn | null;
  menuOrder: number;
  content: ResourceContent;
  publishedAt: string | null;
  newUntil: string | null;
  lastUpdated: string | null;
  downloads: number;
  files: FileVersion[];
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
};

export type PackContent = {
  /** Name in the menu, e.g. "New host starter pack" (the title is used if empty). */
  menuLabel: string;
  description: string;
  forLine: string;
  whoFor: string[];
  resources: string[];
  relatedTools: string[];
  seoTitle: string;
  seoDescription: string;
  /** Full pack page (empty on simple packs). */
  h1: string;
  shortAnswer: string;
  /** "Who it's for" sentence in the hero. */
  whoForLine: string;
  keywords: string[];
  /** Base for the pack's file names, e.g. "new-host-starter-pack" → vaforbnb-new-host-starter-pack-v1-0.zip. */
  fileBase: string;
  plan: PackPlan | null;
  /** "Personalise" notes by nation, from the Rules Hub cards. */
  nations: PackNation[];
  howTo: string[];
  faq: FaqItem[];
  /** One quiet line near the end, e.g. a link to the free audit. */
  serviceLine: { text: string; linkText: string; href: string } | null;
  /** May contain "[Rules Hub date]", filled in from the Rules Hub. */
  disclaimer: string;
  changelog: ChangeEntry[];
  /** The cached "Download all" build (set by the system, never typed). */
  build: PackBuild | null;
  /** Preview image (a file in /public), used when the page is shared. */
  preview: { src: string; alt: string } | null;
};

/** A launch plan: stages (e.g. weeks) of numbered steps. */
export type PackPlan = { intro: string; stages: { title: string; steps: PackStep[] }[]; /** Tinted box shown when every available step is ticked. */ doneText: string };

/**
 * One step. `refs`: "resource:slug" or "tool:slug" (a button each, labelled by `labels`). `kind` sets the chip.
 * `time`: shown as given, or "reading:<resource slug>:<section id>,<section id>" for a guide's own reading time.
 * `fallback`: shown while a resource step isn't published yet. `nationNote`: show the Personalise note on this step.
 */
export type PackStep = { title: string; why: string; kind: "read" | "tool" | "resource"; refs: string[]; labels: string[]; time: string; fallback: { label: string; href: string } | null; nationNote: boolean };

export type PackNationKey = "england" | "london" | "scotland" | "wales" | "ni";
/** A nation's note: the status lines of its Rules Hub cards (`cards`), links to more cards (`links`) and tools. */
export type PackNation = {
  key: PackNationKey;
  label: string;
  /** Cards shown with their status and opening sentences. */
  cards: string[];
  /** Cards shown with their status and question only (when the opening sentences don't fit this nation). */
  brief?: string[];
  /** "See also" card links. */
  links: string[];
  tools: string[];
  /** Typed lines with their source (only where a card can't say it). */
  extra?: { text: string; source: string; href: string }[];
  /** Outside guidance, e.g. a government page. */
  external?: { label: string; href: string }[];
};

/** One file in the "Download all" zip. */
export type PackBuildFile = { name: string; slug: string; title: string; version: string; size: number; root: boolean };
export type PackBuild = {
  version: string;
  /** Fingerprint of what went in (members' files and versions, the plan and its Rules Hub lines). */
  hash: string;
  builtAt: string;
  /** Built while the pack was published (versions only move on from published builds). */
  published: boolean;
  zipKey: string;
  zipName: string;
  zipSize: number;
  planKey: string;
  planName: string;
  planSize: number;
  files: PackBuildFile[];
  /** Members not published yet (left out of the zip). */
  soon: { slug: string; title: string }[];
};

export type Pack = {
  id: string;
  slug: string;
  title: string;
  status: Status;
  featured: boolean;
  menuColumn: MenuColumn | null;
  menuOrder: number;
  content: PackContent;
  downloads: number;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
};

export type ResourceSettings = {
  /** Off until the section launches: the menu item is hidden and the pages are kept out of search. */
  sectionLive: boolean;
  /** Mega menu resource links open in a new tab. */
  menuNewTab: boolean;
  newDays: number;
  updatedDays: number;
  bandLeft: string;
  bandRight: string;
  /** Tool slugs in the menu's "Popular free tools" column. */
  popularTools: string[];
  /** Tool slugs in the hub's "Pair it with a free tool" strip. */
  pairTools: string[];
  hero: { h1: string; answer: string; searchPlaceholder: string };
  faq: FaqItem[];
  /** Show resources and packs that aren't published yet as "Coming soon" (not linked) in the hub and menu. */
  showComingSoon: boolean;
  /** "Email it to me": off until an email service is connected. */
  emailToMe: boolean;
  updatesSignup: boolean;
  /** Job page titles and intros. */
  jobPages: Record<JobKey, { title: string; intro: string }>;
};

export type RequestStatus = "new" | "planned" | "done" | "rejected";
export type ResourceRequest = { id: string; idea: string; email: string | null; message: string | null; status: RequestStatus; note: string | null; createdAt: string; closedAt: string | null };

export const emptyContent = (): ResourceContent => ({
  h1: "",
  shortAnswer: "",
  forLine: "",
  keywords: [],
  inside: [],
  howTo: [],
  whoFor: [],
  relatedTool: null,
  relatedResources: [],
  relatedService: null,
  sources: [],
  rulesAnchors: [],
  faq: [],
  disclaimer: "",
  changelog: [],
  seoTitle: "",
  seoDescription: "",
  countOverride: null,
  alsoTools: [],
  serviceLine: "",
  nationNotes: [],
  verify: [],
  notes: [],
  rulesSnapshot: [],
  linkedSnapshot: [],
  showRulesDate: false,
  templates: null,
  guide: null,
  sheet: null,
  pack: null,
});

export const emptyPackContent = (): PackContent => ({ menuLabel: "", description: "", forLine: "", whoFor: [], resources: [], relatedTools: [], seoTitle: "", seoDescription: "", h1: "", shortAnswer: "", whoForLine: "", keywords: [], fileBase: "", plan: null, nations: [], howTo: [], faq: [], serviceLine: null, disclaimer: "", changelog: [], build: null, preview: null });

/** What the site header needs for the Free resources mega menu (null while the section isn't live). */
export type HeaderResources = {
  columns: { key: MenuColumn; title: string; items: { kind: "resource" | "pack"; slug: string; title: string; forLine: string; chip: string; format: FormatKey; href: string; badge: string | null; comingSoon?: boolean }[] }[];
  newTab: boolean;
  bandLeft: string;
  bandRight: string;
  rulesLastChecked: string | null;
  popular: { name: string; href: string; icon: string }[];
  toolsCount: number;
};

/** A draft resource or pack shown as "Coming soon": only its name, job, format and menu place, never its content or files. */
export type Upcoming = { kind: "resource" | "pack"; slug: string; title: string; forLine: string; job: JobKey | null; format: FormatKey; menuColumn: MenuColumn | null; menuOrder: number; resources?: string[] };
