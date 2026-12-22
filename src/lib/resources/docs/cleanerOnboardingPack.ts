/**
 * Cleaner onboarding pack: six items (A–F) to brief, agree, train and keep
 * track of a new short-let cleaner, a routine for the page, and the page copy.
 * Shared text, one source: the photo shots, safety checks and report
 * categories are the Cleaning checklist's own; the "what to report" message is
 * the Damage and incident report form's.
 */
import { brand } from "@/config/brand";
import type { PackPlan, PackStep, ResourcePack } from "../types";
import * as cc from "./cleaningChecklist";
import { toCleaner } from "./damageIncidentReport";

export const slug = "cleaner-onboarding-pack";
export const version = "1.1";
export const site = brand.domain;
export const title = "Cleaner onboarding pack";
export const subtitle = "Brief, agree, train and track a new short-let cleaner";
export const pageUrl = `https://www.${site}/free-resources/${slug}`;

export const sources = {
  employment: { title: "GOV.UK: Check employment status for tax", url: "https://www.gov.uk/guidance/check-employment-status-for-tax" },
};

export const disclaimer = "General templates for working with a short-let cleaner, not legal, tax or employment advice. Adapt them to your property and your arrangement. Check employment status with GOV.UK's tool, and take advice if you're unsure.";

/* ---- The items -------------------------------------------------------------------------- */

export type Item = { key: "a" | "b" | "c" | "d" | "e" | "f"; title: string; base: string; what: string; editable: "docx" | "xlsx" };
export const items: Item[] = [
  { key: "a", title: "Property brief for your cleaner", base: "cleaner-property-brief", what: "Everything a new cleaner needs to know about the property: getting in, parking, bins, where things are and who to call.", editable: "docx" },
  { key: "b", title: "Cleaner agreement checklist", base: "cleaner-agreement-checklist", what: "What to agree, in writing, before the first clean: price, timings, laundry, supplies, keys, cancellations and privacy.", editable: "docx" },
  { key: "c", title: "First clean sign-off", base: "first-clean-sign-off", what: "Walk through the first clean together, and tick off each part once your cleaner is confident.", editable: "docx" },
  { key: "d", title: "Turnover photo guide", base: "turnover-photo-guide", what: "The before and after photos to take at every turnover, and how to name and share them.", editable: "docx" },
  { key: "e", title: "What to report card", base: "what-to-report-card", what: "A card for the cupboard door: what to report straight away, what to report at the end, and how.", editable: "docx" },
  { key: "f", title: "Turnover and pay log", base: "turnover-and-pay-log", what: "One row per turnover: times, photos, issues and pay, so nothing is missed or paid twice.", editable: "xlsx" },
];
const v = version.replace(".", "-");
export const fileName = (i: Item, ext: string) => `vaforbnb-${i.base}-v${v}.${ext}`;
/** Download labels (30 characters at most). */
const shortName: Record<Item["key"], string> = { a: "Property brief", b: "Agreement checklist", c: "First clean sign-off", d: "Photo guide", e: "What to report card", f: "Turnover log" };
export const pdfLabel = (i: Item) => `${shortName[i.key]} (PDF)`;
export const editLabel = (i: Item) => `${shortName[i.key]} (${i.editable === "xlsx" ? "Excel" : "Word"})`;
export const zipFile = `vaforbnb-cleaner-onboarding-pack-v${v}.zip`;
export const startHereInZip = "00-start-here.pdf";
export const inZip = (i: Item, n: number) => `${String(n).padStart(2, "0")}-${i.base}-v${v}.pdf`;

/* Item A: property brief ---------------------------------------------------------------- */

export const briefSections: { title: string; fields: string[] }[] = [
  { title: "The property", fields: ["Property name", "Full address and postcode", "Bedrooms and bathrooms", "Maximum guests"] },
  { title: "Getting in", fields: ["How to get in (key safe, smart lock, key collection)", "Where the key safe or lock is", "Parking: where to park, permits, charges", "Alarm (if any): where the panel is"] },
  { title: "Timings", fields: ["Check-out time", "Check-in time", "Usual time for a turnover", "Same-day turnovers: what happens if a guest leaves late"] },
  { title: "Where things are", fields: ["Cleaning products and equipment", "Spare bed linen and towels", "Spare stock (toilet roll, soap, tea, coffee)", "Vacuum and mop", "Fuse box (consumer unit)", "Stopcock (water shut-off)", "Boiler and heating controls"] },
  { title: "Rubbish and laundry", fields: ["Bins and recycling: where they go, collection days", "Laundry: washed on site, taken away or collected"] },
  { title: "Contacts", fields: ["Host: name and phone", "Backup contact if the host can't be reached", "Maintenance or handyperson"] },
  { title: "Good to know", fields: ["Pets allowed? Any allergies to note?", "Anything unusual (hot tub, wood burner, fragile items)", "Where to send photos and reports"] },
];
export const briefNote = "Never write access codes on this sheet. Send them separately, by message, and change them if a cleaner stops working with you.";

/* Item B: agreement checklist ----------------------------------------------------------- */

export const agreement: { topic: string; agree: string }[] = [
  { topic: "Price", agree: "A fixed price per turnover, or an hourly rate. What a deep clean costs. When and how you pay." },
  { topic: "Timings", agree: "The turnover window between check-out and check-in. How much notice you give for new bookings." },
  { topic: "Same-day and late changes", agree: "What happens if a guest leaves late, or a booking is added at short notice." },
  { topic: "Cancellations", agree: "How much notice either of you gives to cancel a clean, and whether a late cancellation is paid." },
  { topic: "Laundry", agree: "Who washes the linen and towels, where, and who pays for it." },
  { topic: "Supplies", agree: "Who buys cleaning products and guest supplies, and how costs are paid back." },
  { topic: "Keys and access", agree: "How your cleaner gets in, that codes and keys are never shared, and that keys are returned if the arrangement ends." },
  { topic: "Photos and reports", agree: "Before and after photos at every turnover, and reporting damage and problems straight away." },
  { topic: "Guest privacy", agree: "Guest details and belongings stay private. No photos of guests or their things, except to report damage or lost property." },
  { topic: "Social media", agree: "No photos of the property on social media without your permission." },
  { topic: "Breakages", agree: "What happens if your cleaner breaks something. Accidents happen: agree it now." },
  { topic: "Insurance", agree: "Whether your cleaner has public liability insurance, and what your own policy covers." },
  { topic: "Employment status", agree: "Whether your cleaner is self-employed or your employee. Use GOV.UK's Check employment status for tax tool." },
  { topic: "Ending the arrangement", agree: "How much notice either of you gives, and what's returned." },
];
export const agreementColumns = ["Topic", "What to agree", "Agreed (tick)", "Notes"];

/* Item C: first clean sign-off ---------------------------------------------------------- */

export const signOff: { area: string; items: string[] }[] = [
  { area: "Arriving", items: ["Getting in, and locking up again", "Where to park", "Taking before photos of every room as found"] },
  { area: "Safety", items: [cc.safetyText.alarmTest, cc.safetyText.alarms, cc.safetyText.escape, "Where the fuse box, stopcock and boiler are"] },
  { area: "Cleaning standard", items: ["Following the cleaning checklist, room by room", "Making the beds the way you like them", "Setting out towels and the bath mat", "Restocking, and noting anything low"] },
  { area: "Finishing", items: ["Taking after photos of every finished room", "Setting the heating to the guest setting", "Leaving keys or the access device in the right place", "Rubbish and laundry"] },
  { area: "Reporting", items: ["What to report straight away, and what can wait", "Where to send photos and reports", "Lost property: where to keep it"] },
];
export const signOffColumns = ["Shown", "Confident"];
export const signOffFields = ["Cleaner", "Host", "Date of first clean", "Signed (cleaner)", "Signed (host)"];

/* Item D: photo guide (the Cleaning checklist's own photo tasks) ------------------------ */

const photoTasks = cc.allTasks().filter((t) => t.icon === "camera").map((t) => t.text);
export const photoBefore = photoTasks.filter((t) => /before|damage/i.test(t));
export const photoAfter = photoTasks.filter((t) => !/before|damage/i.test(t));
export const photoTips = [
  "Shoot in landscape, from the doorway, with the lights on.",
  "Take the same shots, from the same spots, every time, so changes are easy to see.",
  "Name each set with the date and property, or send them in one message per turnover.",
  "Photograph damage before you move or clean anything, with one close-up and one of the whole room.",
  "Keep photos of guests and their belongings out of shot.",
];
/** The after shots, room by room (one set per turnover, from the same spots every time). */
export const photoRooms: [string, string][] = [
  ["Entrance", "Welcome items set out, keys or access device in place"],
  ["Living room", "From the doorway: cushions straight, surfaces clear"],
  ["Kitchen", "Surfaces, sink and hob clean; dishwasher empty"],
  ["Each bedroom", "The made bed, from the foot of the bed"],
  ["Each bathroom", "Towels and bath mat set out; toilet, basin and shower clean"],
  ["Outside space", "Furniture tidy, bins out of sight"],
  ["Heating", "Thermostat at the guest setting"],
  ["Anything fixed or replaced", "A close-up, so the host can see it's done"],
];
export const photoLogColumns = ["Date", "Property", "Before sent", "After sent", "Notes"];
export const photoShare = "Where to send photos: ______________________________";

/* Item E: what to report (the Cleaning checklist's report categories) -------------------- */

export const reportNow = ["Damage, breakages or stains", "Anything unsafe: a gas smell, a faulty alarm, a leak, broken glass", "Missing items", "Signs of a house rule breach: smoking, a party, extra guests, pets", "Anything that stops the next guest checking in"];
export const reportEnd = cc.reportFields.filter((f) => /Low stock|Maintenance|Lost property|Notes/.test(f));
export const reportHow = toCleaner;
export const emergency = "If anyone is in danger, call 999 first. Then tell the host.";

/* Item F: turnover log ------------------------------------------------------------------- */

export const logColumns = ["Date", "Property", "Booking reference", "Cleaner", "Start", "Finish", "Hours (worked out)", "Before photos?", "After photos?", "Issues reported", "Restock needed", "Amount £", "Paid (date)"];
export const printedLogColumns = ["Date", "Property", "Cleaner", "Start", "Finish", "Photos (B/A)", "Issues", "£", "Paid"];

/* ---- The routine ------------------------------------------------------------------------- */

const step = (title: string, why: string, kind: PackStep["kind"], refs: string[], labels: string[]): PackStep => ({ title, why, kind, refs, labels, time: "", fallback: null, nationNote: false });
export const plan: PackPlan = {
  intro: "Work through it once for each new cleaner. Tick each step as you finish it. Your progress is saved on this device only.",
  stages: [
    {
      title: "Before the first clean",
      steps: [
        step(items[0].title, items[0].what, "resource", ["item:a"], ["Download"]),
        step(items[1].title, items[1].what, "resource", ["item:b"], ["Download"]),
        step("Cleaning checklist generator", "Build a checklist for your exact rooms, with a phone version your cleaner can tick off on site.", "tool", ["tool:cleaning-checklist-generator"], ["Open the tool"]),
      ],
    },
    {
      title: "The first clean, together",
      steps: [
        step(items[2].title, items[2].what, "resource", ["item:c"], ["Download"]),
        step(items[3].title, items[3].what, "resource", ["item:d"], ["Download"]),
        step(items[4].title, items[4].what, "resource", ["item:e"], ["Download"]),
      ],
    },
    {
      title: "Every turnover",
      steps: [
        step(items[5].title, items[5].what, "resource", ["item:f"], ["Download"]),
        step("Linen and supplies calculator", "Work out how much linen, towels and stock to keep for your beds and guests.", "tool", ["tool:linen-and-supplies-calculator"], ["Open the tool"]),
      ],
    },
  ],
  doneText: "Briefed, agreed and trained. Check in with your cleaner after the first few turnovers, and update the property brief whenever something changes.",
};

export const pack: ResourcePack = {
  counts: `6 items · ${plan.stages.reduce((n, s) => n + s.steps.length, 0)}-step routine`,
  warning: "",
  fitsTitle: "",
  fits: "",
  plan,
  nations: [],
  items: items.map((i) => ({ key: i.key, title: i.title, what: i.what, files: [pdfLabel(i), editLabel(i)] })),
  planTitle: "Your cleaner onboarding routine, step by step",
};
