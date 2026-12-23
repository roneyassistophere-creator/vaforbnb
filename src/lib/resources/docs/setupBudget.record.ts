/**
 * Set-up and furnishing budget page copy, applied to the admin record by
 * `npm run resources:apply -- setup-and-furnishing-budget` (the record stays a draft).
 */
import { findCard } from "../rulesLink";
import type { ResourceContent } from "../types";
import * as sb from "./setupBudget";

const cards = ["furniture-fire-safety", "fire-risk-assessment", "smoke-co-alarms", "gas-safety", "electrical-safety", "insurance"];

export const record = {
  slug: sb.slug,
  title: sb.title,
  job: "numbers" as const,
  format: "sheet" as const,
  menuColumn: "sheets" as const,
  menuOrder: 2,
  featured: false,
  files: [
    { file: sb.workbookFile, label: "Excel workbook", version: sb.version },
    { file: sb.quickStartFile, label: "PDF quick start", version: sb.version },
  ],
  previews: [
    { file: "tab-budget.png", alt: "Set-up and furnishing budget Budget tab preview" },
    { file: "tab-summary.png", alt: "Set-up and furnishing budget Summary tab preview" },
    { file: "preview-page-1.png", alt: "Set-up and furnishing budget quick start preview" },
    { file: "tab-settings.png", alt: "Set-up and furnishing budget Settings tab, with rooms, beds, guests and contingency" },
    { file: "tab-start-here.png", alt: "Set-up and furnishing budget Start here tab, with how to use it" },
  ],
  changelogNote: "Colours now match the VA for BnB brand: navy, pink and greys.",
  content: {
    h1: "Airbnb set-up budget: what to buy and what it costs, room by room",
    shortAnswer:
      "This free set-up and furnishing budget helps UK hosts plan a new short let. Enter your bedrooms, beds, bathrooms and guests, and it works out how many beds, linen sets, towels and pillows to buy. Add your own prices to see your total, a contingency and what's left of your budget, then track what you've bought. Legal and safety items link to our UK Rules Hub.",
    forLine: "Plan what to buy for a new short let, room by room, and keep to your budget",
    keywords: [
      "Airbnb setup budget",
      "Airbnb furnishing checklist",
      "holiday let furnishing budget",
      "what to buy for an Airbnb",
      "Airbnb startup costs spreadsheet",
      "furnishing a holiday let UK",
      "short let setup costs",
      "Airbnb shopping list",
    ],
    inside: [],
    notes: [],
    howTo: [],
    whoFor: ["New hosts", "Holiday let owners", "SA operators", "Rent-to-rent operators", "Co-hosts"],
    relatedTool: "linen-and-supplies-calculator",
    alsoTools: ["short-let-profit-calculator", "uk-short-let-compliance-checker", "airbnb-photo-shot-list"],
    // Shown only once each is published.
    relatedResources: ["inventory-checklist", "short-let-finance-sheet", "uk-safety-checklist", "uk-host-guidebook"],
    relatedService: "listing",
    serviceLine: "We get your new listing ready to book",
    sources: cards.map((a) => ({ title: `${findCard(a)!.src} (UK Rules Hub: ${findCard(a)!.q})`, url: "" })),
    rulesAnchors: cards.map((a) => ({ label: findCard(a)!.q, anchor: a })),
    nationNotes: [],
    faq: [
      {
        q: "How much does it cost to furnish an Airbnb?",
        a: "It depends on the size of the property, what it already has, the standard you're aiming for and where you buy. Rather than guess, list everything you need and price it yourself. This free budget does the maths: enter your rooms, beds and guests, add your prices, and it shows your total, a contingency and what's left of your budget.",
      },
      {
        q: "What do I need to buy for an Airbnb?",
        a: "Start with the must-haves: safety items like alarms and a fire blanket, beds and mattresses with fire safety labels, bed linen and towels, a working kitchen, seating, cleaning kit, Wi-Fi and a key safe or smart lock. Then the nice-to-haves. This budget lists over 50 items by room, each marked must-have or nice-to-have, so you can delete what you don't need.",
      },
      {
        q: "How many sets of bed linen and towels do I need?",
        a: "A common starting point is three sets per bed: one on the bed, one in the wash and one spare. The same works for towels, per guest. This budget uses three by default and works out the totals from your beds and guests. If your turnovers are close together or your laundry is slow, our free Linen and supplies calculator works out the right number.",
      },
      {
        q: "Do sofas and mattresses in a holiday let need fire labels?",
        a: "Yes. Upholstered furniture and mattresses you supply in a letting business must meet the Furniture and Furnishings (Fire) (Safety) Regulations 1988, usually shown by a permanent label. Check for the label before you buy, especially second-hand, and keep receipts or photos of labels as proof. See our UK Rules Hub for the details.",
      },
      {
        q: "Does it work in Google Sheets?",
        a: "Yes. We've tested it in Microsoft Excel and Google Sheets: the quantities, planned costs, Summary totals, contingency, what's left and the drop-downs all work, and every figure matches between the two. In Google Sheets, use File, then Import, to open the .xlsx file, or upload it to Google Drive.",
      },
    ],
    disclaimer: sb.disclaimer,
    changelog: [],
    /** "| VA for BnB" is added by the site: "Airbnb Setup Budget Spreadsheet (UK, Free) | VA for BnB". */
    seoTitle: "Airbnb Setup Budget Spreadsheet (UK, Free)",
    seoDescription: "Free Airbnb set-up budget for UK hosts: what to buy room by room, quantities from your beds and guests, your total and what's left. Excel or Google Sheets.",
    countOverride: null,
    verify: [],
    rulesSnapshot: [],
    linkedSnapshot: [],
    showRulesDate: false,
    templates: null,
    guide: null,
    sheet: sb.sheet,
    pack: null,
  } satisfies ResourceContent,
};
