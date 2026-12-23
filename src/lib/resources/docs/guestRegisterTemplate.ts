/**
 * Guest register template: the record UK law asks holiday let hosts to keep
 * of every guest aged 16 or over (Immigration (Hotel Records) Order 1972).
 * The rules (who to record, what to record, how long to keep it) are the
 * Guest register builder's own stored figures, and the pre-arrival message is
 * that tool's own message, so the template and the tool can't disagree.
 * One source for the page, the PDF (3 pages), the Word document and the Excel register.
 */
import { brand } from "@/config/brand";
import { figuresSeed } from "@/data/figures.seed";
import { guestMessage, readLists, registerColumns } from "@/lib/tools/guest-register";
import type { Figures } from "@/lib/tools/figures";
import type { TemplateExtra, TemplateMessage } from "../types";

export const slug = "guest-register-template-printable";
export const version = "1.1";
export const site = brand.domain;
export const title = "Guest register template";
export const subtitle = "A printable guest record for UK holiday lets and short lets";
export const toolSlug = "guest-register-template";
export const toolPath = `/free-tools/${toolSlug}`;
export const toolUrl = `https://www.${site}${toolPath}`;
const v = version.replace(".", "-");
export const files = { pdf: `vaforbnb-guest-register-template-v${v}.pdf`, docx: `vaforbnb-guest-register-template-v${v}.docx`, xlsx: `vaforbnb-guest-register-template-v${v}.xlsx` };

/** The Guest register builder's stored rules (seed copy; the live tool reads the same figures). */
const seedFigures: Figures = Object.fromEntries(figuresSeed.map((f) => [f.key, f]));
export const lists = readLists(seedFigures);
export const minAge = lists.minAge;
export const keepMonths = lists.retentionMonths;
export const commonwealthUrl = "https://thecommonwealth.org/our-member-countries";
export const orderUrl = "https://www.legislation.gov.uk/uksi/1972/1689";

const extra = (e: Partial<TemplateExtra> & Pick<TemplateExtra, "kind" | "title">): TemplateExtra => ({ intro: "", columns: [], rows: [], items: [], note: "", label: "", text: "", ...e });

/* ---- What to record --------------------------------------------------------------------- */

export const everyGuest = ["Full name", "Nationality", "Date of arrival"];
export const otherGuests = ["Passport number, or the number of another ID document that shows their nationality", "Where the passport or ID was issued", "Their next destination, with the address if they know it"];

export const whatToRecord = extra({
  kind: "table",
  title: "Step 1: Know what to record",
  intro: `The Immigration (Hotel Records) Order 1972 covers any premises that provide sleeping accommodation for reward, which includes holiday lets. It applies in England, Scotland, Wales and Northern Ireland.`,
  columns: ["Who", "What to record"],
  rows: [
    [`Every guest aged ${minAge} or over`, "Full name, nationality and date of arrival"],
    ["Guests who aren't British, Irish or Commonwealth citizens", `Also: ${otherGuests.map((x) => x.charAt(0).toLowerCase() + x.slice(1)).join("; ")}`],
    [`Children under ${minAge}`, "Nothing is required"],
  ],
  note: `Keep each record for at least ${keepMonths} months. The police can ask to see it. Check whether a guest is a Commonwealth citizen against the Commonwealth Secretariat's member list.`,
});

/* ---- The texts to copy ------------------------------------------------------------------ */

/** The Guest register builder's own pre-arrival message, with placeholders. */
export const preArrival = guestMessage({ guestName: "{Guest Name}", property: "{Property Name}", host: "{Host or Company Name}", tone: "friendly", channel: "airbnb" }, lists);

export const checkInCard = `GUEST DETAILS: {PROPERTY NAME}

Welcome! UK law asks us to record a few details for every guest aged ${minAge} or over. Please fill in one card for each adult guest.

EVERY GUEST
Full name: ____________________
Nationality: ____________________
Date of arrival: ____________________

ONLY IF YOU'RE NOT A BRITISH, IRISH OR COMMONWEALTH CITIZEN
Passport or ID number: ____________________
Place of issue: ____________________
Next destination after this stay: ____________________
Address of your next destination (if known): ____________________

We use these details only to keep the guest record the law requires. We store them securely and delete them after ${keepMonths} months. Please don't send photos of passports.`;

export const privacyNote = `How we use your details
UK law (the Immigration (Hotel Records) Order 1972) asks us to keep a record of every guest aged ${minAge} or over who stays at {Property Name}. We record your full name, nationality and arrival date. If you aren't a British, Irish or Commonwealth citizen, we also record your passport or ID number, where it was issued and your next destination.
We use these details only for this record. We keep them securely for ${keepMonths} months, then delete them. We only share them if the police ask to see the record, as the law allows.
Questions? Contact {Host or Company Name} at {Contact Email}.`;

export const whyReply = `Hi {Guest Name}, thanks for asking! It's a UK legal requirement for every holiday let, not just us: we have to keep a record of each guest aged ${minAge} or over. We only need your name and nationality, plus passport details and your next destination if you aren't a British, Irish or Commonwealth citizen. We keep it securely and delete it after ${keepMonths} months. You don't need to send a photo of your passport.`;

export const cards: TemplateMessage[] = [
  { kind: "version", number: 1, title: "Pre-arrival message", when: "Send 3 to 7 days before arrival, through the booking platform", timeline: "", order: 1, purpose: "", subject: "", important: "", text: preArrival, tip: "This is the same message our free Guest register builder writes for you." },
  { kind: "version", number: 2, title: "Check-in card", when: "Print it, or copy it into an online form, and ask each adult guest to fill one in", timeline: "", order: 2, purpose: "", subject: "", important: "", text: checkInCard, tip: "The PDF has two cards ready to print on page 3." },
  { kind: "version", number: 3, title: "Privacy note", when: "Your welcome book, online form or booking confirmation", timeline: "", order: 3, purpose: "", subject: "", important: "", text: privacyNote, tip: "" },
  { kind: "reply", number: 4, title: "Reply: “Why do you need my details?”", when: "A guest asks why you need their details", timeline: "", order: 4, purpose: "", subject: "", important: "", text: whyReply, tip: "" },
];

export const fillFields = ["Property Name", "Guest Name", "Host or Company Name", "Contact Email"];

/* ---- After the cards -------------------------------------------------------------------- */

export const keeping = extra({
  kind: "list",
  title: "Keeping the register safe",
  items: [
    "Keep the register somewhere only you and your team can open: a locked drawer, or a password-protected file. Never leave it in the property where other guests can read it.",
    "Record every adult guest, not just the lead booker.",
    `Keep each record for at least ${keepMonths} months, then delete or shred it unless you have a reason to keep it longer.`,
    "Collect only what the law asks for. You don't need copies or photos of passports.",
    "If the police ask to see the register, you must show it to them.",
    "The register holds personal data, so data protection law applies. Tell guests why you collect it, for example with our privacy note in your welcome book.",
  ],
});

export const whichOne = extra({
  kind: "table",
  title: "Paper, spreadsheet or our free tool?",
  columns: ["Option", "Good for", "Watch out for"],
  rows: [
    ["Printed register (PDF, page 2)", "A guest book by the door or a host on site at check-in", "Store it securely between stays, not in the property"],
    ["Check-in cards (PDF, page 3)", "Guests filling in their own details on arrival", "Collect the cards before the next guests arrive"],
    ["Excel register", "Several properties, or details sent to you by message", "Password-protect the file, and delete rows after the keep-until date"],
    ["Guest register builder (free tool)", "Recording stays in your browser, with reminders of what to ask each guest", "Download a copy regularly: it saves on your own device"],
  ],
});

export const mistakes = extra({
  kind: "numbered",
  title: "6 guest register mistakes to avoid",
  items: [
    `Recording only the lead guest. Every guest aged ${minAge} or over needs a record.`,
    "Asking for passport photos. You only need the number and where it was issued, and only for some guests.",
    "Leaving the register in the property, where the next guests can read it.",
    `Keeping records for ever. Delete them once you no longer need them, after at least ${keepMonths} months.`,
    "Forgetting the next destination for guests who aren't British, Irish or Commonwealth citizens.",
    "Assuming the booking platform keeps the record for you. The register is your responsibility as the host.",
  ],
});

/* ---- How to use, make it yours, disclaimer ---------------------------------------------- */

export const howTo = [
  "Check who to record and what to record in Step 1.",
  "Send the pre-arrival message, or print the check-in cards for guests to fill in.",
  "Write each adult guest into the printed register, or the Excel register.",
  `Keep the register secure, and delete each record after ${keepMonths} months.`,
  "Prefer to do it in your browser? Use our free Guest register builder.",
];

export const makeItYours = { title: "Make it yours", text: `Record stays in your browser and see what to ask each guest: ${site}${toolPath}` };
export const disclaimer = `A general template for the guest record UK law asks for, not legal advice. Check the Immigration (Hotel Records) Order 1972 and your data protection duties for your own business. Record every guest aged ${minAge} or over.`;

/* ---- The printed register --------------------------------------------------------------- */

export const printedColumns = ["Arrival", "Departure", "Full name", "Nationality", "Passport or ID no.", "Place of issue", "Next destination (and address if known)"];
export const exampleRow = ["25/11/2026", "28/11/2026", "Amélie Martin", "France", "12AB34567", "France", "Paris"];
export const exampleNote = "Example (invented guest): cross out the first row.";
export const blankRows = 19;

/** The Excel register: the Guest register builder's CSV columns, plus Keep until (worked out). */
export const workbookColumns = [...registerColumns, "Keep until (worked out)"];
