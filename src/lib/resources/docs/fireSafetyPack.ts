/**
 * Resource 14, the Fire safety pack: six fire-safety items (A–F), the
 * routine, the nation notes and the page copy. Wording follows the GOV.UK guide
 * "Making your small paying guest accommodation safe from fire" (England,
 * updated 20 January 2025) and the GOV.UK page on section 156 of the Building
 * Safety Act 2022. Nothing is added to those requirements.
 */
import { figuresSeed } from "@/data/figures.seed";
import { formatDate } from "@/lib/tools/figures";
import type { PackNation, PackPlan, PackStep, ResourcePack } from "../types";
import { safetyText } from "./cleaningChecklist";

export const slug = "fire-safety-pack";
export const version = "1.0";
/** VERIFY: the live domain (brand.siteUrl still says "confirm production domain"). */
export const site = "vaforbnb.co.uk";
export const title = "Fire safety pack for holiday lets";
/** When the GOV.UK guidance was last checked for this pack. */
export const guidanceCheckedISO = "2026-12-04";
export const guidanceChecked = formatDate(guidanceCheckedISO);
export const rulesCheckedISO = String(figuresSeed.find((f) => f.key === "rulesLastChecked")!.value);
export const rulesChecked = formatDate(rulesCheckedISO);

export const helpsRecord = "This template helps you record your fire risk assessment. It doesn't make it suitable and sufficient on its own. If you're not confident, use a competent fire risk assessor.";
export const govukLine = "Based on GOV.UK guidance for small paying guest accommodation in England (updated 20 January 2025). Check your nation's guidance.";
export const disclaimer = `General fire safety templates for UK short lets, not legal advice. They help you record your fire risk assessment and checks, but don't make them suitable and sufficient on their own. Follow your nation's guidance, and use a competent fire risk assessor if you're not confident. Guidance checked ${guidanceChecked}.`;
export const warning = "Every UK short let needs a fire risk assessment. This pack helps you record it and keep on top of your checks. It doesn't replace a competent fire risk assessor if you need one.";
export const fitsTitle = "Who this guidance fits";
export const fits =
  "The templates follow GOV.UK's guide for small paying guest accommodation in England: houses, cottages and chalets on the ground floor, or ground and first floor, sleeping up to 10 people with no more than four first-floor bedrooms, and individual flats. If your property is bigger, has an open-plan ground floor, or has a bedroom you can only reach through another room, use fuller guidance or a competent fire risk assessor. In Wales, Scotland and Northern Ireland, follow your nation's guidance (see your nation's note below).";

/* ---- Sources ---------------------------------------------------------------------------- */

export const sources = {
  govuk: { title: "GOV.UK: Making your small paying guest accommodation safe from fire (updated 20 January 2025)", url: "https://www.gov.uk/government/publications/making-your-small-paying-guest-accommodation-safe-from-fire" },
  s156: { title: "GOV.UK: Check your fire safety responsibilities under section 156 of the Building Safety Act 2022", url: "https://www.gov.uk/government/publications/check-your-fire-safety-responsibilities-under-section-156-of-the-building-safety-act-2022" },
  wales: { title: "Welsh Government: Make your guest accommodation safe from fire", url: "https://www.gov.wales/make-your-guest-accommodation-safe-fire" },
  scotland: { title: "Fire (Scotland) Act 2005", url: "https://www.legislation.gov.uk/asp/2005/5/contents" },
  ni: { title: "Fire and Rescue Services (Northern Ireland) Order 2006", url: "https://www.legislation.gov.uk/nisi/2006/1254/contents" },
  furniture: { title: "Furniture and Furnishings (Fire) (Safety) Regulations 1988", url: "https://www.legislation.gov.uk/uksi/1988/1324/contents" },
  assessor: { title: "Fire Sector Federation: A Guide to Choosing a Competent Fire Risk Assessor (version 3, October 2020; hosted by the National Fire Chiefs Council)", url: "https://nfcc.org.uk/wp-content/uploads/2023/07/FSF_Guide_October_20.pdf" },
};

/* ---- The items -------------------------------------------------------------------------- */

export type Item = { key: "a" | "b" | "c" | "d" | "e" | "f"; title: string; base: string; what: string; editable: "docx" | "xlsx" };
export const items: Item[] = [
  { key: "a", title: "Fire risk assessment template", base: "fire-risk-assessment-template", what: "Record your hazards, who's at risk, your fire protection, how you manage fire safety, and an action plan.", editable: "docx" },
  { key: "b", title: "Fire action notice", base: "fire-action-notice", what: "Tell guests what to do in a fire, with your full address and postcode.", editable: "docx" },
  { key: "c", title: "Fire escape plan template", base: "fire-escape-plan-template", what: "Show guests the way out from every bedroom.", editable: "docx" },
  { key: "d", title: "Fire safety log book", base: "fire-safety-log-book", what: "Record every test, check and service, so you can show what you've done.", editable: "xlsx" },
  { key: "e", title: "Furniture label check", base: "furniture-label-check", what: "Check sofas, mattresses and upholstered furniture carry fire safety labels.", editable: "docx" },
  { key: "f", title: "Changeover fire checks card", base: "changeover-fire-checks-card", what: "Your cleaner tests the alarms and checks escape routes before every new guest.", editable: "docx" },
];
const v = version.replace(".", "-");
export const fileName = (i: Item, ext: string) => `vaforbnb-${i.base}-v${v}.${ext}`;
export const pdfLabel = (i: Item) => `${shortName[i.key]} (PDF)`;
export const editLabel = (i: Item) => `${shortName[i.key]} (${i.editable === "xlsx" ? "Excel" : "Word"})`;
/** Download labels (30 characters at most). */
const shortName: Record<Item["key"], string> = { a: "Risk assessment", b: "Fire action notice", c: "Escape plan", d: "Log book", e: "Furniture label check", f: "Changeover card" };
export const zipFile = `vaforbnb-fire-safety-pack-v${v}.zip`;
export const startHereInZip = "00-start-here.pdf";
export const inZip = (i: Item, n: number) => `${String(n).padStart(2, "0")}-${i.base}-v${v}.pdf`;

/* Item A: fire risk assessment template ---------------------------------------------------- */

export const fraPremisesFields = [
  "Property name and address with postcode",
  "Nation",
  "Responsible person (name and contact)",
  "Type (house / cottage / chalet / flat / other)",
  "Floors",
  "Bedrooms (ground / first floor)",
  "Maximum guests",
  "Anyone else responsible for fire safety in the building (for example a freeholder or managing agent, for flats): name and UK address",
  "Date of assessment",
  "Assessed by (name, and organisation if any)",
  "Next review date",
];
export const fraHazards = [
  "Sources of ignition: cooking, heaters, electrical items, smoking, candles, barbecues, open fires and stoves",
  "Electrical installation and appliances in good condition (record EICR and appliance testing dates if you have them)",
  "Gas appliances checked and serviced annually by a Gas Safe registered engineer (if you have gas)",
  "Things that burn: furniture, furnishings, waste and stored items kept away from heat sources and escape routes",
  "Smoking policy set and explained to guests",
  "Barbecue and outdoor heater rules set and explained to guests (if provided)",
];
export const fraPeopleFields = ["Who could be especially at risk (for example young children, older guests, guests with limited mobility, sight or hearing, guests unfamiliar with the property)", "What you do to help them (notes)"];
export const fraProtection = [
  "Smoke alarms in hallways, corridors, staircases, lounges, dining rooms and bedrooms",
  "Heat alarms in kitchens, and in laundry or utility rooms",
  "All smoke and heat alarms interlinked (wired or radio)",
  "Alarms mains powered with a tamper-proof battery backup (Grade D1). Long-life sealed battery alarms (Grade F1) may be acceptable as a short-term measure (for around 2 to 3 years).",
  "Alarms replaced at the end of their life (typically around 10 years)",
  "Escape routes clear of obstructions",
  "Exit doors open from inside without a key (simple latch or thumb turn)",
  "Doors to rooms off the escape route are solid (about 44mm) or 30-minute fire-resisting where needed",
  "No bedrooms reached only through another room (inner rooms), unless on the ground floor with direct access to a door or escape window",
  "Emergency escape lighting on escape routes where needed if the mains fails, or, in the smallest premises, a rechargeable torch in each bedroom with a sign explaining it",
  "Plug-in night lights on stairs and in the entrance hall (optional)",
  "Fire blanket and/or small fire extinguisher in the kitchen (optional in self-catering; guests aren't expected to use them)",
  "Furniture and furnishings carry fire safety labels (see the furniture label check)",
];
export const fraManagement = [
  "Fire action notice displayed, with escape plan, how to call 999, and the full address and postcode",
  "For flats: guests told not to use lifts in a fire, and the building's fire policy (for example “stay put” if that's the building's policy)",
  "Tests and checks recorded in the fire safety log book",
  "Alarm tests and escape route checks done at every changeover",
  "Cleaners and anyone working at the property know the fire routine",
  "A copy of this assessment is kept, and given to any new responsible person",
];
export const fraArrangements = "How you manage fire safety day to day: who does the checks, how often, how guests are told, and who to call.";
export const fraActionColumns = ["What needs doing", "Priority (High / Medium / Low)", "Who", "By when", "Done (date)"];
export const fraReviewColumns = ["Reviewed on", "By", "Changes made", "Next review"];
export const fraSections = ["1 · About the premises", "2 · Fire hazards and controls", "3 · People especially at risk", "4 · Fire protection measures", "5 · Management of fire safety", "6 · Fire safety arrangements", "7 · Action plan", "8 · Review"];

/* Item B: fire action notice ------------------------------------------------------------------ */

export const noticeTitle = "IF THERE IS A FIRE";
/** Steps with {placeholders}; the flats step only applies to flats. */
export const noticeSteps = [
  "Shout to warn everyone in the property.",
  "Get out. Use the nearest safe exit: {Escape route}. Don't stop to collect belongings.",
  "{For flats} Don't use the lift.",
  "Close doors behind you, if you can.",
  "Call 999 from outside. Ask for the fire service.",
  "Give this address: {Full address including postcode}",
  "Meet at: {Assembly point}",
  "Don't go back inside until the fire service says it's safe.",
];
export const noticeBox = "If the fire alarm sounds, leave the property. Don't try to fight the fire.";
export const noticeFlatsBox = "This building's fire policy: {Building fire policy, as set by the building's responsible person}";
export const noticeFooter = "Your host: {Host name and contact} · Nearest exit: {Exit}";

/* Item C: fire escape plan ------------------------------------------------------------------------ */

export const escapeInstructions = "Draw each floor. Mark every exit and the route from each bedroom. Put a copy on the back of every bedroom door and in the welcome book.";
export const escapeKey = ["“You are here” marker", "Exits", "Escape route arrows", "Alarms", "Fire blanket", "Extinguisher", "Torch"];
export const escapeFields = ["Property", "Assembly point", "Date drawn"];
export const escapeFloors = ["Ground floor", "First floor"];

/* Item D: log book --------------------------------------------------------------------------------- */

/** Schedule rows: check, how often (exact), months to the next due date (null: no date). */
export const schedule: [string, string, number | null][] = [
  ["Test every smoke and heat alarm (loud enough to wake sleeping guests)", "Monthly, and at every changeover", 1],
  ["Test rechargeable torches or emergency lighting", "Monthly", 1],
  ["Check escape routes are clear", "At every changeover (daily where owners or staff are present)", null],
  ["Check fire-resisting doors close properly (if fitted)", "Every 6 months (weekly where owners or staff are present)", 6],
  ["Check fire extinguisher gauges (if provided)", "Regularly (GOV.UK says check gauges regularly; we suggest monthly, at the same time as the alarm test)", 1],
  ["Service emergency escape lighting by a competent contractor (if fitted)", "Yearly", 12],
  ["Service fire extinguishers by a competent contractor (if provided)", "Yearly", 12],
  ["Gas safety check by a Gas Safe registered engineer (if you have gas)", "Yearly", 12],
  ["Review the fire risk assessment", "Yearly, and after any change", 12],
  ["Replace smoke and heat alarms", "At end of life (typically around 10 years), or as the manufacturer says", null],
];
export const changeoverColumns = ["Date", "Guest arriving (booking ref)", "Alarms tested (Y/N)", "Escape routes clear (Y/N)", "Exit doors open without a key (Y/N)", "Fire blanket and torch in place (Y/N)", "Fire action notice in place (Y/N)", "Checked by", "Problems found", "Problems"];
export const monthlyColumns = ["Month", "Alarms tested", "Torches or emergency lighting tested", "Extinguisher gauges in the green", "Notes", "Checked by"];
export const servicingColumns = ["Date", "What", "Contractor", "Next due", "Certificate or report kept (Y/N)", "Cost £"];
export const incidentColumns = ["Date", "What happened", "Action taken", "Fire risk assessment reviewed? (Y/N)"];
export const logHowTo = [
  "Record every test, check and service, so you can show what you've done.",
  "Schedule: type the date in Last done. Next due and Status work themselves out: Monthly and Regularly +1 month, Every 6 months +6 months, Yearly +12 months. Status shows Overdue when Next due has passed, and Due soon within 14 days.",
  "Changeover log: one row before every new guest. The Problems column shows “Fix before arrival” if any check is N.",
  "Monthly log: one row a month. Type the first month; the next 23 follow.",
  "Servicing and repairs, and Incidents and false alarms: one row each time.",
];

/* Item E: furniture label check --------------------------------------------------------------------- */

export const furnitureIntro = "Upholstered furniture, mattresses, beds, cushions and pillows should meet the Furniture and Furnishings (Fire) (Safety) Regulations 1988. This is usually shown by a permanent label. Check each item and note any without a label: replace or remove them.";
export const furnitureColumns = ["Room", "Item", "Label present? (Yes / No)", "Action (keep / replace / remove)", "Done (date)"];
/**
 * The brief's line ("Bought new from a UK retailer? It should already comply...") isn't supported by the Rules Hub
 * card #furniture-fire-safety, so this uses the card's own to-dos instead.
 */
export const furnitureNote = "Buying second-hand? Check for permanent fire labels before you buy. Keep receipts or photos of labels as proof.";

/* Item F: changeover card ---------------------------------------------------------------------------- */

export const cardTitle = "Fire checks before every new guest";
/** Lines shared with the Cleaning checklist's safety checks use its stored text (alarms in place, escape routes). */
export const cardLines = [
  "Press the test button on every smoke and heat alarm",
  safetyText.escape,
  "Exit doors open from inside without a key",
  "Fire blanket and torch in place (if provided)",
  "Fire action notice and escape plan in place",
  safetyText.alarms,
  "Report anything wrong to {Host contact} before the guest arrives",
];
export const cardFooter = "Record it in the changeover log.";

/* ---- Routine and nations ---------------------------------------------------------------------------- */

const step = (title: string, why: string, kind: PackStep["kind"], refs: string[], labels: string[]): PackStep => ({ title, why, kind, refs, labels, time: "", fallback: null, nationNote: false });
export const plan: PackPlan = {
  intro: "Set it up once, then keep it going. Tick each step as you finish it. Your progress is saved on this device only.",
  stages: [
    {
      title: "Set up once (and review at least yearly, and after any change)",
      steps: [
        step("Fire risk assessment template", items[0].what, "resource", ["item:a"], ["Download"]),
        step("Fire action notice", items[1].what, "resource", ["item:b"], ["Download"]),
        step("Fire escape plan", items[2].what, "resource", ["item:c"], ["Download"]),
        step("Furniture label check", items[4].what, "resource", ["item:e"], ["Download"]),
        step("Certificate reminders", "Set reminders for every servicing and review date.", "tool", ["tool:holiday-let-certificate-reminders"], ["Open the tool"]),
      ],
    },
    { title: "Every changeover", steps: [step("Changeover fire checks card", items[5].what, "resource", ["item:f"], ["Download"])] },
    { title: "Every month, every 6 months, every year", steps: [step("Fire safety log book", items[3].what, "resource", ["item:d"], ["Download"])] },
  ],
  doneText: "Set up and logging? Review your fire risk assessment at least once a year, and whenever you change the layout, furniture or how you let the property.",
};

const s156Line = { text: "Since 1 October 2023, you must record your whole fire risk assessment in writing, including all findings, and record your fire safety arrangements. If someone else does it for you, record their name and organisation.", source: "GOV.UK, section 156 of the Building Safety Act 2022", href: sources.s156.url };
/**
 * Rules Hub #fire-risk-assessment opens with the Regulatory Reform (Fire Safety) Order 2005, which covers England and
 * Wales: Scotland and Northern Ireland show that card's status and question only (no wording added).
 */
export const nations: PackNation[] = [
  { key: "england", label: "England", cards: ["fire-risk-assessment"], links: [], tools: [], extra: [s156Line] },
  { key: "london", label: "London", cards: ["fire-risk-assessment"], links: [], tools: [], extra: [s156Line] },
  { key: "scotland", label: "Scotland", cards: ["scotland-licence"], brief: ["fire-risk-assessment"], links: [], tools: [] },
  { key: "wales", label: "Wales", cards: ["fire-risk-assessment"], links: [], tools: [], external: [{ label: sources.wales.title, href: sources.wales.url }] },
  { key: "ni", label: "Northern Ireland", cards: [], brief: ["fire-risk-assessment"], links: [], tools: [] },
];

export const pack: ResourcePack = {
  counts: "6 items · 5-step routine",
  warning,
  fitsTitle,
  fits,
  plan,
  nations,
  items: items.map((i) => ({ key: i.key, title: i.title, what: i.what, files: [pdfLabel(i), editLabel(i)] })),
};
