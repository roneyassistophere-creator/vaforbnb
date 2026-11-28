/**
 * Resource 7, the house rules template: three versions of the same rules
 * (full, short, sign) and the guidance around them. This one source feeds the
 * page (through the admin record), the PDF, the Word document and the plain
 * text file, so the words are identical everywhere. Airbnb policy points are
 * presented as "Airbnb says…" and are on the record's VERIFY list.
 */
import type { TemplateExtra, TemplateMessage } from "../types";

export const slug = "house-rules-template";
export const version = "1.0";
/** VERIFY: the live domain (brand.siteUrl still says "confirm production domain"). */
export const site = "vaforbnb.co.uk";
export const title = "House rules template";
export const subtitle = "Friendly, reasonable house rules for UK holiday lets";

export const fullVersion = `WELCOME TO {PROPERTY NAME}

We're so glad you're here. These few house rules help keep the property lovely for you, our neighbours and the guests who come after you. Thank you for looking after our home as if it were your own.

CHECK-IN AND CHECK-OUT
Check-in is from {Check-in Time} and check-out is by {Check-out Time}. If you'd like to arrive earlier or leave later, just ask. We'll always try to help.

GUESTS AND VISITORS
The property sleeps a maximum of {Maximum Guests} guests. Only guests named on the booking may stay overnight. Please check with us before inviting visitors.

NOISE AND NEIGHBOURS
Our neighbours live here all year round, so please keep noise down, especially between {Quiet Hours Start} and {Quiet Hours End}. Please close doors gently and keep music at a level that can't be heard outside.

NO PARTIES OR EVENTS
Parties and events aren't allowed. Thank you for understanding.

SMOKING AND VAPING
Please don't smoke or vape anywhere inside the property. {Outdoor Smoking Rule, for example: You're welcome to smoke in the garden. Please use the ashtray provided.}

PETS
{Choose one:
Pets aren't allowed, sorry. Assistance dogs are always welcome.
OR
Well-behaved dogs are welcome (maximum {Number of Dogs}). Please keep them off the beds and sofas, and don't leave them alone in the property. Assistance dogs are always welcome.}

LOOKING AFTER THE HOME
Please treat the property with care and let us know straight away if anything is broken or not working. Accidents happen, and we'd always rather know, so we can fix it for the next guest.
Please don't move furniture between rooms, and use the coasters and chopping boards provided.

HEATING AND FRESH AIR
Please use the extractor fan when showering and cooking, and open a window for a few minutes each day. It keeps the property fresh and free of condensation.

KITCHEN, RUBBISH AND RECYCLING
Please put rubbish and recycling in the indoor bins provided. {Recycling Rule, for example: Glass, cans and plastic go in the blue bin.} Our team will take everything out after you leave.

SAFETY
Please don't cover, remove or disconnect any smoke or carbon monoxide alarms. For fire safety, candles, tea lights and incense aren't allowed. Please don't prop open fire doors.
In an emergency, call 999 and give our address: {Full Address including Postcode}.

SECURITY
Please lock the front door and close the windows whenever you go out. If you lose a key or fob, let us know straight away.

{IF YOU HAVE OUTDOOR CAMERAS} CAMERAS
For security, there is {Camera Description, for example: a doorbell camera at the front door}. It only covers {Area Covered}. There are no cameras inside the property.

{FOR FLATS} SHARED AREAS
Please keep corridors and stairways clear, and don't leave bags or bikes in shared areas. {Building Rule, for example: Please don't use the residents' parking bays.}

PARKING
{Parking Rule, for example: Please park only in bay 12. The street is a permit zone, and visitors without a permit may get a fine from the council.}

BEFORE YOU CHECK OUT
There's no need to clean. Our team takes care of that. We'd just ask you to:
1. Leave used dishes in the sink or dishwasher
2. Gather used towels in the bathroom
3. Put rubbish in the indoor bins
4. Turn off the lights and heating, close the windows, and lock up. Please leave the keys {Key Return Instructions}.

Thank you for staying with us. If you need anything at all, message us or call {Contact Phone} ({Support Hours}).

Warm regards,
{Host or Company Name}`;

export const shortVersion = `Welcome to {Property Name}! A few things to keep everyone happy:
- Our neighbours live here full time, so please keep noise down between {Quiet Hours Start} and {Quiet Hours End}.
- No smoking or vaping inside, and no candles (fire safety).
- Please don't cover or remove the smoke and carbon monoxide alarms.
- {Recycling Rule}
- Before you leave: dishes in the sink or dishwasher, towels in the bathroom, lights off and the door locked. Keys {Key Return Instructions}.
- Anything broken? Just tell us. Accidents happen, and we'd rather know.
Thank you, and enjoy your stay!`;

/** The sign's parts (the PDF draws them as a framed page; the card shows them as text). */
export const sign = {
  title: "Welcome to {Property Name}",
  intro: "A few house rules to keep the property lovely for you, our neighbours and the next guests.",
  rules: [
    { icon: "clock", text: "Check-out by {Check-out Time}" },
    { icon: "people", text: "Maximum {Maximum Guests} guests" },
    { icon: "moon", text: "Quiet between {Quiet Hours Start} and {Quiet Hours End}" },
    { icon: "party", text: "No parties or events" },
    { icon: "nosmoke", text: "No smoking or vaping inside" },
    { icon: "flame", text: "No candles. Don't cover the alarms or prop open fire doors." },
    { icon: "bin", text: "Rubbish and recycling in the indoor bins" },
    { icon: "wrench", text: "Something broken? Just tell us." },
  ],
  footer: "Need us? {Contact Phone} ({Support Hours}) · Emergency: 999 · Address: {Full Address including Postcode}",
  signOff: "Thank you for staying with us. {Host or Company Name}",
};
export const signVersion = [sign.title, "", sign.intro, "", ...sign.rules.map((r) => `- ${r.text}`), "", sign.footer, "", sign.signOff].join("\n");

export const exampleLabel = "Example: invented property";
export const exampleTitle = "Example: short version for a 2-bed flat";
export const exampleText = `Welcome to The Mill Flat! A few things to keep everyone happy:
- Our neighbours live here full time, so please keep noise down after 10pm.
- No smoking or vaping inside, and no candles (fire safety).
- Please keep the communal stairwell clear.
- Recycling goes in the blue bin under the sink.
- Before you leave: dishes in the dishwasher, towels in the bath, lights off and the door locked. Keys back in the key safe.
- Anything broken? Just tell us. Accidents happen, and we'd rather know.
Thank you, and enjoy Manchester!`;

export const versions: TemplateMessage[] = [
  { kind: "version", number: 1, title: "Short version", when: "Your listing's additional rules (under 100 words)", timeline: "", order: 1, purpose: "", subject: "", important: "", text: shortVersion, tip: "" },
  { kind: "version", number: 2, title: "Full version", when: "Your welcome book or digital guide", timeline: "", order: 2, purpose: "", subject: "", important: "", text: fullVersion, tip: "" },
  { kind: "version", number: 3, title: "Sign version", when: "A printed sign by the front door (the PDF has it as a framed A4 page)", timeline: "", order: 3, purpose: "", subject: "", important: "", text: signVersion, tip: "" },
];

const extra = (e: Partial<TemplateExtra> & Pick<TemplateExtra, "kind" | "title">): TemplateExtra => ({ intro: "", columns: [], rows: [], items: [], note: "", label: "", text: "", ...e });

export const step1 = extra({
  kind: "table",
  title: "Step 1: Set the 8 standard house rules",
  intro: "Airbnb's standard rules sit in your listing settings, and guests see them before they book.",
  columns: ["Standard rule", "What it controls", "Our recommendation for UK hosts"],
  rows: [
    ["Maximum overnight guests", "How many people can stay", "Match your beds and your fire risk assessment. Never allow more than your beds sleep."],
    ["Pets", "Whether pets are allowed, and how many", "Your choice. If you allow dogs, add the pet rule from the template. Assistance dogs must always be welcomed, even if you don't allow pets."],
    ["Smoking", "Smoking, vaping and e-cigarettes", "No smoking or vaping inside. If you allow it outside, provide an ashtray."],
    ["Quiet hours", "When noise should be kept down", "10pm to 8am suits most UK homes. Check your lease or building rules, which may set their own."],
    ["Events", "Whether events are allowed", "Not allowed."],
    ["Commercial photography", "Filming and photography for business use", "Not allowed without written permission."],
    ["Lock up at check-out", "Locking up and where to return keys", "On. Say where the keys go (key safe, lockbox, on the table)."],
    ["Airbnb Services", "Whether guests can book Airbnb Services, such as a private chef or massage, in your home", "Your choice. To limit them, contact Airbnb."],
  ],
});

export const reasonable = extra({
  kind: "table",
  title: "Reasonable vs not reasonable",
  intro: "Airbnb asks hosts to keep additional rules reasonable for the type of listing. Here are examples, with UK touches added.",
  columns: ["Topic", "Reasonable to ask", "Not reasonable"],
  rows: [
    ["Dishes", "Put used dishes in the sink or dishwasher", "Wash, dry and put everything away"],
    ["Laundry", "Gather used towels", "Strip the beds or start a wash"],
    ["Rubbish", "Use the indoor bins, separating recycling", "Take rubbish to outside bins or off-site"],
    ["Heating and utilities", "Turn off the heating and lights when leaving", "Not use a listed amenity, such as the heating or dishwasher"],
    ["Damage", "Tell us about anything broken", "Pay a fixed fine"],
  ],
  note: "Fines set by your council or building management (for example parking fines) can be explained in your house rules.",
});

export const ukRules = extra({
  kind: "list",
  title: "UK-specific rules worth adding",
  items: [
    "Bins and recycling: councils vary, so tell guests what goes where.",
    "Quiet hours in flats: many leases and buildings set their own rules. Match them.",
    "Fire safety: no candles, don't prop open fire doors, and don't touch the alarms. This supports your fire risk assessment.",
    "Parking: permit zones and residents' bays catch visitors out. Say exactly where guests can and can't park.",
    "Shared areas: keep corridors clear and respect other residents.",
    "Condensation: in winter, ask guests to use the extractor fan when showering and cooking. It's a reasonable request and helps prevent mould.",
    "Cameras: if you have any outside cameras, say where they are and what they cover. Never put cameras inside.",
  ],
});

export const wherePut = extra({
  kind: "list",
  title: "Where to put your house rules",
  items: [
    "Your listing: the 8 standard rules, plus the short version in additional rules. Every rule guests must follow belongs here.",
    "Airbnb says hosts can't add new rules after booking, by message, sign or in person. Your welcome book and sign should repeat your listing's rules, not add new ones. If the full version has a rule your short version doesn't (parking, say), add it to your listing too.",
    "Your pre-arrival message: the top 3 rules (see our Guest message templates).",
    "Your welcome book or digital guide: the full version.",
    "By the front door: the printed sign.",
    "During a stay: a polite reminder message, if needed.",
  ],
});

export const mistakes = extra({
  kind: "numbered",
  title: "8 house rule mistakes to avoid",
  items: [
    "Threatening fines. They put guests off, and Airbnb says hosts generally shouldn't impose them.",
    'Writing rules in capitals. "NO SHOES!!" reads as shouting. Explain the why instead.',
    "Too many rules. Ten clear rules beat thirty. If it isn't important, cut it.",
    "Long check-out chore lists. Ask for four simple things at most.",
    "Rules only in the welcome book. If it matters, put it in your listing, so guests see it before booking.",
    'Contradicting your listing. Don\'t say "pets allowed" and then ban dogs from every room without saying so.',
    "Restricting amenities you advertise. If you list a dishwasher or heating, guests can use them.",
    "Forgetting to update them. Review your rules every 6 months, and whenever your building or the platform changes its rules.",
  ],
});

export const example = extra({ kind: "example", title: exampleTitle, label: exampleLabel, text: exampleText });

export const banner = {
  text: "Update, November 2026: Airbnb is reviewing hosts' additional house rules from 20 November 2026 to March 2027. Rules that aren't reasonable, such as asking guests to strip beds or take rubbish off-site, may need to change. Airbnb says hosts get at least 20 days to update their rules or appeal. This template is written with that review in mind.",
  until: "2027-03-31",
};

export const fillFields = ["Property Name", "Check-in Time", "Check-out Time", "Maximum Guests", "Quiet Hours Start", "Quiet Hours End", "Key Return Instructions", "Contact Phone", "Support Hours", "Host or Company Name"];

export const howTo = [
  "Set the 8 standard rules in your listing first. Guests see them before they book.",
  "Fill in your details above, then copy the short version into your listing's additional rules.",
  "Put the full version in your welcome book or digital guide.",
  "Print the sign version and frame it by the front door.",
  "Want rules written for your exact property? Use our free House rules generator.",
];

export const generatorUrl = `https://www.${site}/free-tools/house-rules-generator`;
export const makeItYours = { title: "Make it yours", text: `Get house rules written for your exact property: ${site}/free-tools/house-rules-generator` };
export const signNote = "Want the sign with your details typed in? Use the editable version.";
export const disclaimer = "A general house rules template, not legal advice. Adapt it to your property, your lease or building rules and your booking platform's current policies. Always welcome assistance dogs.";

export const DASHES = "----------------------------------------";
/** The plain text file: the full version, then the short version, separated by a line of dashes. */
export const plainText = () => `${fullVersion}\n\n${DASHES}\n\n${shortVersion}\n`;

/** Typical values for the word count check. */
export const typical: Record<string, string> = { "Property Name": "The Garden Flat", "Quiet Hours Start": "10pm", "Quiet Hours End": "8am", "Recycling Rule": "Glass, cans and plastic go in the blue bin.", "Key Return Instructions": "in the key safe" };
