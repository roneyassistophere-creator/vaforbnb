/**
 * Resource 4 page copy, applied to the admin record by
 * `npm run resources:apply -- maintenance-checklist` (the record stays a draft).
 */
import type { ResourceContent } from "../types";
import { disclaimer } from "./maintenanceChecklist";

export const record = {
  slug: "maintenance-checklist",
  title: "Holiday let maintenance checklist",
  job: "time" as const,
  format: "pdf" as const,
  menuColumn: "checklists" as const,
  menuOrder: 4,
  featured: false,
  files: [
    { file: "vaforbnb-maintenance-checklist-v1-2.pdf", label: "PDF", version: "1.2" },
    { file: "vaforbnb-maintenance-checklist-v1-2.docx", label: "Word", version: "1.2" },
    { file: "vaforbnb-maintenance-checklist-v1-2.xlsx", label: "Excel", version: "1.2" },
  ],
  previews: [
    { file: "preview-page-1.png", alt: "Holiday let maintenance checklist page 1 preview" },
    { file: "preview-page-2.png", alt: "Holiday let maintenance checklist page 2 preview" },
  ],
  changelogNote: "Colours now match the VA for BnB brand: navy, pink and greys.",
  content: {
    h1: "Holiday let maintenance checklist for Airbnb and short lets",
    shortAnswer:
      "This free holiday let maintenance checklist sets out what to check and when: at every turnover, monthly, quarterly, every six months and yearly, plus seasonal tasks for winter and summer. It shows who should do each job, and includes a repairs log and contractor contacts sheet. Print it, or edit it for your property. No sign-up needed.",
    forLine: "What to check and when: turnover, monthly, yearly and seasonal tasks",
    keywords: [
      "holiday let maintenance checklist",
      "Airbnb maintenance checklist",
      "Airbnb maintenance schedule",
      "short let maintenance checklist",
      "holiday let maintenance",
      "serviced accommodation maintenance checklist",
      "holiday home maintenance checklist",
      "preventive maintenance checklist",
      "holiday let winter checklist",
      "Airbnb property inspection checklist",
    ],
    inside: [
      "Quick checks for your cleaner at every turnover",
      "Monthly, quarterly, six-monthly and yearly tasks",
      "Who does each job: host, cleaner or a qualified tradesperson",
      "Legal duties marked, with a link to the UK safety checklist",
      "Before winter and before summer checklists, including empty-property care",
      "Repairs and issues log",
      "Contractor and emergency contacts sheet, plus a yearly planner",
    ],
    notes: [
      {
        text: "Tasks marked LAW are legal duties: the gas safety check (if you have gas), and reviewing your fire risk assessment and legionella risk assessment. For what the law requires, see our UK safety checklist.",
        linkText: "UK safety checklist",
        href: "/free-resources/uk-safety-checklist",
      },
    ],
    howTo: [
      "Download the PDF, or use the editable version and remove any tasks that don’t apply to your property.",
      "Give the turnover checks to your cleaner, so small problems are reported before the next guest arrives.",
      "Put the monthly, quarterly and yearly tasks in your calendar, and mark the date each one is done.",
      "Log every issue on page 3, with who fixed it and when. It builds a history of your property and helps you spot repeat problems.",
      "Set reminders for your certificates with our free Certificate reminders tool, and check your legal duties with the UK safety checklist.",
    ],
    whoFor: ["New hosts", "Side-hustle hosts", "Holiday let owners", "SA operators", "Property managers", "Cleaners"],
    relatedTool: "holiday-let-certificate-reminders",
    alsoTools: ["airbnb-hosting-time-calculator"],
    // The page shows the first 3 of these that are published.
    relatedResources: ["uk-safety-checklist", "inventory-checklist", "cleaning-checklist", "certificate-and-renewal-log"],
    relatedService: "laundry",
    serviceLine: "We log issues your cleaner reports, book trusted trades and track your certificate dates",
    sources: [],
    rulesAnchors: [
      { label: "Gas safety", anchor: "gas-safety" },
      { label: "Electrical safety", anchor: "electrical-safety" },
      { label: "Fire risk assessment", anchor: "fire-risk-assessment" },
      { label: "Legionella", anchor: "legionella" },
    ],
    nationNotes: [],
    faq: [
      {
        q: "What maintenance does a holiday let need?",
        a: "Regular quick checks at each turnover, such as lights, taps, alarms and appliances, plus scheduled jobs: monthly checks, a boiler service, gutter clearing, and the legal safety checks, such as the yearly gas safety check if you have gas. This checklist groups every task by how often it’s due and who should do it.",
      },
      {
        q: "How often should I inspect my Airbnb?",
        a: "Your cleaner can do quick checks at every turnover. Do a fuller walk-round yourself, or ask your manager to, at least monthly, and a detailed inspection every few months and before each season. Busy properties wear faster, so check them more often. Use the inspection dates in this checklist to keep track.",
      },
      {
        q: "What should I check before winter in a holiday let?",
        a: "Service the boiler and check the heating, bleed radiators, clear gutters and drains, insulate exposed pipes and know where the stopcock is. Check outside lights, paths and steps, and get the chimney swept if you have a log burner. The ‘Before winter’ section on page 2 lists every task.",
      },
      {
        q: "How do I stop pipes freezing in an empty holiday let?",
        a: "Keep the heating on a low or frost-protection setting, insulate pipes in lofts and outbuildings, and make sure your cleaner or a local contact checks the property during cold spells. Know where the stopcock is. If it will be empty for a long time, ask a plumber about draining down, and check your insurance policy’s conditions for empty periods.",
      },
      {
        q: "What should I do if something breaks during a guest’s stay?",
        a: "Thank the guest for letting you know, ask for a photo, and tell them when it will be fixed. Use the emergency contacts on page 3 so a trusted tradesperson can attend quickly. Log the issue, and if the guest caused it, keep the photos and costs for any damage claim.",
      },
      {
        q: "Should maintenance be part of my cleaner’s job?",
        a: "Your cleaner can do the quick checks at each turnover: lights, alarms, taps, drains and anything broken or worn. Agree what they check and how they report issues, ideally with photos. Leave repairs, gas and electrical work to qualified tradespeople. This checklist marks which jobs are for the cleaner.",
      },
      {
        q: "Does the Excel version work in Google Sheets?",
        a: "Yes. We've tested the Excel version in Microsoft Excel and Google Sheets: the Next due dates, the Overdue and Due soon flags and the repairs totals give the same results in both, and the drop-downs work too. In Google Sheets, use File, then Import, to open the .xlsx file, or upload it to Google Drive.",
      },
    ],
    disclaimer,
    changelog: [],
    /** "| VA for BnB" is added by the site: "Holiday Let Maintenance Checklist (Free PDF) | VA for BnB". */
    seoTitle: "Holiday Let Maintenance Checklist (Free PDF)",
    seoDescription: "Free Airbnb maintenance checklist for UK holiday lets: turnover, monthly, yearly and winter tasks, plus a repairs log. PDF and editable, no sign-up.",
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
