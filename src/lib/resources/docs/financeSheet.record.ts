/**
 * Resource 11 page copy, applied to the admin record by
 * `npm run resources:apply -- short-let-finance-sheet` (the record stays a draft).
 * The workbook is the supplied file (v1.1 changes only its Start here address); the quick start and
 * the page blocks come from ./financeSheet.
 */
import { findCard } from "../rulesLink";
import type { ResourceContent } from "../types";
import * as fs from "./financeSheet";

const cards = ["vat", "making-tax-digital", "property-income-tax", "fhl-abolished"];

export const record = {
  slug: fs.slug,
  title: "Monthly finance sheet",
  job: "numbers" as const,
  format: "sheet" as const,
  menuColumn: "sheets" as const,
  menuOrder: 1,
  featured: false,
  files: [
    { file: fs.workbookFile, label: "Excel workbook", version: fs.version },
    { file: fs.quickStartFile, label: "PDF quick start", version: fs.quickStartVersion },
  ],
  /** The first three are the brief's previews; the rest complete one screenshot per tab (tab tour and gallery). */
  previews: [
    { file: "tab-this-month.png", alt: "Monthly finance sheet This month tab preview" },
    { file: "tab-bookings.png", alt: "Monthly finance sheet Bookings tab preview" },
    { file: "preview-page-1.png", alt: "Monthly finance sheet quick start preview" },
    { file: "tab-start-here.png", alt: "Monthly finance sheet Start here tab, with the steps and colour key" },
    { file: "tab-12-months.png", alt: "Monthly finance sheet 12 months tab, with the monthly table, VAT check and chart" },
    { file: "tab-settings.png", alt: "Monthly finance sheet Settings tab, with the report month and property names" },
    { file: "tab-costs.png", alt: "Monthly finance sheet Costs tab, with example one-off costs" },
    { file: "tab-regular-costs.png", alt: "Monthly finance sheet Regular costs tab, with example monthly costs" },
    { file: "tab-blocked-nights.png", alt: "Monthly finance sheet Blocked nights tab, with an example owner stay" },
  ],
  changelogNote: "Cleaning and laundry costs on This month now include laundry in Google Sheets too (the formula is now two sums; Excel’s results are unchanged). Tested in Google Sheets.",
  content: {
    h1: "Free Airbnb spreadsheet template: track income, costs and profit every month",
    shortAnswer:
      "This free Airbnb spreadsheet template tracks income and expenses for up to 5 UK short lets. Add each booking and cost, and it works out your monthly profit, occupancy, average nightly rate and RevPAR, splits stays across months, and shows a 12-month trend. It works in Excel and Google Sheets. No sign-up needed.",
    forLine: "Track income, costs, profit, occupancy and nightly rate for up to 5 properties, every month",
    keywords: [
      "Airbnb spreadsheet template",
      "Airbnb income and expense tracker",
      "Airbnb profit and loss spreadsheet",
      "holiday let accounts spreadsheet",
      "Airbnb expense tracker spreadsheet",
      "short let finance spreadsheet UK",
      "Airbnb bookkeeping template UK",
      "holiday let income tracker",
      "serviced accommodation spreadsheet",
      "Airbnb occupancy spreadsheet",
    ],
    inside: [],
    notes: [],
    // The steps are on the sheet block ("How to use it").
    howTo: [],
    whoFor: ["New hosts", "Side-hustle hosts", "Holiday let owners", "SA operators", "Rent-to-rent operators", "Co-hosts"],
    relatedTool: "occupancy-adr-revpar-calculator",
    alsoTools: ["short-let-profit-calculator", "airbnb-cleaning-fee-calculator", "direct-booking-savings-calculator"],
    // Shown only once each is published.
    relatedResources: ["tax-year-records-checklist", "setup-and-furnishing-budget", "uk-host-guidebook"],
    relatedService: "finance",
    serviceLine: "We keep your figures up to date every month",
    sources: cards.map((a) => ({ title: `${findCard(a)!.src} (UK Rules Hub: ${findCard(a)!.q})`, url: "" })),
    rulesAnchors: cards.map((a) => ({ label: findCard(a)!.q, anchor: a })),
    nationNotes: [],
    faq: [
      {
        q: "How do I track Airbnb income and expenses?",
        a: "Record every booking with its dates, what the guest paid, the cleaning fee and the platform fees, and every cost with its date and category. Keep receipts. This free spreadsheet does the maths: profit, occupancy and nightly rate for each property and month. Updating it once a week takes a few minutes.",
      },
      {
        q: "What should an Airbnb spreadsheet include?",
        a: "Bookings (dates, channel, guest payment, cleaning fee, fees), costs (one-off and regular), and results: net income, total costs, profit, occupancy, average nightly rate and RevPAR. It helps to split stays across months, separate each property, and show a 12-month trend. This template includes all of these.",
      },
      {
        q: "How do I work out occupancy, ADR and RevPAR?",
        a: "Occupancy is nights booked divided by nights available. ADR (average daily rate) is your room income, excluding cleaning fees, divided by nights booked. RevPAR is the same income divided by nights available, so it combines price and occupancy. This sheet works out all three each month, and our Booking performance calculator does it for one-off checks.",
      },
      {
        q: "Does this spreadsheet work out my tax?",
        a: "No. It shows your profit and sets aside a savings % you choose, but it isn’t a tax calculation. Tax depends on your whole income and situation. See the current rules on our UK Rules Hub cards for property income tax and Making Tax Digital, and speak to an accountant about your own situation.",
      },
      {
        q: "Can I use it for more than one property?",
        a: "Yes. It handles up to 5 properties, each with its own column, plus a column for costs shared between them, such as software or accountancy. Each property can have its own start date, so a new listing’s occupancy isn’t dragged down by months before it opened.",
      },
      {
        q: "Does it work in Google Sheets?",
        a: "Yes. We’ve tested it in Microsoft Excel and Google Sheets: the profit, occupancy, nightly rate, breakdowns, Check messages, drop-downs and 12-month chart all work, and every figure matches between the two. In Google Sheets, use File, then Import, to open the .xlsx file, or upload it to Google Drive.",
      },
    ],
    disclaimer: fs.disclaimer,
    changelog: [],
    /** "| VA for BnB" is added by the site: "Free Airbnb Spreadsheet Template (UK) | VA for BnB". */
    seoTitle: "Free Airbnb Spreadsheet Template (UK)",
    seoDescription: "Free Airbnb spreadsheet template for UK hosts: track income and expenses, profit, occupancy, ADR and RevPAR for up to 5 properties. Excel or Google Sheets.",
    countOverride: null,
    verify: [],
    rulesSnapshot: [],
    linkedSnapshot: [],
    showRulesDate: false,
    templates: null,
    guide: null,
    sheet: fs.sheet,
    pack: null,
  } satisfies ResourceContent,
};
