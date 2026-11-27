/** Guest message generator: what's kept on the device (properties, the current message, saved messages). */
import type { Channel, Length, Library, Profile, Tone } from "./content";
import { emptyLabel, fillTemplate, formatValue, valueOf, type Values } from "./engine";

export type PropertyRec = { id: string; name: string; profile: Profile };
export type Current = { situation: string; variant?: string; channel: Channel; tone: Tone; length: Length; values: Values; edited: string | null };
export type SavedMessage = { id: string; name: string; situation: string; variant?: string; channel: Channel; tone: Tone; text: string; createdAt: string };

export const newId = () => Math.random().toString(36).slice(2, 10);

export const defaultCurrent = (lib: Library): Current => ({ situation: lib.situations[0]?.id ?? "", channel: "airbnb", tone: "friendly", length: "standard", values: {}, edited: null });

export function cleanProperties(x: unknown): PropertyRec[] {
  if (!Array.isArray(x)) return [];
  return x
    .filter((p): p is PropertyRec => !!p && typeof p === "object" && typeof (p as PropertyRec).id === "string" && typeof (p as PropertyRec).name === "string")
    .map((p) => ({ id: p.id, name: p.name.slice(0, 80), profile: Object.fromEntries(Object.entries(p.profile ?? {}).filter(([, v]) => typeof v === "string")) as Profile }));
}

export function cleanSaved(x: unknown): SavedMessage[] {
  if (!Array.isArray(x)) return [];
  return x.filter((m): m is SavedMessage => !!m && typeof m === "object" && typeof (m as SavedMessage).id === "string" && typeof (m as SavedMessage).text === "string").slice(0, 200);
}

/**
 * Turn a filled (and maybe edited) message back into a reusable template:
 * this message's values become {placeholders} again, and so do "[Label]"
 * gaps, so a saved version fills in for the next guest.
 */
export function toTemplateText(text: string, values: Values, profile: Profile, lib: Library, publicReply = false): string {
  const pairs: [string, string][] = [];
  for (const key of Object.keys(lib.fields)) {
    pairs.push([emptyLabel(lib, key), `{${key}}`]);
    const shown = formatValue(lib, key, valueOf(lib, key, values, profile), publicReply);
    if (shown.length >= 3) pairs.push([shown, `{${key}}`]);
  }
  // Longest first, so "Canal View Flat" wins over "Canal".
  pairs.sort((a, b) => b[0].length - a[0].length);
  let out = text;
  const seen = new Set<string>();
  for (const [from, to] of pairs) {
    if (seen.has(from)) continue;
    seen.add(from);
    out = out.split(from).join(to);
  }
  return out;
}

/** Fill a saved version with today's details. */
export function fillSaved(m: SavedMessage, values: Values, profile: Profile, lib: Library): string {
  const fields = [...new Set([...m.text.matchAll(/\{([A-Za-z][A-Za-z0-9]*)\}/g)].map((x) => x[1]))];
  const f = fillTemplate({ situation: m.situation, body: m.text, fields }, values, profile, lib);
  return f.text;
}

export function searchSaved(list: SavedMessage[], q: string, lib: Library): SavedMessage[] {
  const t = q.trim().toLowerCase();
  if (!t) return list;
  return list.filter((m) => [m.name, m.text, lib.situations.find((s) => s.id === m.situation)?.label ?? ""].some((x) => x.toLowerCase().includes(t)));
}

/** Search the situation menu by name and "use when". */
export function searchSituations(lib: Library, q: string) {
  const t = q.trim().toLowerCase();
  if (!t) return lib.situations;
  const words = t.split(/\s+/);
  return lib.situations.filter((s) => {
    const hay = `${s.label} ${s.useWhen} ${s.variants?.map((v) => v.label).join(" ") ?? ""}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}
