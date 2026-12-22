/**
 * The Set-up and furnishing budget: what to buy for a new short let, how many
 * (worked out from the host's rooms, beds and guests), what it costs and
 * what's left. No prices are given: the host types their own. Legal and safety
 * items point to their UK Rules Hub card.
 */
import { brand } from "@/config/brand";
import type { SheetBlock, SheetTab } from "../types";

export const slug = "setup-and-furnishing-budget";
export const version = "1.0";
export const site = brand.domain;
export const title = "Set-up and furnishing budget";
const v = version.replace(".", "-");
export const workbookFile = `vaforbnb-setup-and-furnishing-budget-v${v}.xlsx`;
export const quickStartFile = `vaforbnb-setup-and-furnishing-budget-quick-start-v${v}.pdf`;

/** Settings (Settings tab, column B from row 2): label, starting value, note. */
export const settings: { key: string; label: string; value: number | ""; note: string; kind?: "money" | "percent" | "text" }[] = [
  { key: "name", label: "Property name", value: "", note: "For your own reference.", kind: "text" },
  { key: "bedrooms", label: "Bedrooms", value: 2, note: "" },
  { key: "doubles", label: "Double or king beds", value: 1, note: "" },
  { key: "singles", label: "Single beds (including sofa beds you make up)", value: 2, note: "" },
  { key: "bathrooms", label: "Bathrooms", value: 1, note: "" },
  { key: "guests", label: "Maximum guests", value: 4, note: "" },
  { key: "linenSets", label: "Linen sets per bed", value: 3, note: "One on the bed, one in the wash, one spare. Our Linen and supplies calculator works out the right number for your turnovers." },
  { key: "towelSets", label: "Towel sets per guest", value: 3, note: "The same idea as linen: one in use, one in the wash, one spare." },
  { key: "budget", label: "Your total budget £", value: "", note: "Optional. The Summary shows what's left.", kind: "money" },
  { key: "contingency", label: "Contingency (your choice)", value: 0.1, note: "Money kept back for surprises. 10% is a starting point: change it to suit you.", kind: "percent" },
];
/** Settings!B<row> for a setting. */
export const settingCell = (key: string) => `Settings!$B$${settings.findIndex((s) => s.key === key) + 2}`;
const S = settingCell;

/** How many to buy: a number, or a formula from Settings (Excel syntax, no "="). */
export const qty = {
  beds: `${S("doubles")}+${S("singles")}`,
  bedrooms: S("bedrooms"),
  bathrooms: S("bathrooms"),
  guests: S("guests"),
  linen: `(${S("doubles")}+${S("singles")})*${S("linenSets")}`,
  towels: `${S("guests")}*${S("towelSets")}`,
  pillows: `${S("guests")}*2`,
  bathMats: `${S("bathrooms")}*${S("towelSets")}`,
  teaTowels: S("towelSets"),
};
export const qtyNote: Record<keyof typeof qty, string> = {
  beds: "One per bed",
  bedrooms: "One per bedroom",
  bathrooms: "One per bathroom",
  guests: "One per guest",
  linen: "Beds × linen sets per bed",
  towels: "Guests × towel sets per guest",
  pillows: "Two per guest",
  bathMats: "Bathrooms × towel sets",
  teaTowels: "Towel sets per guest",
};

export type BudgetItem = { area: string; item: string; priority: "Must have" | "Nice to have"; card: string; qty: keyof typeof qty | number };
const must = "Must have" as const;
const nice = "Nice to have" as const;
const it = (area: string, item: string, priority: BudgetItem["priority"], q: BudgetItem["qty"], card = ""): BudgetItem => ({ area, item, priority, card, qty: q });

export const areas = ["Bedrooms", "Bathrooms", "Kitchen", "Living and dining", "Laundry and cleaning", "Safety and compliance", "Tech and access", "Guest supplies", "Launch"] as const;

/** The starting list. Hosts delete what they don't need and add their own. */
export const items: BudgetItem[] = [
  it("Bedrooms", "Bed frames", must, "beds"),
  it("Bedrooms", "Mattresses (with permanent fire safety labels)", must, "beds", "furniture-fire-safety"),
  it("Bedrooms", "Mattress protectors", must, "beds"),
  it("Bedrooms", "Duvets", must, "beds"),
  it("Bedrooms", "Pillows", must, "pillows"),
  it("Bedrooms", "Pillow protectors", must, "pillows"),
  it("Bedrooms", "Bed linen sets (sheet, duvet cover, pillowcases)", must, "linen"),
  it("Bedrooms", "Blackout curtains or blinds", must, "bedrooms"),
  it("Bedrooms", "Wardrobe or clothes rail, with hangers", must, "bedrooms"),
  it("Bedrooms", "Bedside tables and lamps", nice, "bedrooms"),
  it("Bedrooms", "Mirror", nice, "bedrooms"),
  it("Bathrooms", "Bath towels", must, "towels"),
  it("Bathrooms", "Hand towels", must, "towels"),
  it("Bathrooms", "Bath mats", must, "bathMats"),
  it("Bathrooms", "Toilet brush and bin", must, "bathrooms"),
  it("Bathrooms", "Shower curtain or screen", nice, "bathrooms"),
  it("Bathrooms", "Hairdryer", nice, 1),
  it("Kitchen", "Pans and cookware", must, 1),
  it("Kitchen", "Plates, bowls and mugs (one of each per guest)", must, "guests"),
  it("Kitchen", "Cutlery (one set per guest)", must, "guests"),
  it("Kitchen", "Glasses", must, "guests"),
  it("Kitchen", "Kettle and toaster", must, 1),
  it("Kitchen", "Utensils, knives and chopping boards", must, 1),
  it("Kitchen", "Tea towels", must, "teaTowels"),
  it("Kitchen", "Bins for rubbish and recycling", must, 1),
  it("Kitchen", "Microwave", nice, 1),
  it("Living and dining", "Sofa (with permanent fire safety labels)", must, 1, "furniture-fire-safety"),
  it("Living and dining", "Dining table", must, 1),
  it("Living and dining", "Dining chairs", must, "guests"),
  it("Living and dining", "TV", nice, 1),
  it("Living and dining", "Lamps", nice, 1),
  it("Living and dining", "Rug and cushions", nice, 1),
  it("Laundry and cleaning", "Vacuum cleaner", must, 1),
  it("Laundry and cleaning", "Mop, bucket and cleaning kit", must, 1),
  it("Laundry and cleaning", "Iron and ironing board", nice, 1),
  it("Laundry and cleaning", "Washing machine (or a laundry service)", nice, 1),
  it("Laundry and cleaning", "Clothes drying rack", nice, 1),
  it("Safety and compliance", "Fire risk assessment (yourself, or a competent assessor)", must, 1, "fire-risk-assessment"),
  it("Safety and compliance", "Interlinked smoke and heat alarms", must, 1, "smoke-co-alarms"),
  it("Safety and compliance", "Carbon monoxide alarm (with a gas or solid fuel appliance)", must, 1, "smoke-co-alarms"),
  it("Safety and compliance", "Gas safety check (if you have gas)", must, 1, "gas-safety"),
  it("Safety and compliance", "Electrical safety check", must, 1, "electrical-safety"),
  it("Safety and compliance", "Fire blanket", must, 1, "fire-risk-assessment"),
  it("Safety and compliance", "Rechargeable torches or emergency lighting", must, "bedrooms", "fire-risk-assessment"),
  it("Safety and compliance", "Insurance that covers paying guests", must, 1, "insurance"),
  it("Safety and compliance", "Licence, registration or certificate (if your nation needs one)", must, 1),
  it("Safety and compliance", "First aid kit", must, 1),
  it("Tech and access", "Broadband and Wi-Fi router", must, 1),
  it("Tech and access", "Key safe or smart lock", must, 1),
  it("Tech and access", "Spare keys", must, 1),
  it("Guest supplies", "Toiletries (soap, shower gel, shampoo): first stock", must, 1),
  it("Guest supplies", "Toilet roll, kitchen roll and bin bags: first stock", must, 1),
  it("Guest supplies", "Tea, coffee and sugar: first stock", nice, 1),
  it("Guest supplies", "Welcome book printing", nice, 1),
  it("Launch", "Deep clean before the first guest", must, 1),
  it("Launch", "Professional photos", nice, 1),
];

export const statuses = ["To buy", "Ordered", "Bought", "Have already"];

export const tabs: SheetTab[] = [
  { name: "Start here", job: "How to use the budget, and how the numbers work.", kind: "read", image: "tab-start-here.png" },
  { name: "Settings", job: "Your rooms, beds, bathrooms and guests, your linen and towel sets, your budget and contingency.", kind: "fill", image: "tab-settings.png" },
  { name: "Budget", job: "Every item by room, with priority, quantity, unit cost, status and what you actually spent. Legal and safety items link to the Rules Hub.", kind: "fill", image: "tab-budget.png" },
  { name: "Summary", job: "Totals by room, must-haves, legal and safety, contingency, what's left of your budget, and what's still to buy.", kind: "auto", image: "tab-summary.png" },
];

export const steps = [
  "On Settings, enter your bedrooms, beds, bathrooms and maximum guests. The quantities on Budget update themselves.",
  "On Budget, delete anything you don't need and add your own items at the bottom.",
  "Type the unit cost for each item. The planned cost works itself out.",
  "As you shop, set each item's status and type what you actually spent.",
  "Check Summary for your total, contingency, what's left and what's still to buy.",
];

export const numbers: [string, string, string][] = [
  ["Bed linen sets", "Beds × linen sets per bed", "3 beds × 3 sets = 9"],
  ["Towel sets", "Maximum guests × towel sets per guest", "4 guests × 3 sets = 12"],
  ["Pillows", "Two per guest", "4 guests × 2 = 8"],
  ["Planned cost", "Quantity × the unit cost you enter", "9 linen sets × your price per set"],
  ["Planned total", "All planned costs added up", "Every row with a unit cost"],
  ["Contingency", "Planned total × your contingency %", "10% of your planned total"],
  ["Left in budget", "Your budget − (planned total + contingency)", "Blank until you enter a budget"],
  ["Legal and safety", "Planned cost of every item marked Y", "Fire, gas, electrical, alarms, insurance"],
];

export const takeaways = [
  "Start with the must-haves: safety, beds, bathrooms and the kitchen.",
  "Enter your rooms, beds and guests once: linen, towels, pillows and more work themselves out.",
  "Check every mattress and sofa has a permanent fire safety label before you buy.",
  "Keep some money back for surprises, and track what you actually spend.",
];

export const extras = [
  "Works out quantities from your beds, bathrooms and guests",
  "Splits must-haves from nice-to-haves",
  "Links every legal and safety item to its Rules Hub card",
  "Adds a contingency you choose",
  "Shows what's left of your budget",
  "Tracks what's to buy, ordered and bought",
  "Compares planned with actual spend",
];

export const howTo = [
  "Settings: enter your rooms, beds, bathrooms and maximum guests (the example values are there to show how it works: change them).",
  "Budget: Qty works itself out from Settings for beds, linen, towels and more. Type over any number if you need a different amount.",
  "Budget: type each unit cost. Planned £ = Qty × unit cost. Delete rows you don't need; add your own at the bottom.",
  "Budget: set the status as you shop (To buy, Ordered, Bought, Have already) and type what you actually spent.",
  "Summary: totals by room, must-haves, legal and safety, contingency and what's left of your budget.",
];

export const disclaimer = "A planning template, not financial advice. Prices are yours to fill in: we don't suggest any. Legal and safety items point to our UK Rules Hub; check the current rules for your property and nation.";

export const worksIn = ["Microsoft Excel", "Google Sheets"];

export const sheet: SheetBlock = {
  takeaways,
  worksIn,
  tabs,
  steps,
  numbers,
  extrasTitle: "What it does",
  extras,
  heroImage: "tab-budget.png",
  dataNote: "Free, no sign-up. Your figures stay in your own copy.",
  quickCheck: false,
};
