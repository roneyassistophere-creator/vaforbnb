/**
 * Resource 10, the UK host guidebook (the flagship guide): 10 chapters that
 * connect the rest of the site. Every rule shown comes from its live UK Rules
 * Hub card (never written here); tools, resources and services are references
 * that link once live and show "(coming soon)" until then.
 */
import { brand } from "@/config/brand";
import { figuresSeed } from "@/data/figures.seed";
import { formatDate } from "@/lib/tools/figures";
import { gi } from "../guide";
import type { GuideBlock, GuideItem, GuideSection } from "../types";

export const slug = "uk-host-guidebook";
export const version = "1.5";
export const site = brand.domain;
export const title = "The UK Airbnb host guide";
export const subtitle = "From first listing to a busy calendar, in 10 chapters";

/** The Rules Hub date the files are built for (the apply script checks the database matches). */
export const rulesCheckedISO = String(figuresSeed.find((f) => f.key === "rulesLastChecked")!.value);
export const rulesChecked = formatDate(rulesCheckedISO);

export const takeaways = [
  "Check the rules and the numbers before you buy, furnish or list.",
  "Get safe and legal first: a fire risk assessment, gas safety if you have gas, and your nation's licence or registration.",
  "A clear title, a specific description and great photos do most of the work in getting booked.",
  "Price for the season and the local calendar, not one rate all year.",
  "Reviews come from small things done every time: clear messages, a spotless clean and quick fixes.",
];

export const howToUse = [
  "Read the chapters in order the first time; each one is short.",
  "Use the tool or checklist at the end of each chapter for that step.",
  "Check the Rules Hub cards named in each chapter: they're kept up to date.",
  "Tick off your progress in the “My launch plan” checklist.",
];

type Ref = [string, string];
const tools = (...refs: Ref[]) => gi("links", { title: "Your tools for this step", refs: refs.map((r) => r[0]), extra: refs.map((r) => r[1]) });
const rules = (...anchors: string[]) => gi("rules", { title: "Rules to check", refs: anchors });
const cards = (...anchors: string[]) => gi("rulecards", { refs: anchors });
const service = (...ids: string[]) => gi("service", { refs: ids });

const T = {
  compliance: ["tool:uk-short-let-compliance-checker", "UK compliance checker"] as Ref,
  profit: ["tool:short-let-profit-calculator", "Short-let profit calculator"] as Ref,
  vsLong: ["tool:short-let-vs-long-let-calculator", "Short-let vs long-let calculator"] as Ref,
  hosting: ["tool:airbnb-hosting-time-calculator", "Hosting time calculator"] as Ref,
  certificates: ["tool:holiday-let-certificate-reminders", "Certificate reminders"] as Ref,
  register: ["tool:guest-register-template", "Guest register builder"] as Ref,
  linen: ["tool:linen-and-supplies-calculator", "Linen and supplies calculator"] as Ref,
  aiScore: ["tool:airbnb-ai-readiness-score", "AI-readiness listing scorer"] as Ref,
  title: ["tool:airbnb-title-checker", "Title checker"] as Ref,
  description: ["tool:airbnb-description-builder", "Description builder"] as Ref,
  shotList: ["tool:airbnb-photo-shot-list", "Photo shot list planner"] as Ref,
  events: ["tool:uk-event-calendar", "UK event calendar"] as Ref,
  cleaningFee: ["tool:airbnb-cleaning-fee-calculator", "Cleaning fee calculator"] as Ref,
  longStay: ["tool:long-stay-discount-calculator", "Long-stay discount calculator"] as Ref,
  performance: ["tool:occupancy-adr-revpar-calculator", "Booking performance calculator"] as Ref,
  messageGen: ["tool:guest-message-generator", "Guest message generator"] as Ref,
  welcomeGen: ["tool:welcome-guide-builder", "Welcome guide builder"] as Ref,
  rulesGen: ["tool:house-rules-generator", "House rules generator"] as Ref,
  cleaningGen: ["tool:cleaning-checklist-generator", "Cleaning checklist generator"] as Ref,
  rates: ["tool:holiday-let-business-rates-checker", "Business rates qualifier"] as Ref,
  direct: ["tool:direct-booking-savings-calculator", "Direct booking savings calculator"] as Ref,
};
const R = {
  compliance: ["resource:uk-short-let-compliance-checklist", "UK compliance checklist"] as Ref,
  safety: ["resource:uk-safety-checklist", "UK safety checklist"] as Ref,
  inventory: ["resource:inventory-checklist", "Inventory checklist"] as Ref,
  budget: ["resource:setup-and-furnishing-budget", "Set-up and furnishing budget"] as Ref,
  photoPrep: ["resource:photo-shoot-prep-checklist", "Photo shoot prep checklist"] as Ref,
  audit: ["resource:listing-audit-checklist", "Listing audit checklist"] as Ref,
  seasonal: ["resource:seasonal-pricing-planner", "Seasonal pricing and events planner"] as Ref,
  messages: ["resource:guest-message-templates", "Guest message templates"] as Ref,
  messagesReview: ["resource:guest-message-templates", "Guest message templates (message 7 and message 10)"] as Ref,
  houseRules: ["resource:house-rules-template", "House rules template"] as Ref,
  welcome: ["resource:welcome-book-template", "Welcome book template"] as Ref,
  checkIn: ["resource:check-in-check-out-guide", "Check-in and check-out guide"] as Ref,
  cleaning: ["resource:cleaning-checklist", "Cleaning checklist"] as Ref,
  maintenance: ["resource:maintenance-checklist", "Maintenance checklist"] as Ref,
  cleaner: ["resource:cleaner-onboarding-pack", "Cleaner onboarding pack"] as Ref,
  finance: ["resource:short-let-finance-sheet", "Monthly finance sheet"] as Ref,
  taxYear: ["resource:tax-year-records-checklist", "Tax year records checklist"] as Ref,
  sops: ["resource:sop-starter-pack", "SOP starter pack"] as Ref,
};

const text = (t: string) => gi("text", { text: t });
const steps = (...s: string[]) => gi("steps", { items: s });

/** The listing chapter's advice (shared text: the Listing audit checklist uses it too). */
export const listingAdvice = {
  twoReaders: "Your listing has two readers: guests scrolling on their phones, and the search tools and AI assistants that recommend places to stay. Both want the same things: clear, specific facts. Say who the place is perfect for, what's near it and how far, and what makes it different. Show it in great photos, in the right order.",
  title: ["Lead with what makes it special, not the town name alone.", "Name a nearby station or landmark, with the walking time.", "Add one standout feature (parking, hot tub, sea view, garden).", "Keep it short enough to read in full on a phone."],
  description: ["Open with who it's perfect for and the best thing about it.", "Then the space, room by room, with bed sizes.", "Then the location, with real distances and times.", "Then the practical facts: parking, check-in method, stairs, Wi-Fi speed.", "Keep paragraphs short. Use the same facts in every section of your listing."],
  photos: ["Lead with your strongest photo, then follow the guest's path through the property.", "Shoot in daylight, with lights on and the property tidy.", "Show every bedroom and bathroom, the kitchen, the outside space and the view.", "Add captions saying what each photo shows."],
  amenities: ["Tick every amenity you really have, and nothing you don't.", "Guests filter by amenities, so a missing tick can hide you from searches."],
  search: {
    text: "Airbnb says its search results consider many factors, and that the quality, popularity, price and, for homes, location of a listing heavily influence where it appears. We can't tell you exactly how any ranking works, and anyone who says they can is guessing. Clear facts, good photos and good reviews help with all of them.",
    label: "How Airbnb search results work (Airbnb Help Centre)",
    href: "https://www.airbnb.co.uk/help/article/39",
  },
};


/** The pricing chapter's levers table (shared: the Seasonal pricing and events planner prints it too). */
export const pricingLevers = {
  columns: ["Pricing lever", "Use it when", "Watch out for"],
  rows: [
          ["Seasonal prices", "Demand changes through the year", "Update them every season"],
          ["Weekend and holiday prices", "Weekends or bank holidays book first", "Don't price midweek nights too close to weekends if they sit empty"],
          ["Event prices", "Concerts, sport, festivals and conferences nearby", "Add them early, before nearby listings fill up"],
          ["Long-stay discounts", "You want fewer turnovers and quieter weeks", "Check the discount still covers your costs"],
          ["Minimum stay", "Short gaps between bookings cost you a clean", "A long minimum can leave gaps unbooked"],
          ["Last-minute price drops", "Nights are about to go empty", "Not below your cost per night"],
        ],
};
/** The pricing chapter's steps and the reviews chapter's do's and don'ts (shared text: the New listing launch checklist uses them too). */
export const pricingSteps = ["Look at similar listings nearby for the dates you want to price.", "Set a base price, then higher prices for weekends, holidays and events.", "Set your cleaning fee from your real cleaning costs.", "Add weekly and monthly discounts if longer stays suit you.", "Set a minimum stay that fits your cleaning costs and your calendar.", "Check your occupancy, average daily rate and RevPAR every month, and adjust."];
/** The money chapter's steps (the Tax year records checklist uses them too). */
export const moneySteps = ["Record income and costs every month.", "Keep receipts and invoices, and your certificates.", "Check whether your property pays business rates or council tax.", "Check whether Making Tax Digital applies to you, and when.", "Speak to an accountant before the tax year ends."];
export const reviewAdvice = {
  do: ["Make the listing match reality, so there are no surprises", "Check in on the first morning, to catch small problems early", "Fix problems fast, and tell the guest what you're doing", "Ask every guest for a review in the same words", "Reply to every review, calmly and briefly"],
  dont: ["Offer discounts or gifts for reviews", "Ask only happy guests (review gating)", "Argue in public replies", "Ask guests to change a review"],
};

const list = (title: string, ...items: string[]) => gi("list", { title, items });

export const chapters: GuideSection[] = [
  {
    id: "right-for-you",
    title: "Is short-letting right for your property?",
    lead: "Check the rules, the numbers and the time it takes, before you commit.",
    items: [
      text("Short-letting can earn more than a long let, but it costs more to run and takes more of your time. Before you buy, furnish or list, check three things: whether you're allowed to short-let the property, whether the numbers work after every cost, and how many hours a week it will take."),
      steps("Check the rules for your property: your nation, your council, your mortgage and your lease.", "Work out your profit after platform fees, cleaning, bills, furnishing, business rates or council tax, and tax.", "Compare it with a long let of the same property.", "Work out the hours it will take each week, and who will do them."),
      tools(T.compliance, T.profit, T.vsLong, T.hosting),
      rules("planning-permission", "london-90-nights", "mortgage-consent", "lease-covenants", "landlord-consent"),
      service("finance"),
    ],
  },
  {
    id: "legal-and-safe",
    title: "Get legal and safe",
    lead: "Put your safety checks, licence or registration, and insurance in place.",
    items: [
      text("Every UK short let needs a fire risk assessment, and a gas safety check every 12 months if there's gas. On top of that, each nation has its own scheme. Here's where each one stands today, from our UK Rules Hub. Get insurance that covers paying guests."),
      cards("scotland-licence", "wales-register", "ni-certificate", "england-register"),
      steps("Work through the UK compliance checklist for your nation.", "Book your safety checks and get your fire risk assessment done.", "Apply for your licence, registration or certificate, if your nation needs one.", "Set reminders for every renewal date."),
      tools(R.compliance, R.safety, T.certificates, T.register),
      rules("fire-risk-assessment", "gas-safety", "furniture-fire-safety", "legionella", "guest-register", "insurance"),
      service("laundry"),
    ],
  },
  {
    id: "set-up",
    title: "Set up the property",
    lead: "Furnish and equip it for guests, and get it ready for photos.",
    items: [
      text("Guests book for comfort and choose on photos. Furnish for durability and easy cleaning, buy enough linen for quick turnovers, and keep spares. Make a full inventory before your first guest, so you can spot anything missing or damaged later."),
      gi("dodont", {
        items: ["Good mattresses and bedding", "Blackout curtains or blinds in bedrooms", "Fast, reliable Wi-Fi and a work space", "Enough linen for the beds in use, one set in the wash and spares"],
        extra: ["Fragile or hard-to-clean furniture", "Furniture without fire safety labels", "Personal clutter in photos or cupboards"],
      }),
      tools(R.inventory, R.budget, T.linen, R.photoPrep),
      rules("furniture-fire-safety"),
      service("clean"),
    ],
  },
  {
    id: "listing",
    title: "Write a listing that gets booked",
    lead: "Write a title, description and photo set that make the right guests choose you.",
    items: [
      text(listingAdvice.twoReaders),
      list("Your title", ...listingAdvice.title),
      list("Your description", ...listingAdvice.description),
      list("Your photos", ...listingAdvice.photos),
      list("Your amenities", ...listingAdvice.amenities),
      gi("callout", listingAdvice.search),
      gi("plan", { items: ["My title", "Who it's perfect for", "Three places nearby, with walking times", "My standout feature", "Photos to retake"] }),
      tools(T.aiScore, T.title, T.description, T.shotList, R.audit),
      service("listing"),
    ],
  },
  {
    id: "pricing",
    title: "Price it to get booked",
    lead: "Set prices that change with the season, the day of the week and local events.",
    items: [
      text("One price all year leaves money on the table in busy weeks and leaves nights empty in quiet ones. Start from what similar properties nearby charge, then adjust for the season, weekends and local events. Show the full price, including cleaning and other compulsory fees, from the start."),
      steps(...pricingSteps),
      gi("compare", pricingLevers),
      gi("plan", { items: ["My base price", "Weekend price", "Local events to price for", "Cleaning fee", "Minimum stay", "Weekly or monthly discount"] }),
      tools(T.events, T.cleaningFee, T.longStay, T.performance, R.seasonal),
      rules("all-in-pricing", "visitor-levy"),
      service("pricing"),
    ],
  },
  {
    id: "guest-experience",
    title: "Give guests a great stay",
    lead: "Set up your messages, house rules, welcome book and check-in.",
    items: [
      text("Most guest questions can be answered before they're asked. A clear set of timed messages, friendly house rules, a short welcome book and simple self check-in mean guests always know what happens next."),
      steps("Set up your scheduled messages, from booking confirmation to the thank you.", "Write friendly, reasonable house rules.", "Write a short welcome book with a safety and emergencies page.", "Plan check-in and check-out, including a backup if the lock fails.", "Set your contact hours, and tell guests how to reach you."),
      tools(R.messages, R.houseRules, R.welcome, R.checkIn, T.messageGen, T.welcomeGen, T.rulesGen),
      rules("assistance-dogs", "cameras", "cancellation-policy"),
      service("guest"),
    ],
  },
  {
    id: "clean-and-maintain",
    title: "Clean and maintain it like a hotel",
    lead: "Set the standard for every turnover, and keep on top of repairs.",
    items: [
      text("Cleanliness is the thing guests notice first. Give your cleaner a clear checklist, before and after photos, and a simple way to report damage and low stock. Plan maintenance by the calendar, so small problems are fixed before a guest finds them."),
      steps("Agree a turnover checklist and photo rules with your cleaner.", "Set up a damage and low-stock report after every clean.", "Schedule monthly, quarterly and yearly maintenance.", "Keep contacts for trusted trades, and a spare key with a local contact."),
      tools(R.cleaning, R.maintenance, R.cleaner, T.cleaningGen),
      service("clean"),
    ],
  },
  {
    id: "reviews",
    title: "Earn great reviews, honestly",
    lead: "Make every stay review-worthy, ask every guest the same way, and reply well.",
    items: [
      text("Reviews come from the basics done every time: an accurate listing, a spotless clean, clear messages and quick fixes. Ask every guest for a review in the same friendly way, never only the happy ones, and never offer anything in return."),
      gi("dodont", {
        items: reviewAdvice.do,
        extra: reviewAdvice.dont,
      }),
      gi("problems", {
        columns: ["Problem", "What to do now", "How to prevent it"],
        rows: [
          ["A guest complains during the stay", "Thank them, apologise, fix it or offer a fair solution", "First-morning check-in message; maintenance schedule"],
          ["A guest leaves a negative review", "Reply calmly: thank them, say what you've done, keep it short", "Fix the cause, and check the listing is accurate"],
          ["A guest says the place wasn't clean", "Ask for photos; send your cleaner back if they're still there", "Cleaning checklist with after photos"],
          ["A guest says the listing was misleading", "Check the listing against the property, and update it", "Listing audit every few months"],
        ],
      }),
      gi("plan", { items: ["My review request wording (the same for every guest)", "When I send it", "My first-morning check-in message", "Who replies to reviews, and when"] }),
      tools(R.messagesReview, T.messageGen),
      service("reviews"),
    ],
  },
  {
    id: "money-and-tax",
    title: "Money, tax and records",
    lead: "Track income and costs, keep records, and understand the tax rules.",
    items: [
      text("Keep a simple monthly record of income and costs, and keep receipts. Here's the current tax and business rates position, from our UK Rules Hub. Speak to an accountant about your own situation."),
      cards("fhl-abolished", "property-income-tax", "making-tax-digital", "vat", "business-rates-england", "business-rates-scotland", "business-rates-wales"),
      steps(...moneySteps),
      tools(R.finance, R.taxYear, T.rates, T.profit),
      service("finance"),
    ],
  },
  {
    id: "grow",
    title: "Grow: direct bookings, systems and more listings",
    lead: "Cut platform fees, systemise the work and decide whether to add listings.",
    items: [
      text("Once one listing runs smoothly, you can grow. A direct booking website lets returning guests book without platform fees. On booking platforms, though, keep bookings on the platform: Airbnb says hosts may not ask or encourage guests to pay outside Airbnb, or offer discounts to book off Airbnb, so check each platform's rules. Write down how you do each job, so someone else can do it the same way. Add a second listing only when the first one runs without you."),
      steps("Work out what platform fees cost you each year.", "Build a direct booking website, and get found for your area.", "Write standard operating procedures for every repeat task.", "Check your occupancy and profit before adding another property."),
      tools(T.direct, R.sops, T.performance),
      service("website", "sops"),
      gi("callout", { title: "Your next 3 steps", items: ["Run the UK compliance checker for your property.", "Work out your profit with the Short-let profit calculator.", "Score your listing with the AI-readiness listing scorer."] }),
    ],
  },
];

export const guide: GuideBlock = { takeaways, sections: chapters, journey: true, progress: true, unit: "chapter" };

/** Every Rules Hub card the guidebook shows (rules lines and status cards), in order, without repeats. */
export const cardsUsed = [...new Set(chapters.flatMap((c) => c.items.filter((i) => i.k === "rules" || i.k === "rulecards").flatMap((i) => i.refs)))];

export const nextSteps = (chapters[9].items.find((i) => i.k === "callout" && i.items.length) as GuideItem).items;

export const launchPlan: [string, string, string][] = [
  ["Checked the rules for my property", "1", "UK compliance checker"],
  ["Worked out my profit, and compared it with a long let", "1", "Short-let profit calculator; Short-let vs long-let calculator"],
  ["Fire risk assessment done", "2", "UK compliance checklist"],
  ["Gas safety check done, if gas", "2", "UK safety checklist"],
  ["Licence, registration or certificate in place, if needed", "2", "UK compliance checker"],
  ["Insurance for paying guests", "2", "UK compliance checklist"],
  ["Renewal reminders set", "2", "Certificate reminders"],
  ["Inventory done", "3", "Inventory checklist"],
  ["Photos taken", "3 and 4", "Photo shot list planner"],
  ["Title and description written and checked", "4", "Title checker; Description builder"],
  ["Prices set for the season and events", "5", "UK event calendar"],
  ["Cleaning fee set from real costs", "5", "Cleaning fee calculator"],
  ["Guest messages scheduled", "6", "Guest message templates"],
  ["House rules and welcome book ready", "6", "House rules template; Welcome book template"],
  ["Cleaner briefed with checklist and photo rules", "7", "Cleaning checklist"],
  ["Review request set up, same for every guest", "8", "Guest message templates (message 10)"],
  ["Monthly finance record started", "9", "Monthly finance sheet"],
];

export const disclaimer = `General guidance for UK short-let hosts, not legal, tax or financial advice. Results depend on your property, area and costs; we can't promise bookings or income. Rules change: see our UK Rules Hub for the latest. Rules last checked: ${rulesChecked}.`;
