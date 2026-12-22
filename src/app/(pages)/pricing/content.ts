import { brand } from "@/config/brand";
import { onboardingFee, prices, showPrice, type PriceKey } from "@/config/pricing";
import type { FaqEntry } from "@/lib/seo";

/** All copy for /pricing. Numbers live in src/config/pricing.ts. */

const run = showPrice(prices.run);
const onboard = showPrice(onboardingFee);

export const hero = {
  titleStart: "Simple monthly pricing.",
  titleAccent: "No commission on your bookings.",
  lead: `${brand.name} charges a clear monthly fee per property, not a percentage of your income. The more properties you have with us, the lower the price per property. Start with a free listing audit.`,
  trust: ["No commission on bookings", "Lower per property as you grow", brand.hours.short, "Free listing audit first"],
};

export const packageCards: {
  t: string;
  who: string;
  priceKey: PriceKey;
  unit: string;
  extra?: string;
  cta: string;
  href: string;
  popular: boolean;
  inc: string[];
}[] = [
  {
    t: "Run",
    who: "The daily work, done properly. All seven services in one package.",
    priceKey: "run",
    unit: "per property / month",
    extra: `Plus a one-off onboarding fee of ${onboard} per property`,
    cta: "Start with a free audit",
    href: brand.links.freeAudit,
    popular: true,
    inc: ["Guest communication, enquiry to review", "Listing optimisation, AI search ready", "Weekly pricing checks", "Cleaning coordination with photos", "Laundry and maintenance organised", "Review management", "Monthly finance check"],
  },
  {
    t: "Grow",
    who: "Three separate services. Choose one, two or all three.",
    priceKey: "grow",
    unit: "per service, each priced separately",
    cta: "Talk about growth",
    href: brand.links.bookCall,
    popular: false,
    inc: ["Direct booking website", "SEO for short lets", "Social media management"],
  },
  {
    t: "Build",
    who: "Systems that let your business run without you in every detail.",
    priceKey: "build",
    unit: "for SOPs, depending on scope",
    cta: "Talk about systems",
    href: brand.links.bookCall,
    popular: false,
    inc: ["SOP library we train our team with", "SOPs tailored to your properties", "Training support for your VA"],
  },
];

export const vatNote =
  "All prices exclude VAT if applicable [confirm]. Your cleaners, trades, platform fees and software subscriptions are paid by you directly.";

/** What the one-off onboarding fee covers. */
export const onboarding = {
  lead: `One month of Run, paid once per property: ${onboard}. It covers the work of setting your property up properly, so the monthly fee only pays for running it.`,
  cards: [
    {
      h: "Moving a listed property to us",
      t: "Your property is already live. We set everything up to run it our way, without missing a booking.",
      pts: ["Co-host access set up, no passwords shared", "Your rules, tone and contacts written into SOPs", "Listing audited and optimised", "Pricing set up with weekly checks", "Cleaners, linen and trades contacts organised"],
    },
    {
      h: "Adding a new property",
      t: "Taking on another home? We get it online and earning, on every platform you choose.",
      pts: ["Listed on Airbnb, Booking.com, Vrbo and your direct site if you have one", "Title, description and photo order written for search", "Pricing, minimum stays and calendars set up", "House rules, check-in guide and guest messages", "Cleaner schedule and first turnover arranged"],
    },
  ],
  note: `Same fee either way: ${onboard} per property, once. No onboarding fee for Grow or Build.`,
};

export type AddOn = { key: PriceKey; t: string; s: string; type: "monthly" | "oneoff" };
export const addOns: AddOn[] = [
  { key: "websiteOneOff", t: "Direct booking website", s: "Built, connected and yours to keep", type: "oneoff" },
  { key: "seoMonthly", t: "SEO for short lets", s: "Monthly, found on Google", type: "monthly" },
  { key: "socialMonthly", t: "Social media", s: "Monthly, posts from your real work", type: "monthly" },
  { key: "sopOneOff", t: "Systemise your business (SOPs)", s: "One-off library, tailored to you", type: "oneoff" },
];

/** Grow and Build services, each chosen and priced on its own. Run services come as one package. */
export const singles: { t: string; s: string; p: "Grow" | "Build"; b: string; serviceId: string }[] = [
  { t: "Direct booking website", s: "Built and connected", p: "Grow", b: "One-off, optional care plan", serviceId: "website" },
  { t: "SEO for short lets", s: "Found on Google", p: "Grow", b: "Monthly", serviceId: "seo" },
  { t: "Social media", s: "A brand guests remember", p: "Grow", b: "Monthly", serviceId: "social" },
  { t: "Systemise your business", s: "SOP library or custom SOPs", p: "Build", b: "One-off, depending on scope", serviceId: "sops" },
];

/** Fee vs commission: the remote daily work a commission model usually charges a percentage for. */
export const sameWork = ["Guest messages, enquiry to review", "Listing and pricing", "Cleaner and maintenance coordination", "Review replies", "A monthly report"];

export const included = [
  "A trained team, not one VA",
  brand.hours.label,
  "Your approval for big changes",
  "Co-host access, no passwords shared",
  "Written SOPs for your properties",
  "A clear monthly report",
];

export const excluded = [
  "Cleaner and trade invoices",
  "Platform and payment fees",
  "Linen, supplies and guest amenities",
  "Software such as your channel manager or pricing tool",
  "Licence, registration and certificate fees",
  "Advertising spend, if you choose to run ads",
];

export const faq: FaqEntry[] = [
  { q: "Why a monthly fee and not a commission?", a: "Our work doesn’t change when your income goes up, so our price doesn’t either. You keep more of what you earn, and you can see exactly what you pay each month." },
  { q: "Is there a set-up fee?", a: `Yes, a one-off onboarding fee for Run of ${onboard} per property, the same as one month. It covers setting your property up with us. When you add a new property later, the same fee covers listing it on every platform you choose, optimising it and setting up its pricing.` },
  { q: "Do you charge more for more properties?", a: `Run is priced per property, from ${run} a month, and the more properties you have with us, the lower the price per property. We’ll confirm your price on a free call.` },
  { q: "Can I choose single Run services?", a: "Run is one package: all seven daily services together, at one price per property. Grow and Build services can be chosen one at a time." },
  { q: "Is there a minimum contract?", a: "[Your terms, for example: monthly rolling with 30 days’ notice.]" },
  { q: "Do prices include VAT?", a: "[Confirm whether prices include or exclude VAT.]" },
  { q: "What isn’t included?", a: "Cleaner and trade invoices, platform fees, linen, supplies and software subscriptions like your channel manager or pricing tool. You pay these directly." },
  { q: "Can I change packages later?", a: "Yes. You can add services, move between packages or reduce what you need as your business changes [confirm notice period]." },
  { q: "How do I pay?", a: "[Your payment method, for example monthly by card or direct debit, invoiced in advance.]" },
];
