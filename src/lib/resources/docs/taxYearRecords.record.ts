/**
 * Tax year records checklist page copy, applied to the admin record by
 * `npm run resources:apply -- tax-year-records-checklist` (the record stays a draft).
 * It prints Rules Hub card questions and statuses, so it tracks those cards.
 */
import { findCard } from "../rulesLink";
import type { ResourceContent } from "../types";
import * as tx from "./taxYearRecords";

export const record = {
  slug: tx.slug,
  title: tx.title,
  job: "numbers" as const,
  format: "pdf" as const,
  menuColumn: null,
  menuOrder: 0,
  featured: false,
  trackRules: true,
  files: [
    { file: tx.files.pdf, label: "PDF", version: tx.version },
    { file: tx.files.docx, label: "Word", version: tx.version },
    { file: tx.files.xlsx, label: "Excel", version: tx.version },
  ],
  previews: [
    { file: "preview-page-1.png", alt: "Tax year records checklist page 1 preview" },
    { file: "preview-page-2.png", alt: "Tax year records checklist page 2 preview" },
  ],
  changelogNote: "Colours now match the VA for BnB brand: navy, pink and greys.",
  content: {
    h1: "Tax year records checklist for UK holiday lets and Airbnb hosts",
    shortAnswer:
      "This free checklist helps UK short-let hosts keep the right records all year: what to record every month, which records to keep, what to check before the tax year ends on 5 April, and the Self Assessment dates after it. It links to the current tax rules on our UK Rules Hub. It's a record-keeping checklist, not tax advice.",
    forLine: "What to record, keep and check for each UK tax year, from monthly habits to the 31 January deadline",
    keywords: [
      "Airbnb tax records UK",
      "holiday let tax checklist",
      "Airbnb record keeping",
      "short let tax year checklist",
      "holiday let records HMRC",
      "Airbnb Self Assessment checklist",
      "Making Tax Digital holiday let",
    ],
    inside: [
      "Every month: bookings, payouts, costs, nights available and let, and the rolling VAT check",
      "Keep these records: receipts, platform reports, bank statements, interest statements, bills and adverts",
      "Before 5 April: business rates, Making Tax Digital, mortgage interest and the 2027 property income rates",
      "After 5 April: Self Assessment registration, filing and payment dates, and how long to keep records",
      "The 7 tax and business rates cards on our UK Rules Hub, with their current status",
    ],
    notes: [],
    howTo: [
      "Download the PDF and print it, or open the Word or Excel version to tick it off on your phone.",
      "Do the monthly steps every month, alongside the Monthly finance sheet.",
      "Before 5 April, work through the checks, and book time with your accountant.",
      "After 5 April, send your figures and records to your accountant, and start a fresh copy.",
    ],
    whoFor: ["New hosts", "Side-hustle hosts", "Holiday let owners", "SA operators", "Co-hosts", "Property managers"],
    relatedTool: "short-let-profit-calculator",
    alsoTools: ["holiday-let-business-rates-checker", "occupancy-adr-revpar-calculator", "holiday-let-certificate-reminders"],
    // Shown only once each is published.
    relatedResources: ["short-let-finance-sheet", "certificate-and-renewal-log", "uk-host-guidebook"],
    relatedService: "finance",
    serviceLine: "We keep your income, costs and records up to date every month, ready for your accountant",
    sources: [...tx.sources, ...tx.cards.map((a) => ({ title: `${findCard(a)!.src} (UK Rules Hub: ${findCard(a)!.q})`, url: "" }))],
    rulesAnchors: tx.cards.map((a) => ({ label: findCard(a)!.q, anchor: a })),
    nationNotes: [],
    faq: [
      {
        q: "What records should I keep for my Airbnb or holiday let?",
        a: "Keep a record of every booking, with its dates, what the guest paid, the cleaning fee and the platform fees, plus each platform's earnings reports and your bank statements. Keep receipts and invoices for every cost, mortgage interest statements, bills, and your adverts and calendar showing when the property was available.",
      },
      {
        q: "When does the UK tax year start and end?",
        a: "The UK tax year runs from 6 April to 5 April. If you're new to Self Assessment, GOV.UK says to tell HMRC by 5 October after the tax year ends. The online tax return, and the tax you owe, are due by 31 January after it ends. Check GOV.UK for the current deadlines.",
      },
      {
        q: "How long should I keep my holiday let records?",
        a: "GOV.UK says landlords and self-employed people must keep records about business income and costs for longer than other taxpayers. Its business records page says at least 5 years after the 31 January submission deadline for the tax year. Store them digitally and backed up, and ask your accountant if you're unsure.",
      },
      {
        q: "Does Making Tax Digital apply to my holiday let?",
        a: "It depends on your qualifying income from property and self-employment, before expenses. It's phasing in from April 2026, and the threshold falls in later years. Our UK Rules Hub card shows the current thresholds and dates, with its source. Add up your gross income, and choose compatible software or ask your accountant.",
      },
      {
        q: "Does this checklist work out my tax?",
        a: "No. It's a record-keeping checklist, not tax advice. It helps you keep complete records and know what to check, so your accountant has what they need. Your tax depends on your whole income and situation. Our Short-let profit calculator gives an estimate, and the UK Rules Hub shows the current rules.",
      },
      {
        q: "Does the Excel version work in Google Sheets?",
        a: "Yes. We've tested the Excel version in Microsoft Excel and Google Sheets: every task comes through, and the Y/N drop-downs work in both. In Google Sheets, use File, then Import, to open the .xlsx file, or upload it to Google Drive. If you'd rather tick it off on paper, print the PDF instead.",
      },
    ],
    disclaimer: tx.disclaimer,
    changelog: [],
    /** "| VA for BnB" is added by the site: "Tax Year Records Checklist for UK Hosts | VA for BnB". */
    seoTitle: "Tax Year Records Checklist for UK Hosts",
    seoDescription: "Free tax year records checklist for UK Airbnb and holiday let hosts: monthly records, what to keep, checks before 5 April and Self Assessment dates. PDF.",
    countOverride: null,
    verify: [],
    rulesSnapshot: [],
    linkedSnapshot: [],
    showRulesDate: false,
    spreadsheetWorksIn: ["Microsoft Excel", "Google Sheets"],
    templates: null,
    guide: null,
    sheet: null,
    pack: null,
  } satisfies ResourceContent,
};
