/**
 * Welcome guide builder: stored content (seeded into the figures table).
 * Emergency numbers and gas guidance are VERIFY items with sources.
 * Use straight text here; the PDF maker swaps curly quotes anyway.
 */

export const model = { version: 1, versionDate: "2026-11-27" };

export type Nation = "england" | "wales" | "scotland" | "ni";
export const nations: { id: Nation; label: string }[] = [
  { id: "england", label: "England" },
  { id: "wales", label: "Wales" },
  { id: "scotland", label: "Scotland" },
  { id: "ni", label: "Northern Ireland" },
];

/** Emergency numbers by nation (VERIFY every entry before launch). */
export const emergency = {
  checked: "2026-11-28",
  all: [
    { id: "emergency", label: "Emergency (police, fire, ambulance, coastguard)", number: "999 (or 112)", source: "GOV.UK / Ofcom: 999 and 112" },
    { id: "police", label: "Police, non-emergency", number: "101", source: "Police.uk: 101" },
    { id: "power", label: "Power cut", number: "105", source: "Energy Networks Association: 105 (England, Scotland and Wales)" },
  ],
  nations: {
    england: {
      medical: { label: "Urgent medical help (not an emergency)", number: "NHS 111", source: "NHS England: 111" },
      gas: { label: "Gas emergency (National Gas Emergency Service)", number: "0800 111 999", source: "National Gas: 0800 111 999" },
    },
    wales: {
      medical: { label: "Urgent medical help (not an emergency)", number: "NHS 111 Wales", source: "NHS 111 Wales" },
      gas: { label: "Gas emergency (National Gas Emergency Service)", number: "0800 111 999", source: "National Gas: 0800 111 999" },
    },
    scotland: {
      medical: { label: "Urgent medical help (not an emergency)", number: "NHS 24 on 111", source: "NHS 24: 111" },
      gas: { label: "Gas emergency (National Gas Emergency Service)", number: "0800 111 999", source: "National Gas: 0800 111 999" },
    },
    ni: {
      medical: { label: "Urgent medical help (not an emergency)", number: "A local GP surgery, or the GP out-of-hours service when surgeries are closed (numbers at nidirect.gov.uk)", source: "nidirect: GP out of hours" },
      gas: { label: "Gas emergency (Northern Ireland)", number: "0800 002 001", source: "Northern Ireland Gas Emergency Service" },
      /** 105 covers Great Britain only. */
      power: { label: "Power cut (NIE Networks)", number: "03457 643 643", source: "NIE Networks" },
    },
  } as Record<Nation, { medical: { label: string; number: string; source: string }; gas: { label: string; number: string; source: string }; /** Replaces the all-UK power cut number (e.g. Northern Ireland). */ power?: { label: string; number: string; source: string } }>,
  /** "If you smell gas" (VERIFY against official guidance). */
  gasSteps: [
    "Call the gas emergency number straight away.",
    "Open doors and windows to let fresh air in.",
    "Turn off the gas at the meter, if you know where it is and can do so safely.",
    "Don't use naked flames, smoke, or switch electrical switches or appliances on or off.",
    "Leave the property and wait outside for the engineer.",
  ],
  callLine: "Emergency? Call 999",
};

export type SectionId = "cover" | "quick" | "arrival" | "wifi" | "heating" | "kitchen" | "bins" | "rules" | "safety" | "local" | "around" | "checkout" | "contact" | "custom1" | "custom2" | "custom3";

export const sections: { id: SectionId; title: string; icon: string; locked?: boolean; fixed?: boolean; defaultOn: boolean }[] = [
  { id: "cover", title: "Cover", icon: "home", fixed: true, defaultOn: true },
  { id: "quick", title: "Quick facts", icon: "star", defaultOn: true },
  { id: "arrival", title: "Arrival and check-in", icon: "key", defaultOn: true },
  { id: "wifi", title: "Wi-Fi and TV", icon: "wifi", defaultOn: true },
  { id: "heating", title: "Heating, hot water and power", icon: "flame", defaultOn: true },
  { id: "kitchen", title: "Kitchen and appliances", icon: "pot", defaultOn: true },
  { id: "bins", title: "Bins and recycling", icon: "bin", defaultOn: true },
  { id: "rules", title: "House rules", icon: "list", defaultOn: true },
  { id: "local", title: "Local guide", icon: "pin", defaultOn: true },
  { id: "around", title: "Getting around", icon: "bus", defaultOn: true },
  { id: "checkout", title: "Check-out", icon: "door", defaultOn: true },
  { id: "safety", title: "Safety and emergencies", icon: "shield", locked: true, defaultOn: true },
  { id: "contact", title: "Contact us", icon: "chat", defaultOn: true },
  { id: "custom1", title: "Custom section 1", icon: "note", defaultOn: false },
  { id: "custom2", title: "Custom section 2", icon: "note", defaultOn: false },
  { id: "custom3", title: "Custom section 3", icon: "note", defaultOn: false },
];

/** Starter text (the host edits it). {hostName} and {propertyName} are filled in. */
export const starter = {
  welcome: {
    friendly: "Welcome to {propertyName}! We're so glad you're here. This guide has everything you need for a relaxed stay. If anything isn't right, just message us. {hostName}",
    professional: "Welcome to {propertyName}. This guide explains how everything works and what to do if you need help. Please read the Quick facts and the Safety page when you arrive. {hostName}",
  },
  arrivalSteps: ["Park or arrive at the front entrance.", "Open the door using the method in your arrival message.", "Leave your shoes by the door and make yourself at home."],
  accessLine: "Your code is in your arrival message.",
  wifiDrops: "If the Wi-Fi drops, switch the router off at the wall, wait 30 seconds and switch it back on. Give it two minutes to reconnect.",
  tvHint: "Please log out of your own streaming accounts before you leave.",
  bins: [
    "General waste: the black bin.",
    "Recycling (clean cans, plastic bottles, paper and card): the recycling bin.",
    "Glass: the glass box, if there is one.",
    "Food waste: the food caddy, if there is one.",
  ],
  binsOverfill: "Please don't overfill the bins: bag and tie rubbish, and put extra bags next to the bin on collection day.",
  fireEscape: "If the alarm sounds or you see fire, leave by the front door straight away. Don't stop to collect belongings. Close doors behind you, go to the street outside, and call 999.",
  alarms: "Please don't cover or remove the smoke or carbon monoxide alarms.",
  lockedOut: "Locked out? Contact us through your booking messages and we'll help.",
  thanks: "Thank you for staying with us. We hope to welcome you back.",
  review: "If you enjoyed your stay, we'd appreciate a review.",
  managed: "Our team replies 8am to 8pm UK time, Monday to Saturday.",
  platformContact: "Message us through your booking app (Airbnb or Booking.com messages).",
  assistanceDogs: "Assistance dogs are always welcome.",
  noParties: "No parties or events.",
  keyReturn: "Leave the keys where you found them and close the door behind you.",
};

export const appliances = [
  { id: "oven", label: "Oven" },
  { id: "hob", label: "Hob" },
  { id: "microwave", label: "Microwave" },
  { id: "dishwasher", label: "Dishwasher" },
  { id: "kettle", label: "Kettle" },
  { id: "toaster", label: "Toaster" },
  { id: "coffee", label: "Coffee machine" },
  { id: "fridge", label: "Fridge-freezer" },
  { id: "washer", label: "Washing machine" },
  { id: "dryer", label: "Tumble dryer" },
  { id: "iron", label: "Iron" },
  { id: "hairdryer", label: "Hairdryer" },
  { id: "cot", label: "Cot" },
  { id: "highchair", label: "High chair" },
];
export const hobTypes = ["gas", "electric", "induction", "ceramic"];
export const accessMethods = ["keypad", "key safe", "smart lock", "meet in person"];
export const securityTypes = ["WPA/WPA2", "WPA3", "WEP", "none"];
export const heatingTypes = ["gas central heating", "electric heaters", "heat pump", "storage heaters", "underfloor heating", "log burner", "other"];
export const placeCategories = [
  { id: "food", label: "Food" },
  { id: "coffee", label: "Coffee" },
  { id: "pub", label: "Pub" },
  { id: "supermarket", label: "Supermarket" },
  { id: "pharmacy", label: "Pharmacy" },
  { id: "park", label: "Park" },
  { id: "attraction", label: "Attraction" },
  { id: "transport", label: "Transport" },
  { id: "other", label: "Other" },
];
export const modes = ["walk", "drive", "bus", "train", "tram", "tube", "cycle"];

/** Guide strength: stored weights (Σ completed ÷ Σ all × 100). */
export const weights = [
  { id: "wifi", label: "Wi-Fi", weight: 10, fix: { section: "wifi", field: "wifiName" } },
  { id: "checkinSteps", label: "Check-in steps", weight: 10, fix: { section: "arrival", field: "steps" } },
  { id: "checkoutTime", label: "Check-out time", weight: 8, fix: { section: "checkout", field: "checkoutTime" } },
  { id: "heatingHowTo", label: "Heating how-to", weight: 8, fix: { section: "heating", field: "howTo" } },
  { id: "hotWater", label: "Hot water", weight: 6, fix: { section: "heating", field: "hotWater" } },
  { id: "binsDay", label: "Bin day", weight: 6, fix: { section: "bins", field: "days" } },
  { id: "parking", label: "Parking (or no parking)", weight: 6, fix: { section: "arrival", field: "parking" } },
  { id: "houseRules", label: "House rules", weight: 8, fix: { section: "rules", field: "checkIn" } },
  { id: "emergencies", label: "Emergencies complete", weight: 12, fix: { section: "safety", field: "postcode" } },
  { id: "fireEscape", label: "Fire escape plan", weight: 10, fix: { section: "safety", field: "fireEscape" } },
  { id: "firstAid", label: "First aid kit location", weight: 4, fix: { section: "safety", field: "firstAid" } },
  { id: "places", label: "At least 3 local places", weight: 6, fix: { section: "local", field: "places" } },
  { id: "contactHours", label: "Contact hours", weight: 6, fix: { section: "contact", field: "hours" } },
];

/** The 12 questions guests ask most, each answered by a check (see questionsAnswered). */
export const questions = [
  { id: "wifi", q: "What's the Wi-Fi?", check: "wifi", fix: { section: "wifi", field: "wifiName" } },
  { id: "getIn", q: "How do I get in?", check: "getIn", fix: { section: "arrival", field: "accessMethod" } },
  { id: "park", q: "Where do I park?", check: "parking", fix: { section: "arrival", field: "parking" } },
  { id: "heating", q: "How does the heating work?", check: "heatingHowTo", fix: { section: "heating", field: "howTo" } },
  { id: "hotWater", q: "How do I get hot water?", check: "hotWater", fix: { section: "heating", field: "hotWater" } },
  { id: "cooking", q: "How do I use the oven or hob?", check: "cooking", fix: { section: "kitchen", field: "appliances" } },
  { id: "bins", q: "Where do the bins go, and when?", check: "bins", fix: { section: "bins", field: "days" } },
  { id: "checkout", q: "What time is check-out?", check: "checkoutTime", fix: { section: "checkout", field: "checkoutTime" } },
  { id: "supermarket", q: "Where's the nearest supermarket?", check: "supermarket", fix: { section: "local", field: "places" } },
  { id: "emergency", q: "What do I do in an emergency?", check: "emergencies", fix: { section: "safety", field: "postcode" } },
  { id: "contact", q: "How do I contact you?", check: "contact", fix: { section: "contact", field: "method" } },
  { id: "rules", q: "What are the house rules?", check: "houseRules", fix: { section: "rules", field: "checkIn" } },
];

/** Guide looks. Fonts are the standard PDF fonts (real text in every PDF). */
export const themes = [
  { id: "clean", label: "Clean", headingFont: "helvetica", headingWeight: "bold", bodyFont: "helvetica", headingStyle: "rule", cssHeading: "Helvetica, Arial, sans-serif", cssBody: "Helvetica, Arial, sans-serif" },
  { id: "warm", label: "Warm", headingFont: "times", headingWeight: "bold", bodyFont: "helvetica", headingStyle: "plain", cssHeading: "'Times New Roman', Times, serif", cssBody: "Helvetica, Arial, sans-serif" },
  { id: "bold", label: "Bold", headingFont: "helvetica", headingWeight: "bold", bodyFont: "helvetica", headingStyle: "band", cssHeading: "Helvetica, Arial, sans-serif", cssBody: "Helvetica, Arial, sans-serif" },
];
export const swatches = ["#5B3FA0", "#1F6B45", "#14212B", "#B8383A", "#0F5E7A", "#8A5A00"];

/** Codes guard and content checks. Review, 24/7 and discrimination lists are shared with the Guest message generator and House rules generator. */
export const checks = {
  codeWords: ["code", "codes", "key safe", "keysafe", "lockbox", "lock box", "keypad", "pin", "alarm", "safe", "door", "padlock", "combination"],
  /** How far (characters) a code word can be from the number. */
  codeWindow: 24,
  codeMessage: "Don't print door, key safe or alarm codes. Send them privately in your arrival message.",
  codeReplacement: "See your arrival message",
  anyTime: ["any time", "anytime", "24 hours"],
  maxTasks: 4,
  messages: {
    gating: "Ask every guest for a review the same way, and don't ask for a rating or offer anything in return.",
    twentyFourSeven: "Only promise the hours you actually cover.",
    discrimination: "Guides can't discriminate against guests.",
    tooManyTasks: "Keep check-out to 4 simple tasks. Guests skip long lists.",
    assistanceDogs: "We've added “Assistance dogs are always welcome” to your pets rule.",
  },
};

export const limits = { arrivalSteps: 6, places: 15, checkoutTasks: 4, custom: 3, text: 600, short: 120 };

export const wording = {
  ready: "Your guide is ready to download. Print it for the property and send the phone version before arrival.",
  notReady: "Add the missing details marked below, then download your guide.",
  footer: "Prepared with VA for BnB",
  contents: "Contents",
  emergencyBand: "EMERGENCIES",
  scanToJoin: "Scan to join the Wi-Fi",
  numbersChecked: "Numbers checked",
};

/** “Try an example”: a sample property, clearly labelled. */
export const example = {
  note: "Example data: a sample property. Replace it with your own details.",
};
