/**
 * The emergency numbers by nation and the "If you smell gas" steps, shared by
 * the Welcome guide builder and the Welcome book template. One stored figure
 * (`welcomeGuide.emergency`, edited in Admin → Emergency numbers) feeds both:
 * the resource page reads it live, the files are built from it, and the
 * record keeps a fingerprint so the admin area can say when it has changed.
 */
import { formatDate } from "@/lib/tools/figures";
import type { Emergency, Nation } from "@/lib/tools/welcome-guide/content";
import { fnv } from "./rulesLink";
import type { TemplateBlock } from "./types";

export const EMERGENCY_KEY = "welcomeGuide.emergency";
export const nationOrder: { id: Nation; label: string }[] = [
  { id: "england", label: "England" },
  { id: "wales", label: "Wales" },
  { id: "scotland", label: "Scotland" },
  { id: "ni", label: "Northern Ireland" },
];

/** Placeholders the chosen nation fills in. */
export const MEDICAL = "Urgent Medical Line for your nation";
export const GAS = "Gas Emergency Number for your nation";
export const POWER = "Power Cut Number for your nation";

const num = (e: Emergency, id: string) => e.all.find((a) => a.id === id)?.number ?? "";
/** The power cut number for a nation (its own, or the all-UK one). */
export const powerFor = (e: Emergency, nation: Nation) => e.nations[nation].power?.number ?? num(e, "power");

/** The "If you smell gas" lines, numbered. */
export const gasStepsText = (e: Emergency) => ["If you smell gas:", ...e.gasSteps.map((s, i) => `${i + 1}. ${s}`)].join("\n");

/** The Safety and emergencies section. With a nation, its numbers are filled in; without, they stay placeholders. */
export function safetyText(e: Emergency, nation: Nation | null): string {
  const n = nation ? e.nations[nation] : null;
  return [
    "Our address: {Full Address including Postcode}",
    `Emergency (fire, police, ambulance): call ${num(e, "emergency")}`,
    `Urgent medical help that isn't an emergency: ${n ? n.medical.number : `{${MEDICAL}}`}`,
    `Police (non-emergency): ${num(e, "police")}`,
    `Power cut: ${n ? powerFor(e, nation!) : `{${POWER}}`}`,
    `Gas emergency: ${n ? n.gas.number : `{${GAS}}`}`,
    "Nearest A&E: {Nearest A&E Name and Address}",
    "Nearest pharmacy: {Nearest Pharmacy Name, Address and Hours}",
    "If there's a fire: {Fire Escape Plan, for example: Leave by the front door and go down the stairs. Don't use the lift. Meet outside the café across the road, then call 999.}",
    "Fire blanket: {Fire Blanket Location} · Fire extinguisher: {Extinguisher Location} · First aid kit: {First Aid Kit Location}",
    "Smoke and carbon monoxide alarms: {Alarm Locations}. Please don't cover or remove them.",
    gasStepsText(e),
    "Locked out? Contact us through your booking messages, or call {Contact Phone}.",
  ].join("\n");
}

/** What each nation fills in, for the page's "Nation" choice. */
export const nationFills = (e: Emergency) => nationOrder.map((n) => ({ id: n.id, label: n.label, fills: { [MEDICAL]: e.nations[n.id].medical.number, [GAS]: e.nations[n.id].gas.number, [POWER]: powerFor(e, n.id) } }));

/** The emergency numbers as table rows: Nation · Emergency · Urgent medical help · Gas emergency · Power cut. */
export const nationRows = (e: Emergency) => nationOrder.map((n) => [n.label, num(e, "emergency"), e.nations[n.id].medical.number, e.nations[n.id].gas.number, powerFor(e, n.id)]);

/** JSON with keys sorted, so the database copy (Postgres reorders jsonb keys) fingerprints the same as the seed. */
const canonical = (v: unknown): unknown =>
  Array.isArray(v) ? v.map(canonical) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonical((v as Record<string, unknown>)[k])])) : v;

/** A fingerprint of the stored figure (numbers, labels, steps and the checked date). */
export const emergencyHash = (e: Emergency) => fnv(JSON.stringify(canonical(e)));

export const numbersChecked = (e: Emergency) => `Numbers checked ${formatDate(e.checked)}`;
export const safetyImportant = (e: Emergency) => `Always included. Keep this section in every version. ${numbersChecked(e)}.`;

/** The page: the safety card rebuilt from the live stored figure (so an admin edit shows straight away). */
export function applyEmergency(block: TemplateBlock, e: Emergency): TemplateBlock {
  if (!block.emergency) return block;
  const n = block.emergency.section;
  return { ...block, messages: block.messages.map((m) => (m.number === n && m.kind === "section" ? { ...m, text: safetyText(e, null), important: safetyImportant(e) } : m)) };
}

export const LINKED_CONTENT_NOTICE = "Linked content has changed. Review this resource and upload a new version.";
