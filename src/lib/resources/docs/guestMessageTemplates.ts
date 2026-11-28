/**
 * Resource 6, guest message templates: the exact text of the 10 scheduled
 * messages and 5 ready replies. This one source feeds the page cards (through
 * the admin record), the PDF, the Word document and the plain text pack, so
 * the words are identical everywhere.
 */
import type { TemplateMessage } from "../types";

export const slug = "guest-message-templates";
export const version = "1.0";
/** VERIFY: the live domain (brand.siteUrl still says "confirm production domain"). */
export const site = "vaforbnb.co.uk";
export const title = "Guest message templates";
export const subtitle = "10 scheduled messages and 5 ready replies for UK holiday lets";

export const SIGN_OFF = "Warm regards,\nReservations Team\n{Company Name}";
const m = (body: string) => `${body}\n\n${SIGN_OFF}`;

export const messages: TemplateMessage[] = [
  {
    kind: "message",
    number: 1,
    title: "Booking confirmation",
    when: "Immediately after the booking is confirmed",
    timeline: "At booking",
    order: 1,
    purpose: "Reassure the guest they've booked with a professional team, and set expectations for what comes next.",
    subject: "Your stay at {Property Name} is confirmed",
    important: "",
    text: m(`Hi {Guest First Name},

Thank you for booking {Property Name}. We're delighted to be hosting you and are already looking forward to your stay.

Here's a quick summary of your booking:
Check-in: {Check-in Date} from {Check-in Time}
Check-out: {Check-out Date} by {Check-out Time}
Guests: {Number of Guests}

There's nothing you need to do right now. Closer to your arrival, we'll send you directions, parking information and everything you need to get in.

If you have any questions or special requests in the meantime, just reply to this message and our team will be happy to help.`),
    tip: "Send every message from the same name. A consistent sign-off makes a small host feel like a professional operator.",
  },
  {
    kind: "message",
    number: 2,
    title: "Pre-arrival 1: getting to know your trip",
    when: "7 days before check-in (or straight after booking if they book within 7 days)",
    timeline: "7 days before",
    order: 2,
    purpose: "Learn the reason for the trip and the arrival time, so you can personalise the stay and plan the clean.",
    subject: "A few quick questions before your stay",
    important: "",
    text: m(`Hi {Guest First Name},

Your stay at {Property Name} is just a week away, and we'd love to make sure everything is ready for you.

Could you let us know:
1. Roughly what time you expect to arrive?
2. Whether you're celebrating anything special, or travelling for work?
3. If you'll need anything extra, such as a travel cot, high chair or a parking space?

This helps us prepare the property just the way you'd like it. Check-in is from {Check-in Time}. If you'd like to arrive earlier, let us know and we'll do our best to arrange it.

Thank you, and speak soon.`),
    tip: "Save the answers in your guest notes. Mentioning a birthday or a work trip in later messages is a personal touch guests remember.",
  },
  {
    kind: "message",
    number: 3,
    title: "Pre-arrival 2: getting here and local tips",
    when: "3 days before check-in",
    timeline: "3 days before",
    order: 4,
    purpose: "Help the guest plan their journey, and remind them of the key house rules before they arrive.",
    subject: "Getting to {Property Name}: travel and local tips",
    important: "",
    text: m(`Hi {Guest First Name},

Your stay is only a few days away, so here are a few things to help you plan.

Getting here: {Nearest Station or Airport and Travel Time}
Parking: {Parking Details}
Nearest supermarket: {Supermarket Name and Distance}
Our favourite places nearby: {Local Recommendation 1}, {Local Recommendation 2}

A few house rules to keep everyone happy:
- Maximum of {Number of Guests} guests
- No parties or events, and quiet hours from {Quiet Hours}
- No smoking inside the property

Your full check-in instructions, including the address and access details, will arrive on the morning of {Check-in Date}.

If there's anything else we can help with, just reply here.`),
    tip: "Keep the house rules in this message to three. Short lists get read; long ones get skimmed.",
  },
  {
    kind: "message",
    number: 4,
    title: "Deposit and guest verification (optional)",
    when: "5 days before check-in, or at booking for last-minute stays",
    timeline: "5 days before",
    order: 3,
    purpose: "Complete a guest verification step, and a refundable deposit hold if you use one, before access details are released.",
    subject: "Action needed: complete your pre-arrival check",
    important: "Only use this if your booking platform allows it. Platforms have their own rules on deposits, holds and links to outside websites. Check them before you switch this message on. For direct bookings, explain the deposit in your booking terms too.",
    text: m(`Hi {Guest First Name},

As part of our standard booking process, we ask every guest to complete a short pre-arrival check before we send the access details. It only takes a couple of minutes.

Please complete it here: {Verification Link}

It includes:
- A quick ID check, which helps keep the property and our neighbours safe
- A refundable deposit hold of {Deposit Amount}. This is a hold, not a charge, and it's released within {Release Days} days of check-out if there's no damage

Please complete it by {Deadline Date}. Once it's done, your check-in instructions will arrive on the morning of your arrival as planned.

If you have any questions about this, just reply and we'll be happy to explain.`),
    tip: `Say "standard booking process" and "every guest". Guests accept a step that applies to everyone.`,
  },
  {
    kind: "message",
    number: 5,
    title: "The day before arrival",
    when: "The day before check-in, around 10am",
    timeline: "Day before",
    order: 5,
    purpose: "Confirm the arrival time, and tell the guest exactly when the access details will arrive.",
    subject: "See you tomorrow at {Property Name}",
    important: "",
    text: m(`Hi {Guest First Name},

Just a quick note to say we're all set for your arrival tomorrow, {Check-in Date}.

The property is being prepared for you, and your check-in instructions will arrive tomorrow at {Instructions Send Time}. Check-in is from {Check-in Time}.

Could you confirm your expected arrival time? It helps us make sure everything is ready when you walk in.

Wishing you a smooth journey, and see you tomorrow.`),
    tip: `If the guest hasn't completed message 4 yet, add: "Please don't forget to complete your pre-arrival check, so we can send your access details."`,
  },
  {
    kind: "message",
    number: 6,
    title: "Check-in instructions",
    when: "The morning of arrival (for example 10am), or 24 hours before",
    timeline: "Arrival day",
    order: 6,
    purpose: "Give the guest everything they need to arrive and get in, without having to message you.",
    subject: "Your check-in instructions for today",
    important: "",
    text: m(`Hi {Guest First Name},

Welcome day is here! Here's everything you need to get settled in.

ADDRESS
{Property Name}
{Full Address including Postcode}
Map pin: {Map Link}
what3words: ///{what3words Address} (takes you to the exact front door)

PARKING
{Parking Details}

GETTING IN
Check-in is from {Check-in Time}.
1. {Step 1, for example: The entrance is the blue door to the left of the shop}
2. {Step 2, for example: The key safe is on the right-hand wall}. Key safe code: {Key Safe Code}
3. {Step 3, for example: Your flat is number 4 on the second floor}
Door code: {Door Code}

INSIDE
Wi-Fi network: {Wi-Fi Name}
Wi-Fi password: {Wi-Fi Password}
House guide (heating, appliances, bins and local tips): {Guidebook Link}

NEED HELP?
Reply to this message, or call {Contact Phone}. Our team is available {Support Hours}.
In an emergency, call 999 and give the address above.

We hope you have a wonderful stay. Please send us a quick message once you're in, so we know you've arrived safely.`),
    tip: `Add a photo of the front door and key safe to your house guide. A what3words address and a door photo prevent most "we can't find it" calls.`,
  },
  {
    kind: "message",
    number: 7,
    title: "First-morning check-in",
    when: "The morning after arrival, around 10am",
    timeline: "First morning",
    order: 7,
    purpose: "Catch any small problem early, while it can still be fixed.",
    subject: "How's everything at {Property Name}?",
    important: "",
    text: m(`Good morning {Guest First Name},

We hope you slept well and are settling in nicely.

Just checking that everything is as you expected. If anything isn't quite right, or you need anything at all, such as extra towels or a local recommendation, please let us know and we'll sort it as quickly as we can.

Enjoy your day.`),
    tip: "Keep this one short. Its only job is to invite small issues now, while you can still fix them.",
  },
  {
    kind: "message",
    number: 8,
    title: "Check-out reminder",
    when: "The evening before check-out, around 6pm",
    timeline: "Evening before check-out",
    order: 8,
    purpose: "Make check-out easy, set clear expectations, and offer a late check-out if your calendar allows.",
    subject: "Check-out tomorrow: a few quick notes",
    important: "",
    text: m(`Hi {Guest First Name},

We hope you've had a lovely stay. Just a friendly reminder that check-out is tomorrow, {Check-out Date}, by {Check-out Time}.

To make it easy, here's all we ask before you leave:
1. Load and start the dishwasher (or leave dishes by the sink)
2. Put rubbish and recycling in the bins at {Bin Location}
3. Close the windows and turn off the lights and heating
4. Leave the keys {Key Return Instructions}

There's no need to strip the beds or do any cleaning. Our team will take care of that.

Would a later check-out help? Depending on availability, we may be able to offer one until {Late Check-out Time} for {Late Check-out Fee}. Just reply and we'll check for you.`),
    tip: "Keep check-out tasks to four or fewer. Guests are on holiday, and a short list is easier to follow.",
  },
  {
    kind: "message",
    number: 9,
    title: "Check-out morning",
    when: "The morning of check-out, around 8am",
    timeline: "Check-out morning",
    order: 9,
    purpose: "A warm send-off and a final reminder, without repeating the full list.",
    subject: "Safe travels from {Property Name}",
    important: "",
    text: m(`Good morning {Guest First Name},

We hope you've had a wonderful stay. Just a gentle reminder that check-out is at {Check-out Time} today.

Please remember to leave the keys {Key Return Instructions} and close the door firmly behind you. Before you go, take a quick look around for chargers, toiletries and anything left in the fridge.

Thank you for looking after the property, and we wish you a safe journey home.`),
    tip: `The "look around for chargers" line saves you posting lost property.`,
  },
  {
    kind: "message",
    number: 10,
    title: "Thank you and review request",
    when: "A few hours after check-out, or the next morning",
    timeline: "After check-out",
    order: 10,
    purpose: "Thank the guest while the stay is fresh, and invite a review in a way that feels natural.",
    subject: "Thank you for staying at {Property Name}",
    important: "",
    text: m(`Hi {Guest First Name},

Thank you so much for staying at {Property Name}. It was a pleasure hosting you, and we hope you enjoyed your time in {Town or City}.

If you have a moment, we'd be very grateful if you could share your experience in a review. As a small business, every review helps other guests find us.

If there's anything we could have done better, please tell us directly. We read every message and use your feedback to improve.

We'd love to welcome you back whenever you're next in the area.`),
    tip: "Send this to every guest, not only the happy ones, and never offer anything in return for a review. On booking platforms, don't invite guests to book direct next time: platforms don't allow it.",
  },
  {
    kind: "reply",
    number: 1,
    title: "Early check-in request",
    when: "A guest asks to arrive early",
    timeline: "",
    order: 11,
    purpose: "",
    subject: "",
    important: "",
    text: m(`Hi {Guest First Name},

Thank you for letting us know. We completely understand wanting to settle in early.

Our cleaning team is scheduled to finish by {Cleaning Finish Time}. We'll message you on the day as soon as the property is ready, and if that's earlier than {Check-in Time}, you're very welcome to check in then.

If you arrive before then, {Luggage Option, for example: you're welcome to leave your bags at ...}.`),
    tip: "",
  },
  {
    kind: "reply",
    number: 2,
    title: "Late check-out request",
    when: "A guest asks to leave later",
    timeline: "",
    order: 12,
    purpose: "",
    subject: "",
    important: "",
    text: m(`Hi {Guest First Name},

Thank you for asking. We'd be happy to help if we can.

We have guests arriving after you, so the latest we can offer is {Late Check-out Time}, for {Late Check-out Fee}. If that works for you, just reply to confirm and we'll update your booking.`),
    tip: "",
  },
  {
    kind: "reply",
    number: 3,
    title: "Something isn't working",
    when: "A guest reports a problem during the stay",
    timeline: "",
    order: 13,
    purpose: "",
    subject: "",
    important: "",
    text: m(`Hi {Guest First Name},

Thank you for letting us know, and we're sorry for the inconvenience.

We're on it. {What You're Doing, for example: Our maintenance contractor will be with you by 2pm today.} In the meantime, {Temporary Fix or Workaround, if any}.

We'll update you as soon as it's sorted. Thank you for your patience.`),
    tip: "",
  },
  {
    kind: "reply",
    number: 4,
    title: "Extra guest or pet request",
    when: "A guest asks to bring an extra person or a pet",
    timeline: "",
    order: 14,
    purpose: "",
    subject: "",
    important: "",
    text: m(`Hi {Guest First Name},

Thank you for checking with us first.

{Choose one:
Yes: We'd be happy to welcome them. {Extra Guest or Pet Fee, if any} Please update the booking so the guest numbers are correct.
No: We're sorry, but the property is set up for a maximum of {Number of Guests} guests and we can't accept pets. Assistance dogs are always welcome.}

If you have any other questions before your stay, just reply here.`),
    tip: `Assistance dogs must always be welcomed, even if you don't allow pets. Keep that line in the "No" version.`,
  },
  {
    kind: "reply",
    number: 5,
    title: "Lost property found",
    when: "Your cleaner finds something a guest left behind",
    timeline: "",
    order: 15,
    purpose: "",
    subject: "",
    important: "",
    text: m(`Hi {Guest First Name},

We hope you got home safely. Our team found {Item Description} after your stay, and we've kept it safe for you.

We can post it back to you for {Postage Cost}, paid before we send it. If you'd like that, please reply with your full postal address. We'll keep it for {Days Kept} days.`),
    tip: "",
  },
];

export const placeholders: { placeholder: string; meaning: string }[] = [
  { placeholder: "{Guest First Name}", meaning: "The guest's first name only. It feels warmer than a full name." },
  { placeholder: "{Property Name}", meaning: `A memorable name for the property, for example "The Garden Flat".` },
  { placeholder: "{Company Name}", meaning: "Your business name, used in every sign-off." },
  { placeholder: "{Check-in Date} / {Check-out Date}", meaning: "Booking dates. Most tools fill these in automatically." },
  { placeholder: "{Check-in Time} / {Check-out Time}", meaning: "Your standard times, for example 3pm and 11am." },
  { placeholder: "{Number of Guests}", meaning: "The maximum number of guests." },
  { placeholder: "{Full Address including Postcode}", meaning: "Send only in the check-in message, not before." },
  { placeholder: "{Map Link}", meaning: "A map pin on the exact entrance, not just the street." },
  { placeholder: "{what3words Address}", meaning: "A free 3-word code for the exact front door. Useful for flats and rural properties." },
  { placeholder: "{Door Code} / {Key Safe Code}", meaning: "Change them for every stay if your lock allows it." },
  { placeholder: "{Wi-Fi Name} / {Wi-Fi Password}", meaning: "Copy them exactly. One wrong character means a message to you." },
  { placeholder: "{Guidebook Link}", meaning: "Your digital house guide." },
  { placeholder: "{Verification Link} / {Deposit Amount} / {Release Days}", meaning: "From your verification or deposit provider." },
  { placeholder: "{Support Hours}", meaning: "When guests can reach you, for example 8am to 8pm, Monday to Saturday." },
  { placeholder: "{Contact Phone}", meaning: "The number guests should call during your support hours." },
  { placeholder: "{Late Check-out Time} / {Late Check-out Fee}", meaning: "Only if you offer it." },
];

export const beforeList = [
  "Send yourself a test booking, or preview each message, and check every placeholder has filled in.",
  "Make sure the check-in message only goes out after the verification or deposit step (if you use one).",
  "Read the check-in instructions on your phone, standing outside the property. If anything is unclear there, it will be unclear to your guest.",
  "Check your booking platform's rules on deposits, contact details and links before you switch on message 4.",
  "Review your messages every 3 months, and after any change to codes, Wi-Fi or parking.",
];

/** Placeholders the "Fill in your details" panel fills in, everywhere they appear. */
export const fillFields = ["Property Name", "Company Name", "Check-in Time", "Check-out Time", "Support Hours", "Contact Phone"];

export const howTo = [
  "Pick the messages you need. Most hosts use all 10.",
  `Replace everything in {curly brackets} with your details, or type them into "Fill in your details" on the page and copy.`,
  "Paste each message into your booking platform's scheduled messages or your channel manager, and set the timing shown.",
  "Send yourself a test, and read the check-in message on your phone, standing outside the property.",
  "Need a reply to an unusual question? Use our free Guest message generator.",
];

export const copyTip = `Copy them from ${site}/free-resources/guest-message-templates or the editable version.`;
export const pdfNote = "This PDF is for reading and printing. Copying is easier from the page or the editable versions.";
export const generatorUrl = `https://www.${site}/free-tools/guest-message-generator`;
export const makeItYours = { title: "Make it yours", text: `Need a reply for a tricky situation? ${site}/free-tools/guest-message-generator` };
export const disclaimer = "General message templates. Adapt them to your property and your booking platform's rules, including its rules on deposits, contact details and off-platform payments. Never offer rewards for reviews.";

/** Placeholders that are one-off examples inside a message (not in the placeholder guide). */
export const oneOffPlaceholders = [
  /^\{Step \d/,
  /^\{Choose one/,
  /^\{Item Description\}$/,
  /^\{Postage Cost\}$/,
  /^\{Days Kept\}$/,
  /^\{Extra Guest or Pet Fee, if any\}$/,
  /^\{Cleaning Finish Time\}$/,
  /^\{Luggage Option/,
  /^\{What You're Doing/,
  /^\{Temporary Fix/,
  /^\{Instructions Send Time\}$/,
  /^\{Deadline Date\}$/,
  /^\{Bin Location\}$/,
  /^\{Key Return Instructions\}$/,
  /^\{Town or City\}$/,
  /^\{Quiet Hours\}$/,
  /^\{Parking Details\}$/,
  /^\{Nearest Station/,
  /^\{Supermarket/,
  /^\{Local Recommendation/,
];

/** Every placeholder in a text (outermost curly brackets, so nested ones stay inside their parent). */
export function placeholdersIn(text: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = -1;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "{") {
      if (depth === 0) start = i;
      depth++;
    } else if (text[i] === "}" && depth > 0) {
      depth--;
      if (depth === 0) out.push(text.slice(start, i + 1));
    }
  }
  return out;
}

/** Plain text for one message (as copied): title, when, subject, then the message. */
export function plainBlock(x: TemplateMessage): string {
  const head = x.kind === "message" ? `MESSAGE ${x.number} OF 10 · ${x.title}` : `REPLY ${x.number} · ${x.title}`;
  const lines = [head, `${x.kind === "message" ? "When to send" : "Use when"}: ${x.when}`];
  if (x.subject) lines.push(`Email subject: ${x.subject}`);
  return `${lines.join("\n")}\n\n${x.text}`;
}

export const DASHES = "----------------------------------------";
/** The plain text pack: every message in order, separated by a line of dashes. */
export const plainTextPack = () => [`${title.toUpperCase()}\n${subtitle}\nFrom ${site}. Replace everything in {curly brackets} with your details.`, ...messages.map(plainBlock)].join(`\n\n${DASHES}\n\n`) + "\n";
