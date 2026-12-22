/**
 * Damage and incident report form: record damage and incidents at a short
 * let the same day, with the evidence booking platforms and insurers ask for.
 * The platform time-limit line is the Check-in and check-out guide's own
 * (one source). One source for the page, the PDF (3 pages), the Word form and
 * the Excel incident log.
 */
import { brand } from "@/config/brand";
import type { RGB } from "@/lib/tools/print-layout";
import type { TemplateExtra, TemplateMessage } from "../types";
import { steps as guideSteps } from "./checkInCheckOutGuide";

export const slug = "damage-incident-report";
export const version = "1.0";
export const site = brand.domain;
export const title = "Damage and incident report form";
export const subtitle = "Record damage and incidents at your short let, with the evidence you'll need";
export const violet: RGB = [91, 63, 160];
export const toolSlug = "guest-message-generator";
export const toolPath = `/free-tools/${toolSlug}`;
export const toolUrl = `https://www.${site}${toolPath}`;
const v = version.replace(".", "-");
export const files = { pdf: `vaforbnb-${slug}-v${v}.pdf`, docx: `vaforbnb-${slug}-v${v}.docx`, xlsx: `vaforbnb-${slug}-v${v}.xlsx` };

const extra = (e: Partial<TemplateExtra> & Pick<TemplateExtra, "kind" | "title">): TemplateExtra => ({ intro: "", columns: [], rows: [], items: [], note: "", label: "", text: "", ...e });

/** The Check-in and check-out guide's line on reporting damage to the platform (one source). */
export const platformLine = guideSteps.handover.find((h) => h.startsWith("If there's damage"))!;

/* ---- Step 1: what counts --------------------------------------------------------------- */

export const types = extra({
  kind: "table",
  title: "Step 1: Know what to record",
  intro: "Use one form for each incident. Fill it in the same day, while the details are fresh.",
  columns: ["Type", "Examples", "First step"],
  rows: [
    ["Damage", "Broken or stained items, marks on walls, missing items", "Photograph it before anything is moved, cleaned or thrown away"],
    ["Safety", "A gas smell, an alarm sounding, a fire, a water leak", "Make everyone safe first. If anyone is in danger, call 999"],
    ["Injury or accident", "A slip, trip or fall, a cut or burn", "Make sure they get help. In an emergency, call 999"],
    ["Security", "A break-in, lost keys, an access code shared", "Secure the property. Report a crime to the police: 999 in an emergency, 101 if it isn't"],
    ["House rule breach", "A party, extra guests, smoking inside", "Message the guest politely, and write down what you saw or were told"],
    ["Neighbour complaint", "Noise, parking, rubbish", "Thank the neighbour, contact the guest, and record both"],
  ],
});

export const typeLabels = ["Damage", "Safety", "Injury or accident", "Security", "House rule breach", "Neighbour complaint", "Other"];

/* ---- What to do, in order ------------------------------------------------------------- */

export const steps = [
  "Make everyone safe. If anyone is in danger or hurt, call 999.",
  "Take photos and a short video before anything is moved or cleaned: close-ups and one of the whole room.",
  "Fill in this form the same day. Write down what you saw, not what you think happened.",
  "Message the guest calmly, with the photos. Accidents happen, and most guests want to put things right.",
  "Get the costs: receipts, quotes or a link to the same item for sale.",
  platformLine,
  "Tell your insurer if it might become a claim. Your policy sets what you must report and when.",
  "Keep the form, photos, messages and receipts together, and add the incident to your log.",
];

/* ---- Evidence checklist ---------------------------------------------------------------- */

export const evidence = [
  "Photos of the damage (close-up and the whole room)",
  "A before photo from the last turnover",
  "Your cleaner's report",
  "Messages with the guest",
  "Receipts, quotes or a link to the same item",
  "The guest's booking confirmation",
];

/* ---- The form's fields ----------------------------------------------------------------- */

export const stayFields = ["Property", "Booking reference", "Platform", "Guest name", "Check-in date", "Check-out date"];
export const incidentFields = ["Date found", "Time found", "Found by", "Room or area"];
export const itemColumns = ["Item", "What's wrong", "Repair or replace?", "Cost £"];
export const actionFields = ["Guest told (date)", "Reported to platform (date and reference)", "Insurer told (date and reference)", "Police reference (if any)", "Repaired or replaced (date)", "Total cost £", "Amount recovered £", "Closed (date)"];

/* ---- The texts to copy ----------------------------------------------------------------- */

export const afterCheckout = `Hi {Guest Name}, thank you for staying at {Property Name}. When our team checked the property after your stay, they found {Description of the Damage}. I've attached photos.

Accidents happen, so please don't worry, but could you let me know what happened? The cost to {repair or replace} it is {Cost}, and I've attached the {receipt or quote}. I'll send a request through {Platform} so you can review the details there.

Thank you,
{Host or Company Name}`;

export const followUp = `Hi {Guest Name}, I'm following up on my message about {Description of the Damage} at {Property Name}. I've now sent a request through {Platform} with the photos and costs, so you can review it there. If you'd like to talk it through, just reply here.

Thank you,
{Host or Company Name}`;

export const toCleaner = `Hi {Cleaner Name}, if you find any damage, missing items or anything unsafe at {Property Name}, please:
1. Take photos before you move or clean anything, including one of the whole room.
2. Message me straight away with the photos, the room and what you found.
3. Put broken items somewhere safe. Please don't throw them away.
If anything is unsafe, stop using it and tell me. Thank you!`;

export const guestReports = `Thank you for letting us know, {Guest Name}, and please don't worry: accidents happen. Is everyone OK? Could you send me a photo, so we can arrange a repair or replacement before the next guests arrive? {If it's unsafe: Please don't use it until we've fixed it.}`;

export const cards: TemplateMessage[] = [
  { kind: "message", number: 1, title: "Damage found after check-out", when: "The same day your cleaner reports damage", timeline: "", order: 1, purpose: "Tell the guest calmly, with photos and costs, before you send a request through the platform.", subject: "", important: "", text: afterCheckout, tip: "Keep it factual and friendly. Guests are more likely to agree when they can see the photos and the cost." },
  { kind: "message", number: 2, title: "Follow-up: no reply from the guest", when: "When the guest hasn't replied and you've sent the platform request", timeline: "", order: 2, purpose: "", subject: "", important: "", text: followUp, tip: "" },
  { kind: "message", number: 3, title: "To your cleaner: what to report", when: "Send once to every new cleaner, and save it with your turnover notes", timeline: "", order: 3, purpose: "", subject: "", important: "", text: toCleaner, tip: "" },
  { kind: "reply", number: 1, title: "A guest tells you something is broken", when: "A guest reports damage during their stay", timeline: "", order: 4, purpose: "", subject: "", important: "", text: guestReports, tip: "Thank them. Guests who own up are doing the right thing, and a warm reply keeps the review friendly." },
];

export const fillFields = ["Guest Name", "Property Name", "Description of the Damage", "Cost", "Platform", "Cleaner Name", "Host or Company Name"];

/* ---- After the cards ------------------------------------------------------------------- */

export const whatToDo = extra({ kind: "numbered", title: "What to do, in order", items: steps });
export const evidenceList = extra({ kind: "list", title: "Evidence to keep with each form", items: evidence });

export const mistakes = extra({
  kind: "numbered",
  title: "5 mistakes that make damage harder to recover",
  items: [
    "Cleaning or throwing away the damaged item before taking photos.",
    "Waiting too long to report it. Platforms and insurers set time limits.",
    "No before photos, so you can't show the item was fine before the stay.",
    "An angry first message. Calm, factual messages get better outcomes and better reviews.",
    "Guessing the cost. Use a receipt, a quote or a link to the same item.",
  ],
});

/* ---- How to use, make it yours, disclaimer --------------------------------------------- */

export const howTo = [
  "Print a few forms, or keep the Word version on your phone.",
  "Ask your cleaner to report damage with photos at every turnover (use message 3).",
  "When something happens, follow the steps in order and fill in one form for each incident.",
  "Message the guest with the photos and costs, then report it to the platform.",
  "Add every incident to the Excel log, so you can see patterns and costs over the year.",
];

export const makeItYours = { title: "Make it yours", text: `Write guest messages for any situation, in your own tone: ${site}${toolPath}` };
export const disclaimer = "A general record-keeping template, not legal or insurance advice. Each booking platform and insurer has its own rules and time limits for damage claims. Check them before you rely on this form. In an emergency, call 999.";

/* ---- Excel log ------------------------------------------------------------------------- */

export const logColumns = ["Date found", "Property", "Booking reference", "Platform", "Guest name", "Type", "What happened", "Photos taken?", "Guest told (date)", "Reported to platform (date)", "Insurer told (date)", "Cost £", "Recovered £", "Still to recover £ (worked out)", "Status"];
export const statuses = ["Open", "Waiting for guest", "Claim sent", "Closed"];
export const printedLogColumns = ["Date", "Property", "Booking ref.", "Type", "What happened", "Cost £", "Recovered £", "Closed"];
