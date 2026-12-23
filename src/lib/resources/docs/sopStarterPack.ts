/**
 * SOP starter pack: a blank SOP template, five SOPs for the short-let guest
 * journey (new booking, arrival day, guest issue, turnover, after check-out)
 * and an SOP tracker. Shared text, one source: the message names are the
 * Guest message templates' own, the safety checks are the Cleaning
 * checklist's, the guest register rules are the Guest register builder's
 * stored figures and the platform damage line is the Check-in and check-out guide's.
 */
import { brand } from "@/config/brand";
import type { PackPlan, PackStep, ResourcePack } from "../types";
import { safetyText } from "./cleaningChecklist";
import { platformLine } from "./damageIncidentReport";
import { keepMonths, minAge } from "./guestRegisterTemplate";
import { messages as guestMessages } from "./guestMessageTemplates";

export const slug = "sop-starter-pack";
export const version = "1.1";
export const site = brand.domain;
export const title = "SOP starter pack";
export const pageUrl = `https://www.${site}/free-resources/${slug}`;
export const disclaimer = "General standard operating procedures for UK short lets. Adapt them to your property, your team and your booking platform's current rules. They don't replace your legal duties, your insurer's conditions or professional advice.";

/** "message 6 (Check-in instructions)" and "reply 3 (Something isn't working)", from the Guest message templates. */
export const msg = (n: number) => `message ${n} (${guestMessages.find((m) => m.kind === "message" && m.number === n)!.title})`;
export const reply = (n: number) => `reply ${n} (${guestMessages.find((m) => m.kind === "reply" && m.number === n)!.title})`;

/* ---- SOPs ------------------------------------------------------------------------------- */

export type Sop = { purpose: string; when: string; who: string; need: string[]; steps: string[]; checks: string[]; problems: [string, string][] };
export type Item = { key: "a" | "b" | "c" | "d" | "e" | "f" | "g"; title: string; base: string; what: string; editable: "docx" | "xlsx"; sop: Sop | null };

export const newBooking: Sop = {
  purpose: "Every new booking is checked, confirmed and set up the same way, so nothing is missed before the guest arrives.",
  when: "As soon as a booking is confirmed",
  who: "Host, co-host or VA",
  need: ["Your booking calendar", "Guest message templates", "Turnover log", "Guest register"],
  steps: [
    "Check the dates, number of guests and any requests against your calendar and house rules.",
    `Send ${msg(1)}.`,
    "Make sure the dates are blocked on every other platform and calendar you use.",
    "Book your cleaner for the check-out day, and add the turnover to your turnover log.",
    `Schedule the rest of your messages, from ${msg(2)} to ${msg(10)}.`,
    `Ask for each adult guest's details for your guest register (every guest aged ${minAge} or over).`,
    "Note anything to prepare: a travel cot, an early check-in request, a special occasion.",
  ],
  checks: ["Booking confirmed and calendar blocked everywhere", "Cleaner booked", "Messages scheduled"],
  problems: [
    ["The dates are already booked elsewhere", "Contact the booking platform's support straight away, before you message the guest."],
    ["The guest asks to bring an extra person or a pet", `Use ${reply(4)}, and check your house rules and maximum guests.`],
    ["The booking breaks a house rule (a party, more guests than beds)", "Message the guest politely through the platform, and contact the platform's support if it isn't resolved."],
  ],
};

export const arrivalDay: Sop = {
  purpose: "Guests get in easily and feel welcome, and you know straight away if anything is wrong.",
  when: "The day before arrival, until the morning after",
  who: "Host, co-host or VA",
  need: ["Turnover photos", "Access details", "Guest message templates", "Guest register"],
  steps: [
    `Send ${msg(5)}.`,
    "Check the turnover is done: look at your cleaner's after photos.",
    "Check the access works, and change the code for this stay if your lock allows it.",
    `Send ${msg(6)} at the time you've set.`,
    "Be reachable during your support hours, with a backup contact for the rest of the time.",
    "Record each adult guest in your guest register.",
    `Send ${msg(7)}.`,
  ],
  checks: ["Turnover photos checked", "Access tested", "Guest register filled in"],
  problems: [
    ["The guest can't get in", "Call them, talk them through it, and send a photo of the key safe or lock. Have a backup key with a trusted local contact."],
    ["The guest asks to arrive early", `Check with your cleaner, then use ${reply(1)}.`],
    ["Something isn't working when they arrive", `Use ${reply(3)}, then follow the guest issue SOP.`],
  ],
};

export const guestIssue: Sop = {
  purpose: "Every problem a guest reports is answered quickly, sorted by how urgent it is, and fixed and recorded.",
  when: "A guest reports a problem during their stay",
  who: "Host, co-host or VA, with your trades",
  need: ["Trade contacts", "Property brief (where the fuse box, stopcock and boiler are)", "Guest message templates", "Damage and incident report form"],
  steps: [
    "If anyone is in danger, tell them to call 999 and get out if they need to.",
    `Reply straight away, even just to say you're on it. Use ${reply(3)}.`,
    "Ask for a photo or short video, and decide how urgent it is (see below).",
    "Talk the guest through any quick fixes: the fuse box, the boiler reset, the Wi-Fi router.",
    "If it needs a trade, book one, and tell the guest when they'll arrive.",
    "Keep the guest updated until it's fixed, then check they're happy.",
    "Record it, with photos and costs, in your damage and incident form or repairs log.",
  ],
  checks: ["Guest answered", "Fixed, or a visit booked and the guest told when", "Recorded"],
  problems: [
    ["Emergency: a fire, a gas smell, a flood, anyone hurt", "999 first (or the gas emergency number for a gas smell). Then tell your insurer if it might become a claim."],
    ["Urgent: can't get in, no heating or hot water, no power, a broken lock", "Fix it, or have a trade there, the same day."],
    ["Can wait: a slow drain, a broken lamp, a missing item", "Tell the guest when it will be sorted, and fix it at the next turnover if they agree."],
  ],
};

export const turnover: Sop = {
  purpose: "Every turnover meets the same standard, with photos, so the next guest finds the property ready.",
  when: "Every check-out",
  who: "Your cleaner, checked by the host, co-host or VA",
  need: ["Cleaning checklist", "Turnover photo guide", "Restock list", "Turnover log"],
  steps: [
    `Send ${msg(8)} and ${msg(9)}.`,
    "Your cleaner arrives after check-out, and takes before photos of every room as they find it.",
    "They report damage, missing items and anything unsafe straight away, with photos.",
    "They clean room by room, following the cleaning checklist.",
    `They do the safety checks: ${safetyText.alarmTest.toLowerCase()}; check that ${safetyText.alarms.toLowerCase()}; check that ${safetyText.escape.toLowerCase()}.`,
    "They restock, and note anything low.",
    "They take after photos of every finished room, lock up and send the photos.",
    "You check the photos before the next guest arrives, and log the turnover.",
  ],
  checks: ["Before and after photos received", "Safety checks done", "Restocked", "Turnover logged"],
  problems: [
    ["The guest leaves late", `Agree it in advance with ${reply(2)}, and tell your cleaner.`],
    ["Your cleaner finds damage", "Photos first, then follow the damage and incident report form."],
    ["Your cleaner finds lost property", `Store it safely and use ${reply(5)}.`],
    ["Your cleaner can't make it", "Call your backup cleaner. Keep their details in the property brief."],
  ],
};

export const afterCheckout: Sop = {
  purpose: "Every stay is closed off properly: damage claimed in time, the guest thanked and reviewed, and lessons kept.",
  when: "The day of check-out, and the days after",
  who: "Host, co-host or VA",
  need: ["Your cleaner's report and photos", "Guest message templates", "Damage and incident report form", "Guest register"],
  steps: [
    "Read your cleaner's report and check the after photos.",
    platformLine,
    `Send ${msg(10)}. Ask every guest for a review the same way, and never offer anything in return.`,
    "Review the guest honestly, within the platform's review window.",
    "Reply to their review calmly and briefly, good or bad.",
    "If the same problem keeps coming up, update your house rules, welcome book or SOPs.",
    `Delete guest register records once they're more than ${keepMonths} months old, unless you have a reason to keep them.`,
  ],
  checks: ["Damage claimed (if any)", "Guest reviewed", "Review request sent"],
  problems: [
    ["The guest leaves a bad review", "Reply calmly, thank them, explain what you've changed, and don't argue. Future guests read the reply too."],
    ["The guest asks for a refund", "Reply politely, and use the platform's own process. Keep everything in the platform's messages."],
    ["A lost item turns up later", `Use ${reply(5)}.`],
  ],
};

export const blankSop: Sop = {
  purpose: "",
  when: "",
  who: "",
  need: [],
  steps: [],
  checks: [],
  problems: [],
};
export const blankFields = ["SOP name", "Purpose: why this matters", "When it happens", "Who does it", "What you need"];

export const items: Item[] = [
  { key: "a", title: "SOP template", base: "sop-template", what: "A blank one-page SOP: purpose, when, who, what you need, steps, checks and what to do if something goes wrong.", editable: "docx", sop: null },
  { key: "b", title: "New booking SOP", base: "new-booking-sop", what: "Check, confirm and set up every new booking the same way.", editable: "docx", sop: newBooking },
  { key: "c", title: "Arrival day SOP", base: "arrival-day-sop", what: "From the day before arrival to the first morning: access, check-in message and the guest register.", editable: "docx", sop: arrivalDay },
  { key: "d", title: "Guest issue SOP", base: "guest-issue-sop", what: "Answer, sort by urgency, fix and record every problem a guest reports.", editable: "docx", sop: guestIssue },
  { key: "e", title: "Turnover SOP", base: "turnover-sop", what: "The same standard at every check-out, with before and after photos and safety checks.", editable: "docx", sop: turnover },
  { key: "f", title: "After check-out SOP", base: "after-check-out-sop", what: "Close off every stay: damage, reviews, lessons and the guest register.", editable: "docx", sop: afterCheckout },
  { key: "g", title: "SOP tracker", base: "sop-tracker", what: "List every SOP, who owns it, where it's saved and when it's next reviewed.", editable: "xlsx", sop: null },
];
const v = version.replace(".", "-");
export const fileName = (i: Item, ext: string) => `vaforbnb-${i.base}-v${v}.${ext}`;
const shortName: Record<Item["key"], string> = { a: "SOP template", b: "New booking SOP", c: "Arrival day SOP", d: "Guest issue SOP", e: "Turnover SOP", f: "After check-out SOP", g: "SOP tracker" };
export const pdfLabel = (i: Item) => `${shortName[i.key]} (PDF)`;
export const editLabel = (i: Item) => `${shortName[i.key]} (${i.editable === "xlsx" ? "Excel" : "Word"})`;
export const zipFile = `vaforbnb-sop-starter-pack-v${v}.zip`;
export const startHereInZip = "00-start-here.pdf";
export const inZip = (i: Item, n: number) => `${String(n).padStart(2, "0")}-${i.base}-v${v}.pdf`;
export const reviewFields = ["Owner", "Last reviewed", "Next review"];

/* ---- Tracker ------------------------------------------------------------------------------ */

export const trackerColumns = ["SOP", "What it covers", "Owner", "Where it's saved", "Last reviewed", "Review every (months)", "Next review (worked out)", "Status (worked out)", "Notes"];
/** Our suggestion: review each SOP every 6 months, and whenever something changes. */
export const reviewMonths = 6;

/* ---- The routine -------------------------------------------------------------------------- */

const step = (title: string, why: string, kind: PackStep["kind"], refs: string[], labels: string[]): PackStep => ({ title, why, kind, refs, labels, time: "", fallback: null, nationNote: false });
const it = (k: Item["key"]) => items.find((i) => i.key === k)!;
const itemStep = (k: Item["key"]) => step(it(k).title, it(k).what, "resource", [`item:${k}`], ["Download"]);
export const plan: PackPlan = {
  intro: "Set up the tracker, then work through the guest journey one SOP at a time. Edit each one to match how you really work. Your progress is saved on this device only.",
  stages: [
    { title: "Set up", steps: [itemStep("g"), itemStep("a")] },
    { title: "The guest journey", steps: [itemStep("b"), itemStep("c"), itemStep("d"), itemStep("e"), itemStep("f")] },
    {
      title: "Make them yours",
      steps: [
        step("Guest message generator", "Write replies for the situations your SOPs don't cover yet.", "tool", ["tool:guest-message-generator"], ["Open the tool"]),
        step("Hosting time calculator", "See where your hosting hours go, and which tasks to systemise next.", "tool", ["tool:airbnb-hosting-time-calculator"], ["Open the tool"]),
      ],
    },
  ],
  doneText: "Your SOPs are set up. Walk through each one with whoever does the work, and review them every 6 months, or whenever something changes.",
};

export const pack: ResourcePack = {
  counts: `${items.length} items · ${plan.stages.reduce((n, s) => n + s.steps.length, 0)}-step routine`,
  warning: "",
  fitsTitle: "",
  fits: "",
  plan,
  nations: [],
  items: items.map((i) => ({ key: i.key, title: i.title, what: i.what, files: [pdfLabel(i), editLabel(i)] })),
  planTitle: "Your SOP routine, step by step",
};
