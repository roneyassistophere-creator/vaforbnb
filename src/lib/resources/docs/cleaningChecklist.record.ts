/**
 * Resource 1 page copy, applied to the admin record by
 * `npm run resources:apply -- cleaning-checklist` (the record stays a draft).
 * After that, the admin area is the place to edit it.
 */
import type { ResourceContent } from "../types";

export const record = {
  slug: "cleaning-checklist",
  title: "Airbnb cleaning checklist",
  job: "time" as const,
  format: "pdf" as const,
  menuColumn: "checklists" as const,
  menuOrder: 1,
  featured: false,
  /** Files in resources/cleaning-checklist/, with their format labels. */
  files: [
    { file: "vaforbnb-cleaning-checklist-v1-4.pdf", label: "PDF", version: "1.4" },
    { file: "vaforbnb-cleaning-checklist-v1-4.docx", label: "Word", version: "1.4" },
    { file: "vaforbnb-cleaning-checklist-v1-4.xlsx", label: "Excel", version: "1.4" },
  ],
  previews: [
    { file: "preview-page-1.png", alt: "Airbnb cleaning checklist page 1 preview" },
    { file: "preview-page-2.png", alt: "Airbnb cleaning checklist page 2 preview" },
  ],
  changelogNote: "Colours now match the VA for BnB brand: navy, pink and greys.",
  content: {
    h1: "Airbnb cleaning checklist: free printable PDF for every turnover",
    shortAnswer:
      "This free Airbnb cleaning checklist covers every turnover room by room: kitchen, bedrooms, bathrooms, living areas and outside, plus safety checks, photo points, restocking and a damage report. Print it for your cleaner, or edit it for your property. It’s written for UK holiday lets and short lets. No sign-up needed.",
    forLine: "Room-by-room turnover tasks with photo points",
    keywords: [
      "Airbnb cleaning checklist",
      "Airbnb cleaning checklist PDF",
      "printable Airbnb cleaning checklist",
      "Airbnb turnover checklist",
      "holiday let cleaning checklist",
      "changeover cleaning checklist",
      "short let cleaning checklist",
      "serviced accommodation cleaning checklist",
      "Airbnb cleaning checklist template free",
      "cleaning checklist for Airbnb cleaners",
    ],
    inside: [
      "Before you start: arrival photos, damage and lost property check",
      "Kitchen, bedrooms, bathrooms, living and dining, hallway and stairs, outside",
      "Safety checks: alarms, fire blanket, escape routes, first aid kit",
      "Restock list with tick boxes",
      "Final walkthrough with after photos",
      "Monthly and quarterly deep clean list",
      "Damage, issues and low stock report with sign-off",
    ],
    howTo: [
      "Download the PDF and print one copy per turnover, or use the editable version to add your property’s quirks.",
      "Give it to your cleaner with your photo rules: before photos on arrival, after photos when finished.",
      "Ask your cleaner to tick each task and fill in the report at the end.",
      "Keep the completed sheets and photos. They help if a guest complains or you need to make a damage claim.",
      "Want a checklist for your exact rooms and appliances? Use our free Cleaning checklist generator.",
    ],
    whoFor: ["New hosts", "Side-hustle hosts", "Cleaners", "SA operators", "Property managers"],
    relatedTool: "cleaning-checklist-generator",
    // Shown only once each is published.
    relatedResources: ["inventory-checklist", "maintenance-checklist", "photo-shoot-prep-checklist"],
    relatedService: "clean",
    sources: [],
    rulesAnchors: [
      { label: "Fire risk assessment", anchor: "fire-risk-assessment" },
      { label: "Legionella", anchor: "legionella" },
    ],
    faq: [
      {
        q: "What should an Airbnb cleaning checklist include?",
        a: "Every room guests use, a full linen and towel change, kitchen and bathroom hygiene, restocking, safety checks such as smoke alarms and the fire blanket, and a final walkthrough. Add before and after photos and a damage report, so you have evidence if a guest complains. This checklist includes all of these, room by room.",
      },
      {
        q: "How long does an Airbnb turnover clean take?",
        a: "It depends on the size of the property, how the guests left it, and whether laundry is done on site. Agree a realistic time with your cleaner and review it after a few turnovers. Our Hosting time calculator and Cleaning checklist generator can help you plan it.",
      },
      {
        q: "What’s the difference between a turnover clean and a deep clean?",
        a: "A turnover clean resets the property between guests: fresh linen, clean surfaces, kitchen and bathrooms, rubbish out and restocking. A deep clean goes further, for example inside the oven, behind furniture, under beds, windows and upholstery. Page 3 of this checklist lists the monthly and quarterly deep clean tasks.",
      },
      {
        q: "How often should you deep clean a holiday let?",
        a: "Many hosts schedule light deep-clean tasks monthly and a fuller deep clean every few months, and more often in busy seasons. Use the deep clean list on page 3 and set your own schedule based on how busy you are and how the property wears.",
      },
      {
        q: "Should my cleaner take photos after every clean?",
        a: "Yes. Before photos record how guests left the property, and after photos show the standard was met. Together they’re your evidence for complaints and damage claims. Agree a simple naming format, such as date, property and room, so photos are easy to find.",
      },
      {
        q: "Can I edit this cleaning checklist for my property?",
        a: "Yes. Download the editable Word or spreadsheet version to add or remove tasks, or use our free Cleaning checklist generator to build a checklist for your exact rooms, beds and appliances, with a phone version your cleaner can tick off on site.",
      },
      {
        q: "Does the Excel version work in Google Sheets?",
        a: "Yes. We've tested the Excel version in Microsoft Excel and Google Sheets: every task comes through, and the Y/N drop-downs work in both. In Google Sheets, use File, then Import, to open the .xlsx file, or upload it to Google Drive. If you'd rather tick it off on paper, print the PDF instead.",
      },
    ],
    disclaimer: "A general turnover checklist. Adapt it to your property. Safety checks don’t replace your fire risk assessment, gas safety checks or other legal duties.",
    changelog: [],
    /** "| VA for BnB" is added by the site: the full title is "Airbnb Cleaning Checklist (Free PDF) | VA for BnB". */
    seoTitle: "Airbnb Cleaning Checklist (Free PDF)",
    seoDescription: "Free printable Airbnb cleaning checklist for UK holiday lets: room-by-room turnover tasks, safety checks and photo points. PDF and editable. No sign-up.",
    countOverride: null,
    alsoTools: [],
    serviceLine: "",
    nationNotes: [],
    verify: [],
    notes: [],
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
