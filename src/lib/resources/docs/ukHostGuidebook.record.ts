/**
 * Resource 10 page copy, applied to the admin record by
 * `npm run resources:apply -- uk-host-guidebook` (the record stays a draft).
 * The chapters come from the same data as the PDF guidebook and the launch plan.
 */
import { findCard } from "../rulesLink";
import type { ResourceContent } from "../types";
import * as hg from "./ukHostGuidebook";

export const record = {
  slug: "uk-host-guidebook",
  title: "UK host guidebook",
  job: "bookings" as const,
  format: "guide" as const,
  menuColumn: "templates" as const,
  menuOrder: 5,
  /** The hub's "Start here" card. */
  featured: true,
  /** The PDF prints Rules Hub cards: build against the current Rules Hub date and fingerprint the linked cards. */
  trackRules: true,
  files: [
    { file: "vaforbnb-uk-host-guidebook-v1-5.pdf", label: "PDF guidebook", version: "1.5" },
    { file: "vaforbnb-uk-host-launch-plan-v1-5.docx", label: "My launch plan (editable)", version: "1.5" },
  ],
  previews: [
    { file: "preview-page-1.png", alt: "UK host guidebook cover preview" },
    { file: "preview-page-2.png", alt: "UK host guidebook contents preview" },
    { file: "preview-page-7.png", alt: "UK host guidebook chapter 4 preview" },
  ],
  changelogNote: "Now links to the Listing audit checklist, the Cleaner onboarding pack and the SOP starter pack, now they’re published.",
  content: {
    h1: "The UK Airbnb host guide: from first listing to a busy calendar",
    shortAnswer:
      "This free UK Airbnb host guide takes you from first idea to a busy, well-reviewed listing in 10 short chapters: checking the rules and numbers, setting up the property, writing a listing that gets booked, pricing, guest experience, cleaning, reviews, money and tax, and growing. Each chapter links to the free tool or checklist for that step.",
    forLine: "Start here: the whole UK hosting journey in 10 short chapters, with the right tool for each step",
    keywords: [
      "Airbnb host guide UK",
      "how to start an Airbnb in the UK",
      "how to become an Airbnb host UK",
      "Airbnb tips for hosts UK",
      "how to get more Airbnb bookings",
      "holiday let guide UK",
      "short let guide for beginners",
      "serviced accommodation guide UK",
      "Airbnb beginner guide UK",
      "how to run a holiday let",
    ],
    inside: [],
    notes: [],
    howTo: [],
    whoFor: ["New hosts", "Side-hustle hosts", "Holiday let owners", "SA operators", "Co-hosts", "Property managers"],
    relatedTool: "uk-short-let-compliance-checker",
    alsoTools: ["short-let-profit-calculator", "airbnb-ai-readiness-score"],
    // Shown only once each is published.
    relatedResources: ["uk-short-let-compliance-checklist", "guest-message-templates", "check-in-check-out-guide", "new-listing-launch-checklist"],
    relatedService: "listing",
    serviceLine: "We optimise your listing for search and AI recommendations",
    sources: [
      ...hg.cardsUsed.map((a) => ({ title: `${findCard(a)!.src} (UK Rules Hub: ${findCard(a)!.q})`, url: "" })),
      { title: "Airbnb Help Centre: how search results work", url: "https://www.airbnb.co.uk/help/article/39" },
      { title: "Airbnb Help Centre: pricing and payment transparency (keeping payments on Airbnb)", url: "https://www.airbnb.co.uk/help/article/2799" },
    ],
    rulesAnchors: hg.cardsUsed.map((a) => ({ label: findCard(a)!.q, anchor: a })),
    nationNotes: [],
    faq: [
      {
        q: "How do I start an Airbnb in the UK?",
        a: "Check the rules for your property first: your nation, your council, your mortgage and your lease. Work out the numbers after every cost. Then get your safety checks and any licence or registration in place, furnish the property, write your listing, set your prices and plan your guest messages. This guide takes you through each step.",
      },
      {
        q: "What do I need before I list my property on Airbnb in the UK?",
        a: "A fire risk assessment, a gas safety record if you have gas, fire-safe furniture, a legionella risk assessment and insurance that covers paying guests. You may also need a licence (Scotland), registration (Wales), a Tourism NI certificate, planning permission, or consent from your lender or freeholder. Our UK compliance checker tells you what applies to your property.",
      },
      {
        q: "How can I get more Airbnb bookings?",
        a: "Make your listing clear and specific: a title that names what’s special and what’s nearby, a description with real distances, great photos in the right order and every amenity ticked. Price for the season and local events, not one rate all year. Then earn good reviews by doing the basics well every time.",
      },
      {
        q: "How should I price my Airbnb?",
        a: "Start from what similar properties nearby charge for the same dates. Set a base price, then higher prices for weekends, holidays and local events. Set your cleaning fee from your real costs, and show the full price from the start. Check your occupancy and nightly rate every month, and adjust.",
      },
      {
        q: "How do I get good reviews on Airbnb?",
        a: "Make sure your listing matches the property, keep it spotless, send clear messages and fix problems quickly. Check in on the first morning to catch small issues. Ask every guest for a review in the same friendly way, and never offer anything in return. Reply to every review calmly and briefly.",
      },
      {
        q: "Is Airbnb hosting worth it in the UK?",
        a: "It depends on your property, your area, your costs and your time. Short lets can earn more than a long let, but cost more to run, take more work and are taxed like other rental income. Use our profit calculator and short-let vs long-let calculator to compare the numbers for your property.",
      },
    ],
    disclaimer: hg.disclaimer,
    changelog: [],
    /** "| VA for BnB" is added by the site: "UK Airbnb Host Guide (Free PDF Guidebook) | VA for BnB". */
    seoTitle: "UK Airbnb Host Guide (Free PDF Guidebook)",
    seoDescription: "Free UK Airbnb host guide: rules, set-up, listing, pricing, guests, reviews and tax in 10 chapters, with free tools and checklists. PDF, no sign-up.",
    countOverride: null,
    verify: [],
    rulesSnapshot: [],
    linkedSnapshot: [],
    showRulesDate: true,
    templates: null,
    guide: hg.guide,
    sheet: null,
    pack: null,
  } satisfies ResourceContent,
};
