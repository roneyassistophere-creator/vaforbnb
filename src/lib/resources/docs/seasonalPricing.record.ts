/**
 * Seasonal pricing and events planner page copy, applied to the admin record by
 * `npm run resources:apply -- seasonal-pricing-planner` (the record stays a draft).
 * The tab screenshots are rendered by Excel (scripts/resources/sheet-shots/run.sh)
 * and added to `previews` once they exist.
 */
import type { ResourceContent } from "../types";
import * as sp from "./seasonalPricing";

export const record = {
  slug: sp.slug,
  title: sp.title,
  job: "bookings" as const,
  format: "sheet" as const,
  menuColumn: null,
  menuOrder: 0,
  featured: false,
  files: [
    { file: sp.workbookFile, label: "Excel workbook", version: sp.version },
    { file: sp.quickStartFile, label: "PDF quick start", version: sp.version },
  ],
  previews: [{ file: "preview-page-1.png", alt: "Seasonal pricing and events planner quick start preview" }],
  changelogNote: "first version",
  content: {
    h1: "Airbnb seasonal pricing planner: a price for every night of the year",
    shortAnswer:
      "This free seasonal pricing and events planner helps UK short-let hosts plan a price and minimum stay for every night of the year. Type your base price and your own changes for seasons, weekends, bank holidays and local events, and it works out each night, with UK bank holidays for your nation already in. We don't suggest prices: every figure is yours.",
    forLine: "Plan a price and minimum stay for every night, by season, weekend, bank holiday and local event",
    keywords: [
      "Airbnb seasonal pricing",
      "Airbnb pricing calendar",
      "holiday let pricing spreadsheet",
      "Airbnb pricing strategy UK",
      "how to price my Airbnb for events",
      "Airbnb weekend pricing",
      "bank holiday pricing Airbnb",
      "Airbnb minimum stay",
    ],
    inside: [],
    notes: [],
    howTo: [],
    whoFor: ["New hosts", "Side-hustle hosts", "Holiday let owners", "SA operators", "Co-hosts", "Property managers"],
    relatedTool: "uk-event-calendar",
    alsoTools: ["short-let-profit-calculator", "long-stay-discount-calculator", "occupancy-adr-revpar-calculator"],
    // Shown only once each is published.
    relatedResources: ["short-let-finance-sheet", "uk-host-guidebook", "new-listing-launch-checklist", "listing-audit-checklist"],
    relatedService: "pricing",
    serviceLine: "We set and review your prices for seasons, weekends and local events",
    sources: [{ title: "UK bank holidays (GOV.UK)", url: sp.holidaySource }],
    rulesAnchors: [],
    nationNotes: [],
    faq: [
      {
        q: "How should I price my Airbnb through the year?",
        a: "Start from what similar listings nearby charge for the same dates, and set a base price. Then change it for the season, for Friday and Saturday nights, for bank holiday weekends and for local events. Set a lowest price that covers your costs. This planner works out every night from your own figures.",
      },
      {
        q: "Does the planner suggest prices?",
        a: "No. Every price and every change is yours to type: we don't suggest any, because the right price depends on your property, your area and your costs. The planner does the maths: it applies your changes to your base price for each night, and never goes below the lowest price you set.",
      },
      {
        q: "Are UK bank holidays included?",
        a: `Yes. Bank holidays for ${sp.holidayYears.join(" and ")} are in, from GOV.UK, for England and Wales, Scotland and Northern Ireland. Pick your nation and the planner flags the night before each bank holiday, such as the Sunday of a bank holiday weekend. For a later year, add its bank holidays from GOV.UK on the Bank holidays tab.`,
      },
      {
        q: "How do I price for local events?",
        a: "Add each event on the Events tab: the first and last night guests would stay, your price change and a minimum stay. Note where you checked the dates, and check them again closer to the time. Add events early, before nearby listings fill up. Our free UK event calendar lists events with their official sources.",
      },
      {
        q: "Does it work in Google Sheets?",
        a: "We've built and tested it for Microsoft Excel, where every formula, drop-down and summary works. We haven't finished testing it in Google Sheets yet, so we don't list it. It's a standard .xlsx file, so you can open it in any spreadsheet app; check the prices on the Calendar tab update before you rely on it.",
      },
    ],
    disclaimer: sp.disclaimer,
    changelog: [],
    /** "| VA for BnB" is added by the site: "Airbnb Seasonal Pricing Planner (UK, Free) | VA for BnB". */
    seoTitle: "Airbnb Seasonal Pricing Planner (UK, Free)",
    seoDescription: "Free Airbnb pricing planner for UK hosts: a price and minimum stay for every night, by season, weekend, bank holiday and event. Excel, no sign-up.",
    countOverride: null,
    verify: [],
    rulesSnapshot: [],
    linkedSnapshot: [],
    showRulesDate: false,
    templates: null,
    guide: null,
    sheet: sp.sheet,
    pack: null,
  } satisfies ResourceContent,
};
