/**
 * Resource 9, the check-in and check-out guide (the first guide): the article
 * on the page, the 4-page PDF workbook and the editable "My check-in plan" all
 * come from these sections. The check-in, early check-in, late check-out and
 * check-out messages are the Guest message templates resource's stored text
 * (never copied here), and the guest register text is the Rules Hub card.
 */
import { figuresSeed } from "@/data/figures.seed";
import { formatDate } from "@/lib/tools/figures";
import { gi } from "../guide";
import type { GuideBlock, GuideSection } from "../types";

export const slug = "check-in-check-out-guide";
export const version = "1.0";
/** VERIFY: the live domain (brand.siteUrl still says "confirm production domain"). */
export const site = "vaforbnb.co.uk";
export const title = "Check-in and check-out guide";
export const subtitle = "A workbook for UK holiday lets";

/** The Rules Hub date the files are built for (the apply script checks the database matches). */
export const rulesCheckedISO = String(figuresSeed.find((f) => f.key === "rulesLastChecked")!.value);
export const rulesChecked = formatDate(rulesCheckedISO);

export const MESSAGES = "guest-message-templates";
export const REGISTER = "guest-register";
export const PRICING = "all-in-pricing";

export const takeaways = [
  "Pick check-in and check-out times that give your cleaner enough time, and stick to them.",
  "Choose an access method with a backup, and never print codes.",
  "Send check-in instructions on the morning of arrival, with a photo of the entrance.",
  "Plan for the five common arrival problems before they happen.",
  "Ask for four simple check-out tasks at most, and never ask guests to clean.",
];

/** Plan it boxes (the PDF's fill-in lines and the editable plan's rows), by section id. */
export const plans: Record<string, string[]> = {
  times: ["My check-in time", "My check-out time", "Cleaning window (hours)"],
  access: ["My access method", "My backup", "Spare key held by"],
  problems: ["My contact hours", "Out-of-hours backup", "Local contact for lock-outs"],
  early: ["Early check-in (free / fee £ / not offered)", "Late check-out (free / fee £ / not offered)", "Latest late check-out"],
  checkout: ["Check-out task 1", "Check-out task 2", "Check-out task 3", "Check-out task 4", "Keys go"],
};

export const essentials = [
  "The full address and postcode",
  "A map pin on the exact entrance (and a what3words address if the entrance is hard to find)",
  "A photo of the front door or entrance",
  "Parking: where to park, and where not to",
  "Step-by-step directions from the street to the door, up to 6 steps",
  "The access code or key instructions (in the message only, never printed)",
  "Wi-Fi name and password, and a link to your welcome book",
  "How to contact you, and your contact hours",
  "“In an emergency, call 999 and give the address above.”",
];

export const compare = {
  columns: ["Option", "Good for", "Watch out for", "Our tip"],
  rows: [
    ["Key safe", "Simple, low cost, works without power or Wi-Fi", "Same code for every guest unless you change it; keys can go missing", "Change the code after every stay, and fit it somewhere discreet but easy to find"],
    ["Smart lock", "A new code for every stay; you can see when the door was used", "Needs batteries, and sometimes Wi-Fi; check your lease, building and insurer allow it", "Check the battery level before each arrival, and keep a key backup"],
    ["Keypad on a building door", "Flats with a shared entrance", "You may not control the code", "Check the building's rules, and include both codes in the arrival message"],
    ["Meet in person", "Personal welcome; you can show guests how things work", "Delays and late arrivals; you need someone available", "Agree an arrival window, and have a self check-in backup"],
    ["Key collection from a local business or contact", "When there's no safe place for a key safe", "Opening hours limit late arrivals", "Confirm the hours with the guest before arrival"],
  ],
};

export const problemColumns = ["Problem", "What to do now", "How to prevent it"];
export const problems = [
  ["Guest can't find the property", "Send the map pin, entrance photo and directions again; call them if they're stuck", "Map pin on the entrance, an entrance photo and a what3words address in the check-in message"],
  ["Code or lock doesn't work", "Check the code you sent; use your backup (spare key or remote unlock)", "Test codes before each arrival; check smart lock batteries"],
  ["Guest arrives early", "Offer bag storage or an early check-in if the clean is finished", "Say clearly when check-in starts, and offer early check-in in your pre-arrival message"],
  ["Late-night arrival", "Make sure self check-in works in the dark: lights, a lit key safe, clear steps", "Ask arrival times in your pre-arrival message; check outside lighting"],
  ["Lost key or fob", "Use your spare key; change the code or the lock if needed", "Keep a spare with a trusted local contact; note any charge in your house rules"],
];

export const accessDo = ["Change codes for every stay where you can", "Keep a spare key with a trusted local contact", "Add a photo of the key safe or lock to your instructions"];
export const accessDont = ["Print codes in the welcome book or listing", "Rely on one method with no backup", "Hide the key safe so well that guests can't find it"];
export const checkoutDo = ["Dishes in the sink or dishwasher", "Towels gathered in the bathroom", "Rubbish in the indoor bins", "Lights and heating off, windows closed, door locked, keys returned"];
export const checkoutDont = ["Strip the beds", "Start a wash", "Take rubbish to outside bins or off-site", "Wash, dry and put away every dish"];

export const summary = [
  "Check-in and check-out times set, and the same everywhere",
  "Access method chosen, with a backup and a spare key",
  "Codes changed for every stay where possible, and never printed",
  "Check-in message ready with all 9 essentials, and tested on a phone outside",
  "Guest register set up",
  "Contact hours and out-of-hours backup decided, and told to guests",
  "Early check-in and late check-out policy decided",
  "Check-out tasks: four at most, none of them cleaning",
  "Cleaner handover: before photos, damage report, code change, restock",
];

export const steps = {
  times: [
    "Time a full turnover, including laundry and travel. Ask your cleaner how long it really takes.",
    "Add spare time for a late check-out, a heavy clean or a delay.",
    "Set check-in after that, and check-out before your cleaner arrives.",
    "Use the same times everywhere: listing, messages, welcome book, house rules.",
  ],
  early: [
    "Decide what you'll offer: free when the calendar allows, or a set fee.",
    "Never promise early check-in in advance. Confirm it on the day, once the clean is finished.",
    "Offer late check-out only when there's no arrival that day, or when your cleaner can still finish in time.",
    "If you charge a fee, show the price clearly before the guest agrees.",
    "Offer bag storage if you can't offer early check-in.",
  ],
  handover: [
    "Your cleaner takes before photos of every room on arrival.",
    "They check for damage, missing items and lost property, and report it straight away, with photos.",
    "If there's damage, report it to the booking platform quickly, with photos and costs. Airbnb says to file a reimbursement request within 14 days of the guest's check-out; check your platform's current time limits.",
    "Change the access code, if your method allows it.",
    "Restock, clean and take after photos.",
    "Send the thank-you message, and review the guest honestly.",
  ],
};

export const text = {
  times: "Your times decide how long your cleaner has between guests. Work backwards from the clean: how long a full turnover takes, plus laundry, travel and a little spare time for problems. Many UK holiday lets use a mid-afternoon check-in and a late-morning check-out, but the right times are the ones your team can always meet. Set them in your listing, and use the same times in your messages, welcome book and house rules.",
  access: "Self check-in lets guests arrive whenever suits them after your check-in time, and saves you a trip. Meeting guests in person feels personal, but it ties you to their travel delays. Whatever you choose, have a backup if it fails.",
  instructions: "Most arrival problems come from missing details. Give guests everything in one message, in the order they'll need it, and send it on the morning of arrival or 24 hours before. If you use a guest verification or deposit step, send the instructions only once it's complete.",
  register: "Collect the details before arrival with an online form, or at check-in, and store them securely. Our free Guest register builder sets this up for you.",
  problems: "Most arrival problems are predictable. Decide what you'll do before they happen, and tell guests how to reach you.",
  contactCallout: "Set your contact hours, and plan what happens outside them: a backup contact for lock-outs, and 999 for emergencies. Tell guests both in your check-in message.",
  early: "Guests often ask to arrive early or leave late. A simple policy makes the answer easy and protects your cleaner's time.",
  checkout: "Guests are on holiday. Ask for four simple things at most, and never ask them to clean. Airbnb asks hosts to keep check-out requests reasonable: for example, not asking guests to strip the bed, take rubbish off-site, or wash and put away dishes.",
  checkoutAfter: "Send a check-out reminder the evening before, and a short message on the morning of check-out. If a guest hasn't left on time, message them politely first; if you can't reach them, contact your booking platform's support.",
};

export const tips = {
  times: "Our free Hosting time calculator helps you work out how long each turnover takes.",
  instructions: "Before you switch it on, read the message on your phone standing outside the property. If anything's unclear there, it will be unclear to your guest.",
  handover: "Use our Cleaning checklist and Inventory checklist so nothing is missed.",
};

export const sections: GuideSection[] = [
  {
    id: "times",
    title: "Set your check-in and check-out times",
    items: [gi("text", { text: text.times }), gi("steps", { items: steps.times }), gi("tip", { text: tips.times, label: "Hosting time calculator", href: "/free-tools/airbnb-hosting-time-calculator" }), gi("plan", { items: plans.times })],
  },
  {
    id: "access",
    title: "Choose how guests get in",
    items: [gi("text", { text: text.access }), gi("compare", compare), gi("dodont", { items: accessDo, extra: accessDont }), gi("plan", { items: plans.access })],
  },
  {
    id: "instructions",
    title: "Write check-in instructions that work",
    items: [
      gi("text", { text: text.instructions }),
      gi("checklist", { title: "The 9 things every check-in message needs", items: essentials, numbered: true }),
      gi("templates", { resource: MESSAGES, refs: ["message-6"], label: "See all 10 guest message templates", href: `/free-resources/${MESSAGES}` }),
      gi("tip", { text: tips.instructions }),
    ],
  },
  {
    id: "register",
    title: "Keep a guest register",
    items: [gi("rule", { resource: REGISTER }), gi("text", { text: text.register }), gi("link", { label: "Set up your guest register", href: "/free-tools/guest-register-template" })],
  },
  {
    id: "problems",
    title: "Plan for arrival problems",
    items: [gi("text", { text: text.problems }), gi("problems", { columns: problemColumns, rows: problems }), gi("callout", { text: text.contactCallout }), gi("plan", { items: plans.problems })],
  },
  {
    id: "early",
    title: "Early check-in and late check-out",
    items: [
      gi("text", { text: text.early }),
      gi("steps", { items: steps.early }),
      gi("link", { label: "All-in pricing rules (UK Rules Hub)", href: `/uk-short-let-rules#${PRICING}` }),
      gi("templates", { resource: MESSAGES, refs: ["reply-1", "reply-2"] }),
      gi("plan", { items: plans.early }),
    ],
  },
  {
    id: "checkout",
    title: "Make check-out easy",
    items: [gi("text", { text: text.checkout }), gi("dodont", { items: checkoutDo, extra: checkoutDont }), gi("text", { text: text.checkoutAfter }), gi("templates", { resource: MESSAGES, refs: ["message-8", "message-9"] }), gi("plan", { items: plans.checkout })],
  },
  {
    id: "handover",
    title: "After check-out: the handover to your cleaner",
    items: [gi("steps", { items: steps.handover }), gi("tip", { text: tips.handover, label: "Cleaning checklist", href: "/free-resources/cleaning-checklist" })],
  },
  {
    id: "checklist",
    title: "Your check-in and check-out checklist",
    items: [gi("checklist", { items: summary })],
  },
];

export const guide: GuideBlock = { takeaways, sections };

export const messagesLine = `Copy the check-in, early check-in, late check-out and check-out messages at ${site}/free-resources/${MESSAGES}`;
export const generatorUrl = `https://www.${site}/free-tools/guest-message-generator`;
export const makeItYours = { title: "Make it yours", text: `Write any guest message in seconds: ${site}/free-tools/guest-message-generator` };
export const disclaimer = `General guidance for UK short-let hosts, not legal advice. Check your booking platform's current rules, your lease and your insurance. Guest register details checked ${rulesChecked}.`;
