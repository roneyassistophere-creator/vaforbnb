/**
 * Cleaning checklist generator: build logic as small pure functions. Every
 * task, minute, condition, translation and threshold comes from the stored
 * library.
 */
import type { CleanType, Library, LibraryItem, Photo } from "./content";

/* ------------------------------------------------------------ setup and host edits */

export type Bedroom = { name: string; bed: string; ensuite: boolean };
export type Restock = { name: string; par: number };
export type Options = { before: boolean; after: boolean; restock: boolean; report: boolean; signOff: boolean };
export type Setup = {
  propertyName: string;
  bedrooms: Bedroom[];
  bathrooms: number;
  wcs: number;
  rooms: string[];
  appliances: string[];
  hob: string;
  extras: string[];
  pets: boolean;
  smokingArea: boolean;
  flooring: "carpets" | "hard" | "both";
  cleanType: CleanType;
  emptyDays: number | null;
  options: Options;
  language: string;
  restock: Restock[];
};
export type CustomTask = { id: string; section: string; text: string; photo: Photo; minutes: number };
export type HostEdits = { texts: Record<string, string>; removed: string[]; custom: CustomTask[]; order: Record<string, string[]>; quirks: string };

export const defaultOptions = (): Options => ({ before: true, after: true, restock: true, report: true, signOff: true });
export function defaultSetup(lib: Library): Setup {
  return {
    propertyName: "",
    bedrooms: [{ name: "", bed: "double", ensuite: false }],
    bathrooms: 1,
    wcs: 0,
    rooms: ["living", "kitchen", "hallway"],
    appliances: ["oven", "hob", "fridge", "kettle", "toaster"],
    hob: "electric",
    extras: [],
    pets: false,
    smokingArea: false,
    flooring: "both",
    cleanType: "turnover",
    emptyDays: null,
    options: defaultOptions(),
    language: "en",
    restock: lib.defaultRestock.map((r) => ({ ...r })),
  };
}
export const emptyEdits = (): HostEdits => ({ texts: {}, removed: [], custom: [], order: {}, quirks: "" });

/** “Try an example”: a 2-bed flat with a dishwasher and washing machine. */
export function exampleSetup(lib: Library): Setup {
  return {
    ...defaultSetup(lib),
    propertyName: lib.example.propertyName,
    bedrooms: [
      { name: "", bed: "king", ensuite: true },
      { name: "", bed: "twin", ensuite: false },
    ],
    bathrooms: 1,
    rooms: ["living", "kitchenDiner", "hallway"],
    appliances: ["oven", "hob", "microwave", "dishwasher", "washer", "fridge", "kettle", "toaster", "iron", "hairdryer", "tv"],
    hob: "induction",
    flooring: "both",
  };
}

/* ------------------------------------------------------------ conditions */

type Ctx = { setup: Setup; bedroom?: Bedroom };
const hasRoom = (s: Setup, r: string) => s.rooms.includes(r) || ((r === "kitchen" || r === "dining") && s.rooms.includes("kitchenDiner"));

export function conditionHolds(when: LibraryItem["appliesWhen"], ctx: Ctx, lib: Library): boolean {
  if (!when) return true;
  const s = ctx.setup;
  return Object.entries(when).every(([k, v]) => {
    switch (k) {
      case "appliance":
        return s.appliances.includes(String(v));
      case "extra":
        return s.extras.includes(String(v));
      case "pets":
        return s.pets === v;
      case "smoking":
        return s.smokingArea === v;
      case "flooring":
        return s.flooring === v || s.flooring === "both";
      case "room":
        return hasRoom(s, String(v));
      case "hob":
        return s.appliances.includes("hob") && s.hob === v;
      case "bedType":
        return ctx.bedroom ? ctx.bedroom.bed === v : s.bedrooms.some((b) => b.bed === v);
      case "perBedroom":
      case "perBathroom":
      case "perWc":
        return true;
      case "emptyAtLeastThreshold":
        return ((s.emptyDays ?? 0) >= lib.rules.prearrival.emptyDays) === v;
      default:
        return false;
    }
  });
}

/** Clean type and frequency rules: Turnover = every-clean only; Deep = turnover and deep items at any frequency; others = items marked for them. */
export function typeIncludes(item: LibraryItem, type: CleanType): boolean {
  if (type === "turnover") return item.cleanTypes.includes("turnover") && item.frequency === "every-clean";
  if (type === "deep") return item.cleanTypes.includes("turnover") || item.cleanTypes.includes("deep");
  return item.cleanTypes.includes(type);
}

/* ------------------------------------------------------------ the checklist */

export type ChecklistItem = { key: string; id: string; text: string; photo: Photo; safety: boolean; minutes: number; notes: string; en: boolean; custom: boolean; edited: boolean };
export type Section = { key: string; area: string; title: string; items: ChecklistItem[] };
export type Checklist = {
  sections: Section[];
  counts: { tasks: number; photos: number; before: number; after: number; safety: number };
  minutes: number;
  estimate: string;
  removedSafety: number;
  partial: boolean;
};

const isReport = (s: Section) => s.area === "report";

/** Sections for the property, each with its title (bedrooms and bathrooms repeat). */
function sectionsFor(setup: Setup, lib: Library, lang: string): { key: string; area: string; title: string; bedroom?: Bedroom }[] {
  const L = lib.languages.find((x) => x.code === lang && x.approved);
  const head = (id: string, fallback: string) => L?.headings[id] ?? fallback;
  const bedLabel = (id: string) => lib.bedTypes.find((b) => b.id === id)?.label ?? id;
  const out: { key: string; area: string; title: string; bedroom?: Bedroom }[] = [];
  for (const a of lib.areas) {
    if (a.repeat === "bedroom") {
      setup.bedrooms.forEach((b, i) => {
        const name = b.name.trim() || `${head("bedroom", a.label)} ${i + 1}`;
        out.push({ key: `bedroom-${i + 1}`, area: a.id, title: `${name}${b.bed ? ` (${bedLabel(b.bed)})` : ""}`, bedroom: b });
      });
    } else if (a.repeat === "bathroom") {
      const n = Math.max(0, setup.bathrooms);
      for (let i = 0; i < n; i++) out.push({ key: `bathroom-${i + 1}`, area: a.id, title: n === 1 ? head("bathroom", a.label) : `${head("bathroom", a.label)} ${i + 1}` });
      setup.bedrooms.forEach((b, i) => {
        if (b.ensuite) out.push({ key: `ensuite-${i + 1}`, area: a.id, title: `${head("ensuite", "Ensuite")} (${b.name.trim() || `${head("bedroom", "Bedroom")} ${i + 1}`})` });
      });
    } else if (a.repeat === "wc") {
      const n = Math.max(0, setup.wcs);
      for (let i = 0; i < n; i++) out.push({ key: `wc-${i + 1}`, area: a.id, title: n === 1 ? head("wc", a.label) : `${head("wc", a.label)} ${i + 1}` });
    } else out.push({ key: a.id, area: a.id, title: head(a.id, a.label) });
  }
  return out;
}

/** "Partly translated" when the chosen language is missing any item text. */
export function applyLanguage(items: ChecklistItem[], lang: string, lib: Library): ChecklistItem[] {
  const L = lib.languages.find((x) => x.code === lang && x.approved);
  if (!L) return items.map((i) => ({ ...i, en: false }));
  const byId = new Map(lib.items.map((x) => [x.id, x]));
  return items.map((i) => {
    if (i.custom || i.edited) return { ...i, en: false };
    const t = byId.get(i.id)?.translations?.[L.code];
    return t ? { ...i, text: t, en: false } : { ...i, en: true };
  });
}

const resolveNote = (n: string | undefined, lib: Library) => {
  if (!n) return "";
  const r = lib.rules as Record<string, unknown>;
  const v = typeof r[n] === "string" ? (r[n] as string) : n;
  return v.replace("{runMinutes}", String(lib.rules.prearrival.runMinutes));
};

const effectivePhoto = (p: Photo, o: Options): Photo => {
  const before = (p === "before" || p === "both") && o.before;
  const after = (p === "after" || p === "both") && o.after;
  return before && after ? "both" : before ? "before" : after ? "after" : "none";
};

/** The property's checklist: filtered, repeated, ordered, with photos, safety, the estimate and the language applied. */
export function buildChecklist(setup: Setup, lib: Library, edits: HostEdits = emptyEdits()): Checklist {
  const o = setup.options;
  let removedSafety = 0;
  const sections: Section[] = [];
  for (const sec of sectionsFor(setup, lib, setup.language)) {
    if (sec.area === "report" && !o.report) continue;
    if (sec.area === "restock" && !o.restock) continue;
    let items: ChecklistItem[] = lib.items
      .filter((it) => it.area === sec.area && typeIncludes(it, setup.cleanType) && conditionHolds(it.appliesWhen, { setup, bedroom: sec.bedroom }, lib))
      .sort((a, b) => a.order - b.order)
      .map((it) => {
        const key = `${it.id}@${sec.key}`;
        const edited = typeof edits.texts[key] === "string" && edits.texts[key].trim() !== "";
        return { key, id: it.id, text: edited ? edits.texts[key].trim() : it.text, photo: effectivePhoto(it.photo, o), safety: it.safety, minutes: it.minutes, notes: resolveNote(it.notes, lib), en: false, custom: false, edited };
      });
    for (const c of edits.custom.filter((x) => x.section === sec.key)) {
      items.push({ key: `custom:${c.id}`, id: c.id, text: c.text, photo: effectivePhoto(c.photo, o), safety: false, minutes: Math.max(0, c.minutes || 0), notes: "", en: false, custom: true, edited: false });
    }
    removedSafety += items.filter((i) => i.safety && edits.removed.includes(i.key)).length;
    items = items.filter((i) => !edits.removed.includes(i.key));
    const order = edits.order[sec.key];
    if (order?.length) {
      const rank = (k: string) => (order.indexOf(k) < 0 ? order.length + items.findIndex((x) => x.key === k) : order.indexOf(k));
      items = [...items].sort((a, b) => rank(a.key) - rank(b.key));
    }
    items = applyLanguage(items, setup.language, lib);
    // Restock and Report always show when switched on (they hold the restock table and the write-in report).
    if (items.length || sec.area === "restock" || sec.area === "report") sections.push({ key: sec.key, area: sec.area, title: sec.title, items });
  }
  const tasks = sections.filter((s) => !isReport(s)).flatMap((s) => s.items);
  const all = sections.flatMap((s) => s.items);
  const before = tasks.filter((i) => i.photo === "before" || i.photo === "both").length;
  const after = tasks.filter((i) => i.photo === "after" || i.photo === "both").length;
  const minutes = estimateMinutes(all);
  return {
    sections,
    counts: { tasks: tasks.length, photos: before + after, before, after, safety: tasks.filter((i) => i.safety).length },
    minutes,
    estimate: formatEstimate(minutes),
    removedSafety,
    partial: all.some((i) => i.en),
  };
}

export const estimateMinutes = (items: { minutes: number }[]) => items.reduce((a, i) => a + (Number.isFinite(i.minutes) ? i.minutes : 0), 0);
/** "about 2 h 30 m", rounded to 5 minutes. */
export function formatEstimate(minutes: number): string {
  const r = Math.round(minutes / 5) * 5;
  const h = Math.floor(r / 60);
  const m = r % 60;
  return `about ${h ? `${h} h` : ""}${h && m ? " " : ""}${m || !h ? `${m} m` : ""}`;
}

/* ------------------------------------------------------------ host edits */

export const sectionKeys = (s: Section) => s.items.map((i) => i.key);
/** Move an item up (-1) or down (+1) within its section; saves the order as a host edit. */
export function moveItem(edits: HostEdits, section: Section, key: string, by: number): HostEdits {
  const keys = sectionKeys(section);
  const i = keys.indexOf(key);
  const j = i + by;
  if (i < 0 || j < 0 || j >= keys.length) return edits;
  [keys[i], keys[j]] = [keys[j], keys[i]];
  return { ...edits, order: { ...edits.order, [section.key]: keys } };
}
/** Drag and drop: put `key` where `target` is. */
export function placeItem(edits: HostEdits, section: Section, key: string, target: string): HostEdits {
  const keys = sectionKeys(section).filter((k) => k !== key);
  const at = keys.indexOf(target);
  if (at < 0) return edits;
  const from = sectionKeys(section).indexOf(key);
  keys.splice(from < sectionKeys(section).indexOf(target) ? at + 1 : at, 0, key);
  return { ...edits, order: { ...edits.order, [section.key]: keys } };
}
export const resetOrder = (edits: HostEdits): HostEdits => ({ ...edits, order: {} });
export const removeItem = (edits: HostEdits, key: string): HostEdits => (key.startsWith("custom:") ? { ...edits, custom: edits.custom.filter((c) => `custom:${c.id}` !== key) } : { ...edits, removed: [...new Set([...edits.removed, key])] });
export const restoreRemoved = (edits: HostEdits): HostEdits => ({ ...edits, removed: [] });
export const editText = (edits: HostEdits, key: string, text: string): HostEdits => {
  if (key.startsWith("custom:")) return { ...edits, custom: edits.custom.map((c) => (`custom:${c.id}` === key ? { ...c, text } : c)) };
  return { ...edits, texts: { ...edits.texts, [key]: text } };
};

/* ------------------------------------------------------------ languages */

export const approvedLanguages = (lib: Library) => lib.languages.filter((l) => l.approved);
/** Share of library items with a translation in this language (0–1). */
export const coverage = (lib: Library, code: string) => (lib.items.length ? lib.items.filter((i) => i.translations?.[code]?.trim()).length / lib.items.length : 0);
export const label = (lib: Library, lang: string, k: string) => lib.languages.find((l) => l.code === lang && l.approved)?.labels[k] ?? lib.labels[k] ?? k;

/* ------------------------------------------------------------ runs (phone mode) */

export type Report = { damage: string; missing: string; lowStock: string[]; maintenance: string; notes: string };
export type Run = {
  id: string;
  property: string;
  cleanType: CleanType;
  /** YYYY-MM-DD (device clock). */
  date: string;
  start: string;
  finish: string;
  /** Running time in ms, not counting pauses. */
  elapsed: number;
  /** When the timer last started (ms since epoch), or null when paused. */
  runningSince: number | null;
  ticked: string[];
  report: Report;
  finished: boolean;
};
export type RunSummary = { property: string; cleanType: CleanType; date: string; start: string; finish: string; done: number; total: number; photoDone: number; photoTotal: number; issues: string[]; lowStock: string[] };

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function shortDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return `${DAYS[dt.getUTCDay()]} ${d} ${MONTHS[m - 1]} ${y}`;
}

/** Counts for a run against its checklist. */
export function runSummary(run: Run, list: Checklist): RunSummary {
  const tasks = list.sections.filter((s) => !isReport(s)).flatMap((s) => s.items);
  const afterItems = tasks.filter((i) => i.photo === "after" || i.photo === "both");
  const issues = [run.report.damage, run.report.missing, run.report.maintenance].flatMap((t) => t.split("\n")).map((t) => t.trim()).filter(Boolean);
  return {
    property: run.property,
    cleanType: run.cleanType,
    date: run.date,
    start: run.start,
    finish: run.finish,
    done: tasks.filter((i) => run.ticked.includes(i.key)).length,
    total: tasks.length,
    photoDone: afterItems.filter((i) => run.ticked.includes(i.key)).length,
    photoTotal: afterItems.length,
    issues,
    lowStock: run.report.lowStock,
  };
}

/** The finish summary, in the stored format. */
export function summaryText(r: RunSummary, lib: Library): string {
  const type = lib.cleanTypes.find((c) => c.id === r.cleanType)?.summary ?? "Clean";
  return lib.rules.summary
    .replace("{type}", type)
    .replace("{property}", r.property || "Property")
    .replace("{date}", shortDate(r.date))
    .replace("{start}", r.start)
    .replace("{finish}", r.finish)
    .replace("{done}", String(r.done))
    .replace("{total}", String(r.total))
    .replace("{photoDone}", String(r.photoDone))
    .replace("{photoTotal}", String(r.photoTotal))
    .replace("{issues}", r.issues.length ? r.issues.join("; ") : lib.rules.none)
    .replace("{lowStock}", r.lowStock.length ? r.lowStock.join(", ") : lib.rules.none);
}

/** Unticked safety items (shown on the finish screen). */
export const untickedSafety = (run: Run, list: Checklist) => list.sections.flatMap((s) => s.items.filter((i) => i.safety && !run.ticked.includes(i.key)).map((i) => ({ section: s.title, text: i.text })));

/** The photo name for a task: 2027-03-14_CanalView_Kitchen_after. */
export function photoName(date: string, property: string, room: string, when: "before" | "after", lib: Library) {
  const clean = (s: string) => s.replace(/\([^)]*\)/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("");
  return lib.rules.photoNaming
    .replace("[YYYY-MM-DD]", date)
    .replace("[property]", clean(property) || "Property")
    .replace("[room]", clean(room) || "Room")
    .replace("[before|after]", when);
}

export type HistoryEntry = { date: string; minutes: number; done: number; total: number; issues: number; cleanType: CleanType };
/** Keep the last 10 runs, newest first. */
export const addHistory = (h: HistoryEntry[], e: HistoryEntry) => [e, ...h].slice(0, 10);

/* ------------------------------------------------------------ text output */

export function checklistText(list: Checklist, setup: Setup, edits: HostEdits, lib: Library): string {
  const lang = setup.language;
  const lines: string[] = [`${setup.propertyName.trim() || "Cleaning checklist"} · ${lib.cleanTypes.find((c) => c.id === setup.cleanType)?.label ?? ""}`, `${label(lib, lang, "photoNaming")}: ${lib.rules.photoNaming}`];
  if (edits.quirks.trim()) lines.push("", `${label(lib, lang, "quirks").toUpperCase()}`, edits.quirks.trim());
  for (const s of list.sections) {
    lines.push("", s.title.toUpperCase());
    for (const i of s.items) {
      const marks = [i.safety ? `[${label(lib, lang, "safetyCheck")}]` : "", i.photo !== "none" ? `[${label(lib, lang, "photoPoint")}: ${i.photo === "both" ? `${label(lib, lang, "before")} + ${label(lib, lang, "after")}` : label(lib, lang, i.photo)}]` : ""].filter(Boolean).join(" ");
      lines.push(`[ ] ${i.text}${i.en ? " (EN)" : ""}${marks ? ` ${marks}` : ""}`);
    }
    if (s.area === "restock") for (const r of setup.restock) lines.push(`    ${r.name}: ${label(lib, lang, "keepAtLeast").toLowerCase()} ${r.par}`);
  }
  lines.push("", `${label(lib, lang, "signOff")}: ${label(lib, lang, "signed")} ________  ${label(lib, lang, "time")} ______`);
  return lines.join("\n");
}

/* ------------------------------------------------------------ shared device format */

export type ImportSource = { kind: string; source?: string; data: unknown };
const TOOL: Record<string, string> = { "property-rooms": "Photo shot list planner", "listing-text": "Description builder", "welcome-guide": "Welcome guide builder", "linen-par": "Linen and supplies calculator" };
const BED_MAP: Record<string, string> = { superKing: "super-king", "super-king": "super-king", king: "king", double: "double", smallDouble: "small-double", "small-double": "small-double", single: "single", twin: "twin", twinSingles: "twin", bunk: "bunk", bunks: "bunk", sofaBed: "sofa-bed", "sofa-bed": "sofa-bed" };
const APPLIANCE_MAP: Record<string, string> = { fridgeFreezer: "fridge", fridge: "fridge", washer: "washer", "washing machine": "washer", dryer: "dryer", "tumble dryer": "dryer", oven: "oven", hob: "hob", microwave: "microwave", dishwasher: "dishwasher", coffee: "coffee", "coffee machine": "coffee", kettle: "kettle", toaster: "toaster", iron: "iron", hairdryer: "hairdryer", tv: "tv" };
const EXTRA_MAP: Record<string, string> = { hotTub: "hot-tub", "hot-tub": "hot-tub", pool: "pool", bbq: "bbq", fireplace: "fireplace", logBurner: "fireplace", balcony: "balcony", garden: "garden", privateGarden: "garden", patio: "garden", terrace: "garden", gamesRoom: "games-room", "games-room": "games-room", evCharger: "ev-charger", "ev-charger": "ev-charger", cot: "cot", highChair: "high-chair", "high-chair": "high-chair" };

/** Fill the setup from other tools; never overwrites what the host changed from the defaults. */
export function importSetup(current: Setup, sources: ImportSource[], lib: Library): { setup: Setup; imported: { kind: string; tool: string; fields: string[] }[] } {
  const base = defaultSetup(lib);
  let s = current;
  const imported: { kind: string; tool: string; fields: string[] }[] = [];
  const untouched = (k: keyof Setup) => JSON.stringify(s[k]) === JSON.stringify(base[k]);
  for (const src of sources) {
    const d = (src.data ?? {}) as Record<string, unknown>;
    const fields: string[] = [];
    const put = <K extends keyof Setup>(k: K, v: Setup[K] | undefined | null) => {
      if (v === undefined || v === null || (Array.isArray(v) && !v.length) || (typeof v === "string" && !v.trim()) || !untouched(k)) return;
      s = { ...s, [k]: v };
      fields.push(k);
    };
    const profile = (d.profile ?? {}) as Record<string, unknown>;
    const facts = (d.facts ?? {}) as Record<string, unknown>;
    const guide = (d.guide ?? {}) as Record<string, unknown>;
    put("propertyName", typeof d.propertyName === "string" ? d.propertyName : typeof profile.propertyName === "string" ? profile.propertyName : undefined);
    // Bedrooms and beds.
    const n = typeof d.bedrooms === "number" ? d.bedrooms : typeof facts.bedrooms === "number" ? facts.bedrooms : null;
    const beds = (Array.isArray(d.beds) ? d.beds : Array.isArray(facts.beds) ? facts.beds : []) as unknown[];
    const ens = (Array.isArray(d.ensuites) ? d.ensuites : Array.isArray(facts.ensuites) ? facts.ensuites : []) as unknown[];
    if (n !== null && n >= 0) put("bedrooms", Array.from({ length: Math.min(n, 12) }, (_, i) => ({ name: "", bed: BED_MAP[String(beds[i] ?? "")] ?? "", ensuite: ens[i] === true })));
    const baths = typeof d.bathrooms === "number" ? d.bathrooms : typeof facts.bathrooms === "number" ? facts.bathrooms : null;
    if (baths !== null) put("bathrooms", Math.max(0, Math.min(10, Math.round(baths))));
    // Appliances and extras.
    const appl = [...(Array.isArray(d.appliances) ? d.appliances : []), ...(Array.isArray(facts.kitchenItems) ? facts.kitchenItems : []), ...(Array.isArray(facts.laundry) ? facts.laundry : []), ...(Array.isArray(guide.amenities) ? guide.amenities : []), ...(Array.isArray(profile.appliances) ? profile.appliances : [])]
      .map((x) => APPLIANCE_MAP[String(x)] ?? APPLIANCE_MAP[String(x).toLowerCase()])
      .filter((x): x is string => !!x && lib.appliances.some((a) => a.id === x));
    if (appl.length) put("appliances", [...new Set(appl)]);
    const ext = [...(Array.isArray(d.extras) ? d.extras : []), ...(Array.isArray(facts.outdoor) ? facts.outdoor : []), ...(Array.isArray(facts.extras) ? facts.extras : [])]
      .map((x) => EXTRA_MAP[String(x)])
      .filter((x): x is string => !!x && lib.extras.some((e) => e.id === x));
    if (ext.length) put("extras", [...new Set(ext)]);
    const rooms = (Array.isArray(d.rooms) ? d.rooms : []).filter((x): x is string => typeof x === "string" && lib.rooms.some((r) => r.id === x));
    if (rooms.length) put("rooms", rooms);
    // Par levels from the Linen and supplies calculator.
    if (src.kind === "linen-par" && Array.isArray(d.items)) {
      const items = (d.items as { name?: unknown; par?: unknown }[]).filter((x) => typeof x.name === "string" && x.name.trim() && typeof x.par === "number").map((x) => ({ name: String(x.name).trim(), par: Math.max(0, Math.round(x.par as number)) }));
      put("restock", items);
    }
    if (fields.length) imported.push({ kind: src.kind, tool: TOOL[src.kind] ?? src.kind, fields });
  }
  return { setup: s, imported };
}

/** What the checklist shares: the time estimate (for the Cleaning fee calculator) and the restock list (for the Linen and supplies calculator). */
export function checklistHandoffData(list: Checklist, setup: Setup) {
  return { minutes: list.minutes, hours: Math.round((list.minutes / 60) * 100) / 100, cleanType: setup.cleanType, restock: setup.restock.map((r) => ({ name: r.name, par: r.par })) };
}

/* ------------------------------------------------------------ properties */

export type PropertyRec = { id: string; name: string; setup: Setup; edits: HostEdits; history: HistoryEntry[] };
export const newId = () => Math.random().toString(36).slice(2, 10);
export const duplicateProperty = (p: PropertyRec): PropertyRec => ({ ...(JSON.parse(JSON.stringify(p)) as PropertyRec), id: newId(), name: `${p.name} (copy)`, history: [] });

/* ------------------------------------------------------------ admin validation */

const FREQUENCIES = ["every-clean", "weekly", "monthly", "quarterly"];
const PHOTOS = ["none", "before", "after", "both"];

export function validateItem(item: Partial<LibraryItem>, lib: Library): string[] {
  const e: string[] = [];
  const name = item.id || "(new item)";
  if (!item.id || !/^[a-z0-9-]+$/.test(item.id)) e.push(`${name}: the id must use lower-case letters, numbers and hyphens.`);
  if (!item.text?.trim()) e.push(`${name}: the task text is empty.`);
  if (!item.area || !lib.areas.some((a) => a.id === item.area)) e.push(`${name}: choose a known area.`);
  if (typeof item.order !== "number" || !Number.isFinite(item.order)) e.push(`${name}: the order must be a number.`);
  if (!item.frequency || !FREQUENCIES.includes(item.frequency)) e.push(`${name}: choose a frequency (every-clean, weekly, monthly or quarterly).`);
  if (!Array.isArray(item.cleanTypes) || !item.cleanTypes.length || item.cleanTypes.some((t) => !lib.cleanTypes.some((c) => c.id === t) && t !== "deep")) e.push(`${name}: choose at least one known clean type.`);
  if (!item.photo || !PHOTOS.includes(item.photo)) e.push(`${name}: the photo flag must be none, before, after or both.`);
  if (typeof item.minutes !== "number" || item.minutes < 0 || item.minutes > 240) e.push(`${name}: minutes must be between 0 and 240.`);
  for (const k of Object.keys(item.appliesWhen ?? {})) if (!lib.conditionKeys.includes(k)) e.push(`${name}: “${k}” isn't a known setup key (use ${lib.conditionKeys.join(", ")}).`);
  return e;
}

export function validateLibrary(lib: Library): string[] {
  const e: string[] = [];
  const ids = new Set<string>();
  for (const it of lib.items) {
    if (ids.has(it.id)) e.push(`Two items share the id “${it.id}”.`);
    ids.add(it.id);
    e.push(...validateItem(it, lib));
  }
  for (const l of lib.languages) if (!/^[a-z]{2}(-[A-Z]{2})?$/.test(l.code)) e.push(`Language “${l.label}”: the code must look like “pl” or “pt-BR”.`);
  if (!lib.rules.photoNaming.includes("[before|after]")) e.push("The photo naming format must include [before|after].");
  if (!(lib.rules.prearrival.emptyDays > 0)) e.push("The pre-arrival threshold must be more than 0 days.");
  return e;
}

/** "property-rooms": beds, bathrooms, appliances and extras for the Linen and supplies calculator. */
export function roomsHandoffData(s: Setup) {
  return {
    propertyName: s.propertyName.trim(),
    bedrooms: s.bedrooms.length,
    beds: s.bedrooms.map((b) => b.bed),
    ensuites: s.bedrooms.map((b) => b.ensuite),
    bathrooms: s.bathrooms + s.bedrooms.filter((b) => b.ensuite).length,
    rooms: s.rooms,
    appliances: s.appliances,
    extras: s.extras,
  };
}
