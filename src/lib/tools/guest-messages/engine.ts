/**
 * Guest message generator: the template engine and safety checker. Small,
 * pure functions; everything they use (templates, word lists, limits,
 * messages) comes from the stored library.
 */
import { formatTime } from "@/lib/tools/format";
import { contactMatches } from "@/lib/tools/title-checker/check";
import { findLoose, type Span } from "@/lib/tools/listing-text";
import { checkLibrary, isDirect, situationById, type Channel, type Content, type Length, type Library, type Profile, type Rules, type Situation, type Template, type Tone } from "./content";

export type Values = Record<string, string>;
export type Selection = { situation: string; variant?: string; channel: Channel; tone: Tone; length: Length };

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

const utc = (iso: string) => {
  const m = ISO.exec(iso.trim());
  return m ? new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))) : null;
};
/** "2027-03-14" → "Sunday 14 March". */
export function formatLongDate(iso: string): string {
  const d = utc(iso);
  return d ? `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}` : iso;
}
/** "2027-03-14", "10:00" → "Sun 14 Mar, 10am". */
export function formatShortDateTime(iso: string, time?: string): string {
  const d = utc(iso);
  if (!d) return iso;
  const s = `${DAYS[d.getUTCDay()].slice(0, 3)} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3)}`;
  return time ? `${s}, ${formatTime(time)}` : s;
}
export function addDays(iso: string, n: number): string {
  const d = utc(iso);
  if (!d) return iso;
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const nightsBetween = (a: string, b: string) => {
  const x = utc(a);
  const y = utc(b);
  return x && y ? Math.round((y.getTime() - x.getTime()) / 86400000) : 0;
};

/* ------------------------------------------------------------ templates */

export const defaultVariant = (s: Situation | undefined) => s?.variants?.[0]?.id;
/** Public review replies always use the public-reply channel. */
export const effectiveChannel = (s: Situation | undefined, channel: Channel): Channel => (s?.publicReply ? "public-reply" : channel);

/**
 * The template for a selection. Fallback order: the exact channel, then the
 * "any" channel; within each, the chosen tone then Friendly; within each,
 * the chosen length then the other one.
 */
export function pickTemplate(sel: Selection, lib: Library): { template: Template; fellBack: ("channel" | "tone" | "length")[] } | null {
  const s = situationById(lib, sel.situation);
  if (!s) return null;
  const variant = sel.variant ?? defaultVariant(s);
  const channel = effectiveChannel(s, sel.channel);
  const pool = lib.templates.filter((t) => t.situation === s.id && (t.variant ?? defaultVariant(s)) === variant);
  const other: Length = sel.length === "brief" ? "standard" : "brief";
  for (const ch of [channel, "any"] as Channel[]) {
    for (const tone of [sel.tone, "friendly"] as Tone[]) {
      for (const len of [sel.length, other]) {
        const t = pool.find((x) => (x.channel ?? "any") === ch && (x.tone ?? "friendly") === tone && (x.length ?? "standard") === len);
        if (t) {
          const fellBack: ("channel" | "tone" | "length")[] = [];
          if (ch !== channel) fellBack.push("channel");
          if (tone !== sel.tone) fellBack.push("tone");
          if (len !== sel.length) fellBack.push("length");
          return { template: t, fellBack };
        }
      }
    }
  }
  return null;
}

const PLACEHOLDER = /\{([A-Za-z][A-Za-z0-9]*)\}/g;
const OPTIONAL = /\[\[([\s\S]*?)\]\]/g;
export const placeholdersIn = (s: string) => [...new Set([...s.matchAll(PLACEHOLDER)].map((m) => m[1]))];
/** Fields used outside [[optional]] parts: required unless the template says otherwise. */
export const requiredFields = (t: Template) => t.required ?? placeholdersIn(t.body.replace(OPTIONAL, ""));

/** "[Guest name]": how an empty required field shows in the message. */
export const emptyLabel = (lib: Library, key: string) => `[${lib.fields[key]?.label ?? key}]`;

/** A field's value as it reads in a message: dates "Sunday 14 March", times "3pm". */
export function formatValue(lib: Library, key: string, raw: string, publicReply = false): string {
  const v = (raw ?? "").trim();
  if (!v) return "";
  const type = lib.fields[key]?.type;
  if (type === "date") return formatLongDate(v);
  if (type === "time") return formatTime(v);
  // Public replies use the first name only.
  if (key === "guestName" && publicReply) return v.split(/\s+/)[0];
  return v;
}

/** The value for a field: this message's own value, else My property. */
export const valueOf = (lib: Library, key: string, values: Values, profile: Profile) => {
  const own = values[key];
  if (own !== undefined && own.trim() !== "") return own;
  const p = lib.fields[key]?.profile;
  return p ? (profile[p] ?? "") : "";
};

/** Tidy spacing and punctuation left by optional parts. */
export function tidy(s: string): string {
  return s
    .replace(/[ \t]{2,}/g, " ")
    .replace(/ +([.,!?;:])/g, "$1")
    .replace(/([.!?])\s*\.(?!\.)/g, "$1")
    .replace(/,\s*,/g, ",")
    .replace(/ +\n/g, "\n")
    .trim();
}

/**
 * Fill a template. Optional [[parts]] are left out when any placeholder in
 * them is empty; empty required fields read "[Label]". Returns the text and
 * the empty required fields.
 */
export function fillTemplate(t: Template, values: Values, profile: Profile, lib: Library): { text: string; empty: string[]; subject: string } {
  const s = situationById(lib, t.situation);
  const pub = !!s?.publicReply || t.channel === "public-reply";
  const val = (k: string) => formatValue(lib, k, valueOf(lib, k, values, profile), pub);
  const empty: string[] = [];
  let body = t.body.replace(OPTIONAL, (_, part: string) => (placeholdersIn(part).every((k) => val(k)) ? part : ""));
  body = body.replace(PLACEHOLDER, (_, k: string) => {
    const v = val(k);
    if (v) return v;
    if (!empty.includes(k)) empty.push(k);
    return emptyLabel(lib, k);
  });
  const subjectSrc = t.subject ?? s?.subject ?? "";
  const subject = tidy(subjectSrc.replace(PLACEHOLDER, (_, k: string) => val(k) || emptyLabel(lib, k)));
  return { text: tidy(body), empty, subject };
}

/** Channel finishing: email gets a sign-off and optional contact details; SMS can get contact details. */
export function finish(text: string, channel: Channel, values: Values, profile: Profile, lib: Library): string {
  if (!isDirect(channel)) return text;
  const host = formatValue(lib, "hostName", valueOf(lib, "hostName", values, profile)) || emptyLabel(lib, "hostName");
  const contact = valueOf(lib, "contactDetails", values, profile).trim();
  if (channel === "direct-email" && text.endsWith(host)) {
    const body = text.slice(0, -host.length).trimEnd();
    return `${body}\n\nBest wishes,\n${host}${contact ? `\n${contact}` : ""}`;
  }
  return contact ? `${text}\n${contact}` : text;
}

/** Build the whole message for a selection. */
export function buildMessage(sel: Selection, values: Values, profile: Profile, lib: Library) {
  const picked = pickTemplate(sel, lib);
  if (!picked) return null;
  const s = situationById(lib, sel.situation)!;
  const channel = effectiveChannel(s, sel.channel);
  const f = fillTemplate(picked.template, values, profile, lib);
  return { ...f, text: finish(f.text, channel, values, profile, lib), template: picked.template, fellBack: picked.fellBack, channel, situation: s };
}

/* ------------------------------------------------------------ checker */

export type Severity = "blocking" | "warning";
export type IssueType = "phone" | "email" | "web" | "handle" | "offPlatform" | "earlyCodes" | "gating" | "incentive" | "argumentative" | "compensation" | "personal" | "tooLong" | "discrimination" | "empty" | "twentyFourSeven";
export type Issue = { type: IssueType; severity: Severity; label: string; message: string; spans: Span[]; fix?: "remove" };
export type CheckContext = {
  channel: Channel;
  situation?: Pick<Situation, "postBookingOnly" | "publicReply" | "reviewRequest">;
  /** The guest's name as typed (full name allowed). */
  guestName?: string;
  /** Names that must never count as discriminatory words (host, property). */
  names?: string[];
  /** Secret values (codes, passwords) to look for. */
  secrets?: string[];
};
export type CheckResult = { issues: Issue[]; passes: string[]; blocking: boolean };

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const spanOf = (text: string, start: number, end: number): Span => ({ start, end, text: text.slice(start, end) });
const byStart = (a: Span, b: Span) => a.start - b.start;

/** Whole-word matches; entries that start with a symbol ("% off", "24/7") match anywhere. */
function findWords(text: string, words: string[]): Span[] {
  const plain = words.filter((w) => /^[\p{L}\p{N}]/u.test(w) && /[\p{L}\p{N}]$/u.test(w));
  const symbol = words.filter((w) => !plain.includes(w) && w.trim());
  const out: Span[] = findLoose(text, plain).map(({ start, end, text: t }) => ({ start, end, text: t }));
  const lower = text.toLowerCase();
  for (const w of symbol) {
    const lw = w.toLowerCase();
    for (let i = lower.indexOf(lw); i >= 0; i = lower.indexOf(lw, i + 1)) out.push(spanOf(text, i, i + w.length));
  }
  return out.sort(byStart);
}

/** Phone numbers with spaces, +, dashes and brackets: "07700 900123", "+44 (0)20 7946 0000". */
function phoneMatches(text: string, min: number): Span[] {
  const out: Span[] = [];
  for (const m of text.matchAll(/(?:\+|\()?\d[\d\s\-().]*\d\)?/g)) {
    if ((m[0].match(/\d/g) ?? []).length < min) continue;
    out.push(spanOf(text, m.index, m.index + m[0].length));
  }
  return out;
}

function contactIssues(text: string, rules: Rules): Issue[] {
  const spans = [...contactMatches(text, rules.contact), ...phoneMatches(text, rules.contact.phoneMinDigits)];
  const sorted = spans.sort((a, b) => a.start - b.start || b.end - a.end);
  const unique = sorted.filter((s, i) => !sorted.slice(0, i).some((p) => s.start < p.end));
  const kind = (s: Span): IssueType => (/^@/.test(s.text) ? "handle" : /@/.test(s.text) ? "email" : /^[+(]?\d[\d\s\-().]*\d\)?$/.test(s.text.trim()) ? "phone" : "web");
  const labels: Record<string, string> = { phone: "Phone number found", email: "Email address found", web: "Web address found", handle: "Social handle found", offPlatform: "Off-platform invitation" };
  const groups = new Map<IssueType, Span[]>();
  for (const s of unique) groups.set(kind(s), [...(groups.get(kind(s)) ?? []), s]);
  const off = findWords(text, rules.offPlatform).filter((s) => !unique.some((u) => s.start < u.end && u.start < s.end));
  if (off.length) groups.set("offPlatform", off);
  return (["phone", "email", "web", "handle", "offPlatform"] as IssueType[])
    .filter((k) => groups.has(k))
    .map((k) => ({ type: k, severity: "blocking", label: labels[k], message: rules.messages.contact, spans: groups.get(k)!, fix: "remove" }));
}

/** Sentences, as spans. */
const sentences = (text: string): Span[] => [...text.matchAll(/[^.!?\n]+[.!?]*/g)].map((m) => spanOf(text, m.index, m.index + m[0].length));

/**
 * Check a message, including the host's edits. Returns issues (with match
 * positions and fixes), the checks that passed, and whether anything blocks.
 */
export function checkMessage(text: string, ctx: CheckContext, content: Content): CheckResult {
  const r = content.rules;
  const issues: Issue[] = [];
  const passes: string[] = [];
  const platform = !isDirect(ctx.channel);
  const pub = ctx.channel === "public-reply" || !!ctx.situation?.publicReply;

  // 1. Off-platform contact details (platforms and public replies only).
  if (platform) {
    const c = contactIssues(text, r);
    issues.push(...c);
    if (!c.length) passes.push("No contact details");
  }

  // 2. Codes and passwords before the booking is confirmed.
  if (!ctx.situation?.postBookingOnly) {
    const secretSpans = (ctx.secrets ?? []).filter((s) => s.trim().length >= 3).flatMap((s) => [...text.matchAll(new RegExp(escapeRe(s.trim()), "gi"))].map((m) => spanOf(text, m.index, m.index + m[0].length)));
    const spans = [...findWords(text, r.codeWords), ...secretSpans].sort(byStart);
    if (spans.length) issues.push({ type: "earlyCodes", severity: "blocking", label: "Code before booking", message: r.messages.earlyCodes, spans, fix: "remove" });
    else passes.push("No codes before booking");
  }

  // 3. Review gating or incentives.
  const gating = findWords(text, r.gating.phrases);
  if (gating.length) issues.push({ type: "gating", severity: "warning", label: gating.some((g) => /star/i.test(g.text)) ? "Asks for 5 stars" : "Review gating", message: r.messages.gating, spans: gating, fix: "remove" });
  const incentive = sentences(text).filter((s) => findWords(s.text, ["review", "reviews", "rating", "stars"]).length && findWords(s.text, r.gating.incentiveWords).length);
  if (incentive.length) issues.push({ type: "incentive", severity: "warning", label: "Offers something for a review", message: r.messages.gating, spans: incentive, fix: "remove" });
  if (ctx.situation?.reviewRequest && !gating.length && !incentive.length) passes.push("Asks every guest the same way");

  // 4. Public review replies.
  if (pub) {
    const before = issues.length;
    const arg = findWords(text, r.argumentative);
    if (arg.length) issues.push({ type: "argumentative", severity: "warning", label: "Argumentative wording", message: r.messages.publicReply, spans: arg });
    const comp = findWords(text, r.compensation);
    if (comp.length) issues.push({ type: "compensation", severity: "warning", label: "Mentions a refund or compensation", message: r.messages.publicReply, spans: comp });
    const extra = (ctx.guestName ?? "").trim().split(/\s+/).slice(1).filter((w) => w.length > 1);
    const personal = extra.flatMap((w) => [...text.matchAll(new RegExp(`(?<![\\p{L}])${escapeRe(w[0].toUpperCase() + w.slice(1))}(?![\\p{L}])`, "gu"))].map((m) => spanOf(text, m.index, m.index + m[0].length)));
    if (personal.length) issues.push({ type: "personal", severity: "warning", label: "Personal details (surname)", message: r.messages.publicReply, spans: personal, fix: "remove" });
    if ([...text].length > r.publicReplyMax) issues.push({ type: "tooLong", severity: "warning", label: `Longer than ${r.publicReplyMax} characters`, message: r.messages.publicReply, spans: [] });
    if (issues.length === before) passes.push("Calm and brief");
  }

  // 5. Discrimination (the House rules generator's list), ignoring names.
  const nameTokens = new Set([ctx.guestName ?? "", ...(ctx.names ?? [])].flatMap((n) => n.toLowerCase().split(/[^\p{L}]+/u)).filter(Boolean));
  const disc = findWords(text, content.discrimination).filter((s) => !nameTokens.has(s.text.toLowerCase()));
  if (disc.length) issues.push({ type: "discrimination", severity: "blocking", label: "Discriminatory wording", message: r.messages.discrimination, spans: disc });
  else passes.push("No discriminatory wording");

  // 6. Empty fields still showing as [Label].
  const labels = [...new Set(Object.values(content.fields).map((f) => `[${f.label}]`))];
  const empty = labels.flatMap((l) => [...text.matchAll(new RegExp(escapeRe(l), "g"))].map((m) => spanOf(text, m.index, m.index + m[0].length))).sort(byStart);
  if (empty.length) {
    const n = new Set(empty.map((e) => e.text)).size;
    issues.push({ type: "empty", severity: "warning", label: `${n} ${n === 1 ? "detail" : "details"} still empty`, message: r.messages.empty.replace("{n}", String(n)), spans: empty });
  } else passes.push("All details filled");

  // 7. 24/7 promises.
  const always = findWords(text, r.twentyFourSeven);
  if (always.length) issues.push({ type: "twentyFourSeven", severity: "warning", label: "Promises 24/7 cover", message: r.messages.twentyFourSeven, spans: always });

  return { issues, passes, blocking: issues.some((i) => i.severity === "blocking") };
}

/** One-click fix: remove the matched parts, with a connecting "on", "at" or "via" just before them, and tidy up. */
export function removeSpans(text: string, spans: Span[]): string {
  let out = text;
  for (const s of [...spans].sort((a, b) => b.start - a.start)) {
    let start = s.start;
    const lead = /(?:\s+(?:on|at|via|to|is|:))+\s*$/i.exec(out.slice(0, start));
    if (lead) start -= lead[0].length;
    out = out.slice(0, start) + out.slice(s.end);
  }
  return tidy(out.replace(/\s+([.,!?])/g, "$1"));
}

/* ------------------------------------------------------------ SMS */

const GSM = "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà";
const GSM_EXT = "^{}\\[~]|€\f";

/** Characters and SMS parts: 160 / 153 per part in GSM (extended characters count 2), or 70 / 67 when the text needs Unicode (emoji, curly quotes). */
export function smsParts(text: string, limits: Rules["smsLimits"] = { gsm: 160, gsmPart: 153, unicode: 70, unicodePart: 67 }) {
  const chars = [...text];
  const gsm = chars.every((c) => GSM.includes(c) || GSM_EXT.includes(c));
  const length = gsm ? chars.reduce((n, c) => n + (GSM_EXT.includes(c) ? 2 : 1), 0) : text.length; // UTF-16 units
  const [single, part] = gsm ? [limits.gsm, limits.gsmPart] : [limits.unicode, limits.unicodePart];
  const parts = length === 0 ? 0 : length <= single ? 1 : Math.ceil(length / part);
  return { encoding: gsm ? ("GSM" as const) : ("Unicode" as const), length, parts, perPart: parts > 1 ? part : single };
}

/* ------------------------------------------------------------ plan */

export type PlanInput = { checkIn?: string; checkOut?: string; guestRegister: boolean; channel: Channel; tone: Tone; length: Length; guestName?: string };
export type PlanItem = { step: number; situation: Situation; when: string; date: string | null; time: string | null; at: string; subject: string; text: string; check: CheckResult };

/** The stay sequence with suggested send times, each message filled from My property. */
export function buildPlan(profile: Profile, input: PlanInput, content: Content): PlanItem[] {
  const nights = input.checkIn && input.checkOut ? nightsBetween(input.checkIn, input.checkOut) : null;
  const out: PlanItem[] = [];
  for (const p of content.plan) {
    if (p.needsRegister && !input.guestRegister) continue;
    if (p.minNights && nights !== null && nights < p.minNights) continue;
    const s = situationById(content, p.situation);
    if (!s) continue;
    const base = p.anchor === "checkIn" ? input.checkIn : p.anchor === "checkOut" ? input.checkOut : undefined;
    const date = base && p.days !== undefined ? addDays(base, p.days) : null;
    const time = p.time ?? null;
    const values: Values = { guestName: input.guestName ?? "", checkInDate: input.checkIn ?? "" };
    const m = buildMessage({ situation: s.id, channel: input.channel, tone: input.tone, length: input.length }, values, profile, content);
    if (!m) continue;
    const check = checkMessage(m.text, { channel: m.channel, situation: s, guestName: input.guestName, names: [profile.hostName ?? "", profile.propertyName ?? ""], secrets: [profile.accessCode ?? "", profile.wifiPassword ?? ""] }, content);
    out.push({ step: out.length + 1, situation: s, when: p.when, date, time, at: date ? formatShortDateTime(date, time ?? undefined) : p.when, subject: m.subject, text: m.text, check });
  }
  return out;
}

/* ------------------------------------------------------------ My property imports */

export type ImportSource = { kind: string; source?: string; data: unknown };

/** Fill My property from other tools' shared device format ("welcome-guide", "house-rules"), never overwriting what the host has filled. */
export function importProfile(current: Profile, sources: ImportSource[], lib: Library): { profile: Profile; fields: string[] } {
  const keys = new Set(Object.values(lib.fields).map((f) => f.profile).filter(Boolean) as string[]);
  const next = { ...current };
  const fields: string[] = [];
  for (const s of sources) {
    const p = (s.data as { profile?: unknown })?.profile;
    if (!p || typeof p !== "object") continue;
    for (const [k, v] of Object.entries(p as Record<string, unknown>)) {
      if (!keys.has(k) || typeof v !== "string" || !v.trim()) continue;
      if ((next[k] ?? "").trim()) continue;
      next[k] = v.trim();
      fields.push(k);
    }
  }
  return { profile: next, fields };
}

/* ------------------------------------------------------------ admin validation */

/** Validate a template before saving (admin editor). Returns error messages; empty = OK. */
export function validateTemplate(t: Template, content: Content): string[] {
  const errors: string[] = [];
  const s = situationById(content, t.situation);
  if (!s) errors.push(`Unknown situation “${t.situation}”.`);
  if (s?.variants?.length && t.variant && !s.variants.some((v) => v.id === t.variant)) errors.push(`Unknown variant “${t.variant}” for this situation.`);
  if (!t.body.trim()) errors.push("The message is empty.");
  const used = placeholdersIn(t.body);
  for (const k of used) if (!t.fields.includes(k)) errors.push(`{${k}} is used in the message but missing from the fields.`);
  for (const k of t.fields) if (!used.includes(k)) errors.push(`The field ${k} is listed but not used in the message.`);
  for (const k of t.fields) if (!content.fields[k]) errors.push(`The field ${k} isn't in the field dictionary.`);
  if ((t.body.match(/\[\[/g) ?? []).length !== (t.body.match(/\]\]/g) ?? []).length) errors.push("An [[optional part]] isn't closed.");
  if (s && !s.postBookingOnly) for (const k of t.fields) if (content.fields[k]?.type === "secret") errors.push(`${content.fields[k].label} can only be used after booking.`);
  const channel = t.channel ?? "any";
  if (!isDirect(channel)) {
    const plain = t.body.replace(PLACEHOLDER, "x").replace(/\[\[|\]\]/g, "");
    if (contactIssues(plain, content.rules).length) errors.push("Platform templates can't contain contact details, links or off-platform invitations.");
  }
  const check = checkMessage(t.body.replace(PLACEHOLDER, "x"), { channel: isDirect(channel) ? channel : "airbnb", situation: s }, content);
  for (const i of check.issues) if (i.type === "discrimination" || i.type === "gating" || i.type === "incentive" || i.type === "twentyFourSeven") errors.push(`${i.label}: ${i.message}`);
  return errors;
}

/** Validate the whole library before saving: structure, then every template. Returns error messages. */
export function validateLibrary(lib: Library, discrimination: string[]): string[] {
  try {
    checkLibrary(lib);
  } catch (e) {
    return [(e as Error).message];
  }
  const content: Content = { ...lib, discrimination };
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const s of lib.situations) {
    if (!s.id || !s.label) errors.push("Every situation needs an id and a name.");
    if (ids.has(s.id)) errors.push(`Two situations share the id “${s.id}”.`);
    ids.add(s.id);
    if (!lib.groups.some((g) => g.id === s.group)) errors.push(`${s.label}: unknown group “${s.group}”.`);
    if (!lib.templates.some((t) => t.situation === s.id)) errors.push(`${s.label}: no template yet.`);
  }
  lib.templates.forEach((t, i) => {
    for (const e of validateTemplate(t, content)) errors.push(`Template ${i + 1} (${t.situation}${t.variant ? ` · ${t.variant}` : ""} · ${t.channel ?? "any"} · ${t.tone ?? "friendly"}): ${e}`);
  });
  for (const p of lib.plan) if (!ids.has(p.situation)) errors.push(`Message plan step ${p.step}: unknown situation “${p.situation}”.`);
  return errors;
}
