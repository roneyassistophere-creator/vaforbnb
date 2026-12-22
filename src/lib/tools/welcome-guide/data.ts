/** Welcome guide builder: the guide's data and design settings (kept on the device). */
import type { Content, Nation, SectionId } from "./content";

export type Place = { id: string; name: string; category: string; minutes: number | null; mode: string; note: string; featured?: "supermarket" | "station" };
export type Appliance = { on: boolean; note: string };

export type GuideData = {
  nation: Nation | "";
  cover: { propertyName: string; hostName: string; tone: "friendly" | "professional"; welcome: string; photo: boolean };
  quick: { overrides: Partial<Record<QuickKey, string>> };
  arrival: { checkInTime: string; accessMethod: string; steps: string[]; parking: string; noParking: boolean; floorLift: string; luggage: string };
  wifi: { name: string; password: string; security: string; hidden: boolean; router: string; drops: string; tv: string };
  heating: { type: string; thermostat: string; howTo: string; hotWater: string; fuseBox: string; stopcock: string; gasShutoff: string };
  kitchen: { appliances: Record<string, Appliance>; hob: string; spares: string };
  bins: { whatGoesWhere: string[]; location: string; days: string; overfill: boolean };
  rules: { imported: { heading: string; lines: string[] }[] | null; checkIn: string; checkOut: string; maxGuests: string; pets: string; smoking: string; quietFrom: string; quietTo: string };
  safety: { address: string; postcode: string; ae: string; pharmacy: string; fireEscape: string; fireEscapeConfirmed: boolean; extinguisher: string; blanket: string; firstAid: string; alarms: string; water: string; lockedOut: boolean };
  local: { places: Place[] };
  around: { station: string; buses: string; taxis: string; permits: string; ev: string };
  checkout: { checkoutTime: string; keyReturn: string; tasks: string[]; thanks: string; review: boolean; reviewText: string };
  contact: { method: "" | "platform" | "direct"; phone: string; email: string; hours: string; emergency: string; managed: boolean };
  custom: { title: string; text: string }[];
};

export type QuickKey = "wifi" | "checkIn" | "checkOut" | "quiet" | "bins" | "contactHours" | "emergency" | "address" | "supermarket" | "station";

export type Settings = {
  order: SectionId[];
  off: SectionId[];
  pageSize: "A5" | "A4";
  style: string;
  accent: string;
  newPage: boolean;
  coverPhoto: boolean;
  footer: boolean;
  /** Phone-friendly version: sections left out. */
  phoneLeaveOut: SectionId[];
};

export function defaultData(c: Content): GuideData {
  return {
    nation: "",
    cover: { propertyName: "", hostName: "", tone: "friendly", welcome: c.starter.welcome.friendly, photo: false },
    quick: { overrides: {} },
    arrival: { checkInTime: "15:00", accessMethod: "", steps: [...c.starter.arrivalSteps], parking: "", noParking: false, floorLift: "", luggage: "" },
    wifi: { name: "", password: "", security: "WPA/WPA2", hidden: false, router: "", drops: c.starter.wifiDrops, tv: "" },
    heating: { type: "", thermostat: "", howTo: "", hotWater: "", fuseBox: "", stopcock: "", gasShutoff: "" },
    kitchen: { appliances: {}, hob: "", spares: "" },
    bins: { whatGoesWhere: [...c.starter.bins], location: "", days: "", overfill: true },
    rules: { imported: null, checkIn: "15:00", checkOut: "11:00", maxGuests: "", pets: "", smoking: "No smoking inside.", quietFrom: "22:00", quietTo: "08:00" },
    safety: { address: "", postcode: "", ae: "", pharmacy: "", fireEscape: c.starter.fireEscape, fireEscapeConfirmed: false, extinguisher: "", blanket: "", firstAid: "", alarms: "", water: "", lockedOut: true },
    local: { places: [] },
    around: { station: "", buses: "", taxis: "", permits: "", ev: "" },
    checkout: { checkoutTime: "11:00", keyReturn: c.starter.keyReturn, tasks: [], thanks: c.starter.thanks, review: true, reviewText: c.starter.review },
    contact: { method: "", phone: "", email: "", hours: "", emergency: "", managed: false },
    custom: [
      { title: "", text: "" },
      { title: "", text: "" },
      { title: "", text: "" },
    ],
  };
}

export function defaultSettings(c: Content): Settings {
  return {
    order: c.sections.map((s) => s.id),
    off: c.sections.filter((s) => !s.defaultOn).map((s) => s.id),
    pageSize: "A5",
    style: c.themes[0]?.id ?? "clean",
    accent: c.swatches[0] ?? "#14212B",
    newPage: true,
    coverPhoto: true,
    footer: true,
    phoneLeaveOut: [],
  };
}

/** Deep-merge saved data over the defaults (fields added in later versions get their defaults). */
export function mergeData(c: Content, saved: unknown): GuideData {
  const base = defaultData(c);
  if (!saved || typeof saved !== "object") return base;
  const s = saved as Record<string, unknown>;
  const out = { ...base } as Record<string, unknown>;
  for (const k of Object.keys(base) as (keyof GuideData)[]) {
    const v = s[k];
    if (v === undefined || v === null) continue;
    const b = base[k];
    if (typeof b === "object" && b !== null && !Array.isArray(b) && typeof v === "object" && !Array.isArray(v)) out[k] = { ...b, ...(v as object) };
    else if (typeof b === typeof v || (Array.isArray(b) && Array.isArray(v))) out[k] = v;
  }
  return out as GuideData;
}

export function mergeSettings(c: Content, saved: unknown): Settings {
  const base = defaultSettings(c);
  if (!saved || typeof saved !== "object") return base;
  const s = { ...base, ...(saved as Partial<Settings>) };
  // Keep every known section exactly once, in the saved order; the locked Safety section is never off.
  const known = c.sections.map((x) => x.id);
  const order = [...(s.order ?? []).filter((id, i, xs) => known.includes(id) && xs.indexOf(id) === i), ...known.filter((id) => !(s.order ?? []).includes(id))];
  const locked = c.sections.filter((x) => x.locked || x.fixed).map((x) => x.id);
  return { ...s, order, off: (s.off ?? []).filter((id) => known.includes(id) && !locked.includes(id)), phoneLeaveOut: (s.phoneLeaveOut ?? []).filter((id) => known.includes(id)) };
}
