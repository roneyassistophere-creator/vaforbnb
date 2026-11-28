/**
 * Welcome guide builder: the guide logic, as small pure functions. Every
 * number, starter text, weight, question and word list comes from stored
 * content.
 */
import { formatTime, joinList } from "@/lib/tools/format";
import { findLoose, type Span } from "@/lib/tools/listing-text";
import type { Content, Nation, SectionId } from "./content";
import { defaultData, mergeData, mergeSettings, type GuideData, type Place, type QuickKey, type Settings } from "./data";

/* ------------------------------------------------------------ emergency numbers */

export type NumberRow = { id: string; label: string; number: string };

/** The numbers for the property's nation: all-UK numbers, then urgent medical help and gas for that nation. */
export function emergencyNumbers(nation: Nation | "", c: Content): NumberRow[] {
  const n = nation ? c.emergency.nations[nation] : null;
  // A nation can have its own power cut number (105 covers Great Britain only).
  const rows: NumberRow[] = c.emergency.all.map((r) => (r.id === "power" && n?.power ? { id: r.id, label: n.power.label, number: n.power.number } : { id: r.id, label: r.label, number: r.number }));
  if (n) rows.splice(1, 0, { id: "medical", label: n.medical.label, number: n.medical.number });
  if (n) rows.push({ id: "gas", label: n.gas.label, number: n.gas.number });
  return rows;
}

/* ------------------------------------------------------------ codes guard */

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Access codes: 3–8 digit numbers (or #/* patterns) with a code word
 * (code, key safe, lockbox, keypad, PIN, alarm, safe, door…) nearby.
 */
export function findCodes(text: string, checks: Content["checks"]): Span[] {
  if (!text) return [];
  const words = new RegExp(`(?<![\\p{L}])(?:${[...checks.codeWords].sort((a, b) => b.length - a.length).map(escapeRe).join("|")})(?![\\p{L}])`, "iu");
  const out: Span[] = [];
  for (const m of text.matchAll(/(?<![\p{L}\p{N}#*])[#*]?\d{3,8}[#*]?(?![\p{L}\p{N}])/gu)) {
    const start = m.index;
    const end = start + m[0].length;
    const around = text.slice(Math.max(0, start - checks.codeWindow), start) + " " + text.slice(end, end + checks.codeWindow);
    if (words.test(around)) out.push({ start, end, text: m[0] });
  }
  return out;
}

/** One-click fix: replace each code with “See your arrival message”. */
export function fixCodes(text: string, checks: Content["checks"]): string {
  let out = text;
  for (const s of findCodes(text, checks).reverse()) out = out.slice(0, s.start) + checks.codeReplacement + out.slice(s.end);
  return out;
}

/* ------------------------------------------------------------ text fields */

export type FieldRef = { path: string; section: SectionId; field: string; text: string };

/** Every piece of host-written text, with where it lives (Wi-Fi name and password are allowed, so they're skipped). */
export function textFields(d: GuideData): FieldRef[] {
  const out: FieldRef[] = [];
  const skip = new Set(["wifi.name", "wifi.password", "wifi.security", "cover.tone"]);
  const walk = (v: unknown, path: string[]) => {
    if (typeof v === "string") {
      const p = path.join(".");
      if (skip.has(p) || /^\d{1,2}:\d{2}$/.test(v)) return;
      const top = path[0];
      const section = (top === "custom" ? `custom${Number(path[1]) + 1}` : top === "nation" ? "cover" : top) as SectionId;
      out.push({ path: p, section, field: path[path.length - 1], text: v });
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, [...path, String(i)]));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, [...path, k]);
  };
  walk(d, []);
  return out;
}

export type CodeIssue = FieldRef & { spans: Span[] };
export const codeIssues = (d: GuideData, c: Content): CodeIssue[] => textFields(d).flatMap((f) => {
  const spans = findCodes(f.text, c.checks);
  return spans.length ? [{ ...f, spans }] : [];
});

/** Read a value by "a.b.0.c" path, and write one immutably. */
export function getPath(o: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((x, k) => (x && typeof x === "object" ? (x as Record<string, unknown>)[k] : undefined), o);
}
export function setPath<T>(o: T, path: string, value: unknown): T {
  const [k, ...rest] = path.split(".");
  const cur = (o as Record<string, unknown>)[k];
  const next = rest.length ? setPath(cur, rest.join("."), value) : value;
  if (Array.isArray(o)) {
    const a = [...o];
    a[Number(k)] = next;
    return a as T;
  }
  return { ...(o as object), [k]: next } as T;
}

/** Replace every code in the guide with “See your arrival message”. */
export function fixAllCodes(d: GuideData, c: Content): GuideData {
  return codeIssues(d, c).reduce((acc, i) => setPath(acc, i.path, fixCodes(i.text, c.checks)), d);
}

/* ------------------------------------------------------------ content checks */

export type ContentIssue = { type: "gating" | "incentive" | "twentyFourSeven" | "discrimination" | "tooManyTasks" | "assistanceDogs"; severity: "blocking" | "warning" | "info"; message: string; section: SectionId; field: string; spans: Span[] };

const sentences = (t: string): Span[] => [...t.matchAll(/[^.!?\n]+[.!?]*/g)].map((m) => ({ start: m.index, end: m.index + m[0].length, text: m[0] }));
const plainLoose = (t: string, words: string[]) => findLoose(t, words.filter((w) => /^[\p{L}\p{N}]/u.test(w) && /[\p{L}\p{N}]$/u.test(w))).map(({ start, end, text }) => ({ start, end, text }));
function anyWords(t: string, words: string[]): Span[] {
  const out = plainLoose(t, words);
  const lower = t.toLowerCase();
  for (const w of words.filter((x) => !/^[\p{L}\p{N}]/u.test(x) || !/[\p{L}\p{N}]$/u.test(x))) {
    const lw = w.toLowerCase();
    for (let i = lower.indexOf(lw); i >= 0; i = lower.indexOf(lw, i + 1)) out.push({ start: i, end: i + w.length, text: t.slice(i, i + w.length) });
  }
  return out;
}

/** Check one piece of text: review gating or incentives, 24/7 promises, discrimination. */
export function checkContent(text: string, c: Content, where: { section: SectionId; field: string } = { section: "cover", field: "" }): ContentIssue[] {
  const out: ContentIssue[] = [];
  const m = c.checks.messages;
  const gating = anyWords(text, c.shared.gating);
  if (gating.length) out.push({ type: "gating", severity: "warning", message: m.gating, ...where, spans: gating });
  const incentive = sentences(text).filter((s) => anyWords(s.text, ["review", "reviews", "rating", "stars"]).length && anyWords(s.text, c.shared.incentives).length);
  if (incentive.length) out.push({ type: "incentive", severity: "warning", message: m.gating, ...where, spans: incentive });
  const always = anyWords(text, c.shared.twentyFourSeven);
  if (always.length) out.push({ type: "twentyFourSeven", severity: "warning", message: m.twentyFourSeven, ...where, spans: always });
  const disc = anyWords(text, c.shared.discrimination);
  if (disc.length) out.push({ type: "discrimination", severity: "blocking", message: m.discrimination, ...where, spans: disc });
  return out;
}

const hasPetsRule = (d: GuideData) => !!d.rules.pets.trim() || !!d.rules.imported?.some((s) => s.lines.some((l) => /\bpets?\b/i.test(l)));

/** Every content issue in the guide (only sections that are on). */
export function guideIssues(d: GuideData, s: Settings, c: Content): ContentIssue[] {
  const on = new Set(activeSections(s, c));
  const out = textFields(d)
    .filter((f) => on.has(f.section))
    .flatMap((f) => checkContent(f.text, c, { section: f.section, field: f.field }));
  if (on.has("checkout") && d.checkout.tasks.filter((t) => t.trim()).length > c.checks.maxTasks) out.push({ type: "tooManyTasks", severity: "warning", message: c.checks.messages.tooManyTasks, section: "checkout", field: "tasks", spans: [] });
  if (on.has("rules") && hasPetsRule(d)) {
    const lines = [d.rules.pets, ...(d.rules.imported?.flatMap((x) => x.lines) ?? [])].join(" ");
    if (!/assistance dogs/i.test(lines)) out.push({ type: "assistanceDogs", severity: "info", message: c.checks.messages.assistanceDogs, section: "rules", field: "pets", spans: [] });
  }
  return out;
}

/* ------------------------------------------------------------ export rules */

export const UK_POSTCODE = /^(GIR ?0AA|[A-PR-UWYZ]([0-9]{1,2}|[A-HK-Y][0-9]{1,2}|[0-9][A-HJKS-UW]|[A-HK-Y][0-9][ABEHMNPRV-Y]) ?[0-9][ABD-HJLNP-UW-Z]{2})$/i;
export const validPostcode = (p: string) => UK_POSTCODE.test(p.trim());
export const hasContact = (d: GuideData) => d.contact.method === "platform" || (d.contact.method === "direct" && !!(d.contact.phone.trim() || d.contact.email.trim()));

export type Missing = { id: string; label: string; section: SectionId; field: string };

/** What's still needed before any download. */
export function exportReady(d: GuideData): { ready: boolean; missing: Missing[] } {
  const missing: Missing[] = [];
  if (!d.cover.propertyName.trim()) missing.push({ id: "propertyName", label: "Property name", section: "cover", field: "propertyName" });
  if (!d.nation) missing.push({ id: "nation", label: "Which nation the property is in", section: "cover", field: "nation" });
  if (!d.safety.address.trim()) missing.push({ id: "address", label: "Full address", section: "safety", field: "address" });
  if (!validPostcode(d.safety.postcode)) missing.push({ id: "postcode", label: d.safety.postcode.trim() ? "A valid UK postcode (for example M4 6DE)" : "Postcode", section: "safety", field: "postcode" });
  if (!d.safety.fireEscape.trim() || !d.safety.fireEscapeConfirmed) missing.push({ id: "fireEscape", label: "Fire escape plan, checked and confirmed", section: "safety", field: "fireEscape" });
  if (!hasContact(d)) missing.push({ id: "contact", label: "At least one way to contact you", section: "contact", field: "method" });
  return { ready: missing.length === 0, missing };
}

/* ------------------------------------------------------------ strength and questions */

const filled = (s: string | undefined) => !!s && !!s.trim();
const named = (d: GuideData) => d.local.places.filter((p) => filled(p.name));

/** One check per weighted item and per question. */
export function itemDone(id: string, d: GuideData): boolean {
  switch (id) {
    case "wifi":
      return filled(d.wifi.name);
    case "checkinSteps":
      return d.arrival.steps.some(filled);
    case "getIn":
      return filled(d.arrival.accessMethod);
    case "checkoutTime":
      return filled(d.checkout.checkoutTime);
    case "heatingHowTo":
      return filled(d.heating.howTo);
    case "hotWater":
      return filled(d.heating.hotWater);
    case "binsDay":
      return filled(d.bins.days);
    case "bins":
      return filled(d.bins.days) && (filled(d.bins.location) || d.bins.whatGoesWhere.some(filled));
    case "parking":
      return filled(d.arrival.parking) || d.arrival.noParking;
    case "houseRules":
      return !!d.rules.imported?.length || filled(d.rules.maxGuests);
    case "emergencies":
      return !!d.nation && filled(d.safety.address) && validPostcode(d.safety.postcode);
    case "fireEscape":
      return filled(d.safety.fireEscape) && d.safety.fireEscapeConfirmed;
    case "firstAid":
      return filled(d.safety.firstAid);
    case "places":
      return named(d).length >= 3;
    case "supermarket":
      return named(d).some((p) => p.category === "supermarket" || p.featured === "supermarket");
    case "cooking":
      return !!(d.kitchen.appliances.oven?.on || d.kitchen.appliances.hob?.on);
    case "contactHours":
      return filled(d.contact.hours);
    case "contact":
      return hasContact(d);
    default:
      return false;
  }
}

/** Σ(weights of completed items) ÷ Σ(all weights) × 100, rounded. */
export function guideStrength(d: GuideData, weights: Content["weights"]): { percent: number; missing: Content["weights"] } {
  const total = weights.reduce((a, w) => a + w.weight, 0);
  const done = weights.filter((w) => itemDone(w.id, d));
  const percent = total ? Math.round((done.reduce((a, w) => a + w.weight, 0) / total) * 100) : 0;
  return { percent, missing: weights.filter((w) => !itemDone(w.id, d)) };
}

export const strengthBand = (p: number) => (p >= 80 ? "strong" : p >= 50 ? "good" : "starting");

/** Which of the 12 questions are answered; unanswered ones carry their Fix link. */
export function questionsAnswered(d: GuideData, map: Content["questions"]) {
  const answered = map.filter((q) => itemDone(q.check, d));
  return { count: answered.length, total: map.length, answered, unanswered: map.filter((q) => !itemDone(q.check, d)) };
}

/* ------------------------------------------------------------ Wi-Fi QR */

const qrEscape = (s: string) => s.replace(/([\\;,:"])/g, "\\$1");
/** "WPA/WPA2" and "WPA3" use WPA; "none" is an open network. */
export const qrType = (security: string): "WPA" | "WEP" | "nopass" => (/none|open/i.test(security) ? "nopass" : /wep/i.test(security) ? "WEP" : "WPA");

/** The standard Wi-Fi network format: WIFI:T:{WPA|WEP|nopass};S:{ssid};P:{password};H:{true|false};; */
export function wifiQrString(ssid: string, password: string, type: "WPA" | "WEP" | "nopass", hidden = false): string {
  return `WIFI:T:${type};S:${qrEscape(ssid)};${type === "nopass" ? "" : `P:${qrEscape(password)};`}H:${hidden ? "true" : "false"};;`;
}

/* ------------------------------------------------------------ places */

/** By category (in the stored order), then by minutes, nearest first. */
export function sortPlaces(places: Place[], c: Content): Place[] {
  const order = c.placeCategories.map((x) => x.id);
  const rank = (p: Place) => (order.indexOf(p.category) < 0 ? order.length : order.indexOf(p.category));
  return [...places].filter((p) => filled(p.name)).sort((a, b) => rank(a) - rank(b) || (a.minutes ?? 999) - (b.minutes ?? 999) || a.name.localeCompare(b.name));
}
const placeText = (p: Place) => `${p.name}${p.minutes !== null ? ` (${p.minutes} min ${p.mode || "walk"})` : ""}`;

/** The featured supermarket and station: the host's pick, else the nearest. */
export function featured(d: GuideData, c: Content) {
  const sorted = sortPlaces(d.local.places, c);
  const supermarket = sorted.find((p) => p.featured === "supermarket") ?? sorted.find((p) => p.category === "supermarket");
  const station = sorted.find((p) => p.featured === "station") ?? sorted.find((p) => p.category === "transport");
  return { supermarket: supermarket ? placeText(supermarket) : "", station: station ? placeText(station) : d.around.station.trim() };
}

/* ------------------------------------------------------------ building the guide */

export type Block =
  | { t: "p"; text: string; small?: boolean }
  | { t: "h3"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "ol"; items: string[] }
  | { t: "kv"; rows: [string, string][] }
  | { t: "numbers"; rows: [string, string][] }
  | { t: "callout"; text: string };
export type GuideSection = { id: SectionId; title: string; icon: string; locked: boolean; emergency: boolean; blocks: Block[] };

const fill = (s: string, d: GuideData) => s.replace(/\{hostName\}/g, d.cover.hostName.trim()).replace(/\{propertyName\}/g, d.cover.propertyName.trim() || "our home").replace(/\s+$/g, "").replace(/ {2,}/g, " ");
const kv = (rows: [string, string | undefined | false][]): Block | null => {
  const r = rows.filter((x): x is [string, string] => typeof x[1] === "string" && !!x[1].trim()).map(([a, b]) => [a, b.trim()] as [string, string]);
  return r.length ? { t: "kv", rows: r } : null;
};
const p = (text: string | undefined, small = false): Block | null => (text && text.trim() ? { t: "p", text: text.trim(), small } : null);
const list = (t: "ul" | "ol", items: string[]): Block | null => {
  const xs = items.map((x) => x.trim()).filter(Boolean);
  return xs.length ? { t, items: xs } : null;
};
const blocks = (...xs: (Block | null)[]) => xs.filter((x): x is Block => !!x);
const t = (hhmm: string) => (hhmm.trim() ? formatTime(hhmm) : "");
const fullAddress = (d: GuideData) => [d.safety.address.trim(), d.safety.postcode.trim().toUpperCase()].filter(Boolean).join(", ");

/** The Quick facts, auto-built from the other sections (the host can override each line). */
export function quickFacts(d: GuideData, c: Content): [QuickKey, string, string][] {
  const f = featured(d, c);
  const auto: [QuickKey, string, string][] = [
    ["wifi", "Wi-Fi", d.wifi.name.trim() ? `${d.wifi.name.trim()}${d.wifi.password.trim() ? ` · password ${d.wifi.password.trim()}` : ""}` : ""],
    ["checkIn", "Check-in", t(d.arrival.checkInTime) ? `from ${t(d.arrival.checkInTime)}` : ""],
    ["checkOut", "Check-out", t(d.checkout.checkoutTime) ? `by ${t(d.checkout.checkoutTime)}` : ""],
    ["quiet", "Quiet hours", d.rules.quietFrom && d.rules.quietTo ? `${t(d.rules.quietFrom)} to ${t(d.rules.quietTo)}` : ""],
    ["bins", "Bin day", d.bins.days.trim()],
    ["contactHours", "Contact hours", d.contact.managed ? c.starter.managed : d.contact.hours.trim()],
    ["emergency", "Emergency", c.emergency.callLine],
    ["address", "Address", fullAddress(d)],
    ["supermarket", "Nearest supermarket", f.supermarket],
    ["station", "Nearest station", f.station],
  ];
  return auto.map(([k, label, v]) => [k, label, (d.quick.overrides[k] ?? v).trim()] as [QuickKey, string, string]).filter(([, , v]) => !!v);
}

/** Sections that are on, in the host's order (Safety is always on). */
export function activeSections(s: Settings, c: Content): SectionId[] {
  const locked = new Set(c.sections.filter((x) => x.locked || x.fixed).map((x) => x.id));
  return s.order.filter((id) => locked.has(id) || !s.off.includes(id));
}

function sectionBlocks(id: SectionId, d: GuideData, c: Content, leaveOut: boolean): Block[] {
  const st = c.starter;
  switch (id) {
    case "cover":
      return blocks(p(fill(d.cover.welcome, d)));
    case "quick":
      return [{ t: "kv", rows: quickFacts(d, c).map(([, l, v]) => [l, v] as [string, string]) }];
    case "arrival":
      return blocks(
        kv([
          ["Check-in", t(d.arrival.checkInTime) && `from ${t(d.arrival.checkInTime)}`],
          ["Getting in", d.arrival.accessMethod && `${d.arrival.accessMethod[0].toUpperCase()}${d.arrival.accessMethod.slice(1)}. ${d.arrival.accessMethod === "meet in person" ? "We'll meet you at the door." : st.accessLine}`],
        ]),
        list("ol", d.arrival.steps),
        kv([
          ["Parking", d.arrival.noParking ? "There's no parking at the property." : d.arrival.parking],
          ["Floor and lift", d.arrival.floorLift],
          ["Luggage", d.arrival.luggage],
        ]),
      );
    case "wifi":
      return blocks(
        kv([
          ["Network", d.wifi.name],
          ["Password", d.wifi.security === "none" ? "No password needed" : d.wifi.password],
          ["Router", d.wifi.router],
        ]),
        p(d.wifi.drops),
        p(d.wifi.tv),
        d.wifi.tv.trim() || d.wifi.name.trim() ? p(st.tvHint, true) : null,
      );
    case "heating":
      return blocks(
        kv([
          ["Heating", d.heating.type],
          ["Thermostat", d.heating.thermostat],
        ]),
        p(d.heating.howTo),
        kv([
          ["Hot water", d.heating.hotWater],
          ["Fuse box", d.heating.fuseBox],
          ["Stopcock (water shut-off)", d.heating.stopcock],
          ["Gas shut-off", d.heating.gasShutoff],
        ]),
      );
    case "kitchen":
      return blocks(
        list(
          "ul",
          c.appliances
            .filter((a) => d.kitchen.appliances[a.id]?.on)
            .map((a) => {
              const note = d.kitchen.appliances[a.id]?.note.trim();
              const label = a.id === "hob" && d.kitchen.hob ? `Hob (${d.kitchen.hob})` : a.label;
              return note ? `${label}: ${note}` : label;
            }),
        ),
        kv([["Spares", d.kitchen.spares]]),
      );
    case "bins":
      return blocks(list("ul", d.bins.whatGoesWhere), kv([["Where the bins are", d.bins.location], ["Collection day", d.bins.days]]), d.bins.overfill ? p(st.binsOverfill) : null);
    case "rules": {
      const out: Block[] = [];
      if (d.rules.imported?.length) {
        for (const s of d.rules.imported) {
          out.push({ t: "h3", text: s.heading });
          const b = list("ul", s.lines);
          if (b) out.push(b);
        }
      } else {
        const b = list("ul", [
          t(d.rules.checkIn) && `Check-in is from ${t(d.rules.checkIn)}.`,
          t(d.rules.checkOut) && `Please check out by ${t(d.rules.checkOut)}.`,
          d.rules.maxGuests.trim() && `The home is for up to ${d.rules.maxGuests.trim()} guests.`,
          d.rules.pets,
          d.rules.smoking,
          d.rules.quietFrom && d.rules.quietTo && `Quiet hours are ${t(d.rules.quietFrom)} to ${t(d.rules.quietTo)}.`,
        ].filter((x): x is string => !!x));
        if (b) out.push(b);
      }
      // Always included, as in the House rules generator.
      const all = out.flatMap((b) => (b.t === "ul" ? b.items : b.t === "h3" ? [b.text] : [])).join(" ");
      const extra = [/part(y|ies)|events/i.test(all) ? "" : st.noParties, /assistance dogs/i.test(all) ? "" : st.assistanceDogs].filter(Boolean);
      if (extra.length) out.push({ t: "ul", items: extra });
      return out;
    }
    case "safety": {
      const numbers: Block = { t: "numbers", rows: emergencyNumbers(d.nation, c).map((r) => [r.label, r.number]) };
      const address: Block = { t: "callout", text: `The address for emergency services: ${fullAddress(d) || "[add the full address and postcode]"}` };
      if (leaveOut) return [numbers, address];
      return blocks(
        numbers,
        address,
        d.safety.water.trim() ? p(`Water problems: contact the water supplier, ${d.safety.water.trim()}.`) : null,
        kv([
          ["Nearest A&E", d.safety.ae],
          ["Nearest pharmacy", d.safety.pharmacy],
        ]),
        { t: "h3", text: "Fire escape plan" },
        p(d.safety.fireEscape),
        kv([
          ["Fire extinguisher", d.safety.extinguisher],
          ["Fire blanket", d.safety.blanket],
          ["First aid kit", d.safety.firstAid],
          ["Smoke and CO alarms", d.safety.alarms],
        ]),
        p(st.alarms),
        { t: "h3", text: "If you smell gas" },
        list("ol", c.emergency.gasSteps.map((x, i) => (i === 0 && d.nation ? `${x} (${c.emergency.nations[d.nation].gas.number})` : x))),
        kv([
          ["Stopcock (water shut-off)", d.heating.stopcock],
          ["Fuse box", d.heating.fuseBox],
        ]),
        d.safety.lockedOut ? p(st.lockedOut) : null,
        p(`${c.wording.numbersChecked} ${formatShort(c.emergency.checked)}.`, true),
      );
    }
    case "local": {
      const sorted = sortPlaces(d.local.places, c);
      const out: Block[] = [];
      for (const cat of c.placeCategories) {
        const xs = sorted.filter((x) => x.category === cat.id);
        if (!xs.length) continue;
        out.push({ t: "h3", text: cat.label });
        out.push({ t: "ul", items: xs.map((x) => `${placeText(x)}${x.note.trim() ? `: ${x.note.trim()}` : ""}`) });
      }
      return out;
    }
    case "around":
      return blocks(kv([["Nearest station", d.around.station], ["Buses", d.around.buses], ["Taxis", d.around.taxis], ["Parking permits", d.around.permits], ["EV charging", d.around.ev]]));
    case "checkout":
      return blocks(
        kv([["Check-out", t(d.checkout.checkoutTime) && `by ${t(d.checkout.checkoutTime)}`], ["Keys", d.checkout.keyReturn]]),
        list("ol", d.checkout.tasks),
        p(d.checkout.thanks),
        d.checkout.review ? p(d.checkout.reviewText) : null,
      );
    case "contact":
      return blocks(
        d.contact.method === "platform" ? p(st.platformContact) : null,
        d.contact.method === "direct" ? kv([["Phone", d.contact.phone], ["Email", d.contact.email]]) : null,
        kv([["Contact hours", d.contact.hours]]),
        d.contact.managed ? p(st.managed) : null,
        p(d.contact.emergency),
        p(c.emergency.callLine),
      );
    default: {
      const n = Number(id.replace("custom", "")) - 1;
      return blocks(p(d.custom[n]?.text));
    }
  }
}

function formatShort(iso: string) {
  const [y, m, dd] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, dd)).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/**
 * The guide's sections in order with resolved text. The Safety section is
 * always in. For the phone version, Quick facts comes first and "Leave out"
 * sections are dropped (Safety keeps its numbers and address).
 */
export function buildGuide(d: GuideData, s: Settings, c: Content, mode: "print" | "phone" = "print"): GuideSection[] {
  const defs = new Map(c.sections.map((x) => [x.id, x]));
  let ids = activeSections(s, c);
  if (mode === "phone") ids = ["quick" as SectionId, ...ids.filter((x) => x !== "quick" && x !== "cover")].filter((x) => x === "safety" || !s.phoneLeaveOut.includes(x));
  return ids.map((id) => {
    const def = defs.get(id)!;
    const n = id.startsWith("custom") ? Number(id.replace("custom", "")) - 1 : -1;
    const title = n >= 0 ? d.custom[n]?.title.trim() || def.title : id === "cover" ? d.cover.propertyName.trim() || "Welcome" : def.title;
    return { id, title, icon: def.icon, locked: !!def.locked, emergency: id === "safety", blocks: sectionBlocks(id, d, c, mode === "phone" && s.phoneLeaveOut.includes(id)) };
  });
}

/** The whole guide as plain text (Copy text). */
export function guideText(sections: GuideSection[]): string {
  return sections
    .map((s) => {
      const lines = [s.title.toUpperCase()];
      for (const b of s.blocks) {
        if (b.t === "p" || b.t === "callout") lines.push(b.text);
        else if (b.t === "h3") lines.push("", b.text);
        else if (b.t === "ul") lines.push(...b.items.map((x) => `• ${x}`));
        else if (b.t === "ol") lines.push(...b.items.map((x, i) => `${i + 1}. ${x}`));
        else lines.push(...b.rows.map(([k, v]) => `${k}: ${v}`));
      }
      return lines.join("\n");
    })
    .join("\n\n");
}

/* ------------------------------------------------------------ sections: on/off and order */

export function setSectionOn(s: Settings, id: SectionId, on: boolean, c: Content): Settings {
  const def = c.sections.find((x) => x.id === id);
  if (def?.locked || def?.fixed) return s;
  return { ...s, off: on ? s.off.filter((x) => x !== id) : [...new Set([...s.off, id])] };
}
/** Move a section up (-1) or down (+1). The cover stays first. */
export function moveSection(s: Settings, id: SectionId, by: number, c: Content): Settings {
  const fixed = new Set(c.sections.filter((x) => x.fixed).map((x) => x.id));
  const i = s.order.indexOf(id);
  const j = i + by;
  if (i < 0 || j < 0 || j >= s.order.length || fixed.has(id) || fixed.has(s.order[j])) return s;
  const order = [...s.order];
  [order[i], order[j]] = [order[j], order[i]];
  return { ...s, order };
}
/** Drag-and-drop: put `id` where `target` is. */
export function placeSection(s: Settings, id: SectionId, target: SectionId, c: Content): Settings {
  const fixed = new Set(c.sections.filter((x) => x.fixed).map((x) => x.id));
  if (id === target || fixed.has(id) || fixed.has(target)) return s;
  const order = s.order.filter((x) => x !== id);
  order.splice(order.indexOf(target) + (s.order.indexOf(id) < s.order.indexOf(target) ? 1 : 0), 0, id);
  return { ...s, order };
}

/** Is a section complete enough for its tick? */
export function sectionComplete(id: SectionId, d: GuideData): boolean {
  switch (id) {
    case "cover":
      return filled(d.cover.propertyName) && !!d.nation;
    case "quick":
      return filled(d.wifi.name) && filled(d.safety.address);
    case "arrival":
      return itemDone("getIn", d) && itemDone("checkinSteps", d) && itemDone("parking", d);
    case "wifi":
      return itemDone("wifi", d);
    case "heating":
      return itemDone("heatingHowTo", d) && itemDone("hotWater", d);
    case "kitchen":
      return Object.values(d.kitchen.appliances).some((a) => a.on);
    case "bins":
      return itemDone("bins", d);
    case "rules":
      return itemDone("houseRules", d);
    case "safety":
      return itemDone("emergencies", d) && itemDone("fireEscape", d) && itemDone("firstAid", d);
    case "local":
      return itemDone("places", d);
    case "around":
      return filled(d.around.station) || filled(d.around.buses);
    case "checkout":
      return itemDone("checkoutTime", d);
    case "contact":
      return hasContact(d) && filled(d.contact.hours);
    default: {
      const n = Number(id.replace("custom", "")) - 1;
      return filled(d.custom[n]?.title) && filled(d.custom[n]?.text);
    }
  }
}

/* ------------------------------------------------------------ colour */

const hexRgb = (h: string) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(h.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as [number, number, number];
};
const lum = ([r, g, b]: number[]) => {
  const f = (v: number) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
export const contrast = (a: string, b: string) => {
  const x = hexRgb(a);
  const y = hexRgb(b);
  if (!x || !y) return 1;
  const [l1, l2] = [lum(x), lum(y)].sort((m, n) => n - m);
  return (l1 + 0.05) / (l2 + 0.05);
};
const toHex = (rgb: number[]) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`.toUpperCase();

/** The accent as used: darkened step by step until text in it (and white text on it) meets WCAG AA (4.5:1). */
export function ensureContrast(accent: string, bg = "#FFFFFF", min = 4.5): { color: string; adjusted: boolean; note: string } {
  let rgb = hexRgb(accent) ?? [91, 63, 160];
  const start = toHex(rgb);
  let guard = 0;
  while (contrast(toHex(rgb), bg) < min && guard++ < 100) rgb = rgb.map((v) => v * 0.94) as [number, number, number];
  const color = toHex(rgb);
  const adjusted = color !== start || !hexRgb(accent);
  return { color, adjusted, note: adjusted ? `We darkened your colour to ${color} so text stays easy to read (WCAG AA).` : "" };
}

/* ------------------------------------------------------------ imports (shared device format) */

export type ImportSource = { kind: string; source?: string; data: unknown };
export type Imported = { kind: string; tool: string; fields: string[] };

const TOOL_NAMES: Record<string, string> = { "house-rules": "House rules generator", "listing-text": "Description builder", "my-property": "Guest message generator" };
/** My property keys → guide paths. */
const PROFILE_MAP: Record<string, string[]> = {
  propertyName: ["cover.propertyName"],
  hostName: ["cover.hostName"],
  checkInTime: ["arrival.checkInTime", "rules.checkIn"],
  checkOutTime: ["checkout.checkoutTime", "rules.checkOut"],
  quietFrom: ["rules.quietFrom"],
  quietTo: ["rules.quietTo"],
  wifiName: ["wifi.name"],
  wifiPassword: ["wifi.password"],
  parking: ["arrival.parking"],
  station: ["around.station"],
  pets: ["rules.pets"],
  supportHours: ["contact.hours"],
  emergency: ["contact.emergency"],
  accessMethod: ["arrival.accessMethod"],
  address: ["safety.address"],
  postcode: ["safety.postcode"],
};
const NATIONS = ["england", "wales", "scotland", "ni"];

/**
 * Import from the other tools. Only fills what the host hasn't filled
 * (a field still at its default counts as empty); never overwrites.
 */
export function importShared(sources: ImportSource[], current: GuideData, c: Content): { data: GuideData; imported: Imported[] } {
  const base = defaultData(c);
  let d = current;
  const imported: Imported[] = [];
  const untouched = (path: string) => {
    const v = getPath(d, path);
    const b = getPath(base, path);
    if (Array.isArray(v)) return v.every((x) => typeof x !== "string" || !x.trim()) || JSON.stringify(v) === JSON.stringify(b);
    return v === undefined || v === null || v === "" || JSON.stringify(v) === JSON.stringify(b);
  };
  for (const src of sources) {
    const data = (src.data ?? {}) as Record<string, unknown>;
    const fields: string[] = [];
    const put = (path: string, value: unknown) => {
      if (value === undefined || value === null || (typeof value === "string" && !value.trim()) || (Array.isArray(value) && !value.length)) return;
      if (!untouched(path)) return;
      d = setPath(d, path, typeof value === "string" ? value.trim() : value);
      fields.push(path);
    };
    const profile = data.profile && typeof data.profile === "object" ? (data.profile as Record<string, unknown>) : {};
    for (const [k, v] of Object.entries(profile)) if (typeof v === "string") for (const path of PROFILE_MAP[k] ?? []) put(path, v);
    if (typeof profile.nation === "string" && NATIONS.includes(profile.nation) && !d.nation) {
      d = { ...d, nation: profile.nation as Nation };
      fields.push("nation");
    }
    if (src.kind === "house-rules") {
      const sections = Array.isArray(data.sections) ? (data.sections as { heading?: unknown; lines?: unknown }[]).filter((s) => typeof s.heading === "string" && Array.isArray(s.lines)).map((s) => ({ heading: s.heading as string, lines: (s.lines as unknown[]).filter((l): l is string => typeof l === "string") })) : [];
      if (sections.length && !d.rules.imported) {
        d = { ...d, rules: { ...d.rules, imported: sections } };
        fields.push("rules.imported");
      }
      if (Array.isArray(data.checkoutTasks)) put("checkout.tasks", (data.checkoutTasks as unknown[]).filter((x): x is string => typeof x === "string" && !!x.trim()));
    }
    if (src.kind === "listing-text") {
      const g = (data.guide ?? {}) as { places?: unknown; amenities?: unknown; floorLift?: unknown };
      if (Array.isArray(g.places) && !d.local.places.some((x) => x.name.trim())) {
        const places = (g.places as { name?: unknown; minutes?: unknown; mode?: unknown; category?: unknown }[])
          .filter((x) => typeof x.name === "string" && x.name.trim())
          .slice(0, c.limits.places)
          .map((x, i): Place => ({ id: `imp${i}`, name: String(x.name).trim(), category: typeof x.category === "string" && c.placeCategories.some((k) => k.id === x.category) ? x.category : "other", minutes: typeof x.minutes === "number" ? x.minutes : null, mode: typeof x.mode === "string" && c.modes.includes(x.mode) ? x.mode : "walk", note: "" }));
        if (places.length) {
          d = { ...d, local: { places } };
          fields.push("local.places");
        }
      }
      if (Array.isArray(g.amenities)) {
        const on = c.appliances.filter((a) => (g.amenities as unknown[]).some((x) => typeof x === "string" && (x.toLowerCase() === a.id || x.toLowerCase().includes(a.label.toLowerCase()))));
        const fresh = on.filter((a) => !d.kitchen.appliances[a.id]);
        if (fresh.length) {
          d = { ...d, kitchen: { ...d.kitchen, appliances: { ...d.kitchen.appliances, ...Object.fromEntries(fresh.map((a) => [a.id, { on: true, note: "" }])) } } };
          fields.push("kitchen.appliances");
        }
      }
      put("arrival.floorLift", typeof g.floorLift === "string" ? g.floorLift : "");
    }
    if (fields.length) imported.push({ kind: src.kind, tool: TOOL_NAMES[src.kind] ?? src.source ?? src.kind, fields });
  }
  return { data: d, imported };
}

/** What the guide shares with the Guest message generator (“see your welcome guide”). */
export function guideHandoffData(d: GuideData) {
  const profile: Record<string, string> = {
    propertyName: d.cover.propertyName,
    hostName: d.cover.hostName,
    checkInTime: d.arrival.checkInTime,
    checkOutTime: d.checkout.checkoutTime,
    quietFrom: d.rules.quietFrom,
    quietTo: d.rules.quietTo,
    wifiName: d.wifi.name,
    wifiPassword: d.wifi.password,
    parking: d.arrival.noParking ? "" : d.arrival.parking,
    station: d.around.station,
  };
  const appliances = Object.entries(d.kitchen.appliances).filter(([, a]) => a.on).map(([id]) => id);
  return { profile: Object.fromEntries(Object.entries(profile).map(([k, v]) => [k, (v ?? "").trim()]).filter(([, v]) => v)), appliances, hasGuide: true };
}

/* ------------------------------------------------------------ properties and the project file */

export type GuideRec = { id: string; name: string; data: GuideData; settings: Settings; photo: string | null };
export const newGuideId = () => Math.random().toString(36).slice(2, 10);

/** An independent copy (deep), for a similar property. */
export function duplicateGuide(g: GuideRec): GuideRec {
  return { ...(JSON.parse(JSON.stringify(g)) as GuideRec), id: newGuideId(), name: `${g.name} (copy)` };
}

export const PROJECT_FORMAT = "vaforbnb-welcome-guide";
export function projectFile(guides: GuideRec[], now = new Date()): string {
  return JSON.stringify({ format: PROJECT_FORMAT, version: 1, savedAt: now.toISOString(), guides }, null, 2);
}
/** Open a project file: every guide is checked and merged over today's defaults. */
export function parseProject(text: string, c: Content): GuideRec[] {
  let o: { format?: unknown; version?: unknown; guides?: unknown };
  try {
    o = JSON.parse(text);
  } catch {
    throw new Error("That file isn't a welcome guide project file.");
  }
  if (o.format !== PROJECT_FORMAT || o.version !== 1 || !Array.isArray(o.guides) || !o.guides.length) throw new Error("That file isn't a welcome guide project file.");
  return (o.guides as Partial<GuideRec>[]).slice(0, 50).map((g) => ({
    id: typeof g.id === "string" ? g.id : newGuideId(),
    name: typeof g.name === "string" && g.name.trim() ? g.name.slice(0, 80) : "My property",
    data: mergeData(c, g.data),
    settings: mergeSettings(c, g.settings),
    photo: typeof g.photo === "string" && g.photo.startsWith("data:image/") ? g.photo : null,
  }));
}

/** "What this means". */
export function whatThisMeans(d: GuideData, c: Content): string {
  const r = exportReady(d);
  const strength = guideStrength(d, c.weights).percent;
  const q = questionsAnswered(d, c.questions);
  if (!r.ready) return `${c.wording.notReady} Still needed: ${joinList(r.missing.map((m) => m.label.toLowerCase()))}.`;
  return `${c.wording.ready} Your guide is ${strength}% complete and answers ${q.count} of the ${q.total} questions guests ask most.`;
}
