/**
 * Cleaner onboarding pack page copy, applied to the admin record by
 * `npm run resources:apply -- cleaner-onboarding-pack` (the record stays a draft).
 * Its six items and Start here come from ./cleanerOnboardingPack.
 */
import type { ResourceContent } from "../types";
import * as cp from "./cleanerOnboardingPack";

export const record = {
  slug: cp.slug,
  title: cp.title,
  job: "time" as const,
  format: "pack" as const,
  menuColumn: null,
  menuOrder: 0,
  featured: false,
  files: [
    { file: cp.zipFile, label: "ZIP", version: cp.version },
    ...cp.items.flatMap((i) => [
      { file: cp.fileName(i, "pdf"), label: cp.pdfLabel(i), version: cp.version },
      { file: cp.fileName(i, i.editable), label: cp.editLabel(i), version: cp.version },
    ]),
  ],
  previews: [
    { file: "preview-property-brief.png", alt: "Cleaner onboarding pack: property brief for your cleaner" },
    { file: "preview-sign-off.png", alt: "Cleaner onboarding pack: first clean sign-off" },
    { file: "preview-report-card.png", alt: "Cleaner onboarding pack: what to report card" },
    { file: "preview-start-here.png", alt: "Cleaner onboarding pack: start here routine" },
  ],
  changelogNote: "The turnover and pay log now shows Hours as a number in Google Sheets too, and works out a clean that runs past midnight.",
  content: {
    h1: "Airbnb cleaner onboarding pack: brief, agree, train and track a new cleaner",
    shortAnswer:
      "This free cleaner onboarding pack helps UK short-let hosts get a new cleaner up to speed: a property brief, a checklist of what to agree in writing, a first clean sign-off, a turnover photo guide, a what-to-report card and a turnover and pay log. Editable, printable, no sign-up.",
    forLine: "A property brief, agreement checklist, first clean sign-off, photo guide, report card and turnover log",
    keywords: [
      "Airbnb cleaner onboarding",
      "Airbnb cleaner checklist",
      "holiday let cleaner agreement",
      "how to train an Airbnb cleaner",
      "short let cleaner brief",
      "Airbnb turnover photos",
      "cleaner turnover log",
      "hiring a cleaner for Airbnb UK",
    ],
    inside: [],
    notes: [{ text: "Need the room-by-room turnover checklist itself? Our Cleaning checklist has it, with a phone version.", linkText: "Cleaning checklist", href: "/free-resources/cleaning-checklist" }],
    howTo: [],
    whoFor: ["New hosts", "Side-hustle hosts", "Holiday let owners", "SA operators", "Property managers", "Cleaners"],
    relatedTool: "cleaning-checklist-generator",
    alsoTools: ["linen-and-supplies-calculator", "airbnb-cleaning-fee-calculator"],
    // Shown only once each is published.
    relatedResources: ["cleaning-checklist", "inventory-checklist", "damage-incident-report", "sop-starter-pack"],
    relatedService: "clean",
    serviceLine: "We schedule and remind your cleaners, and check their before and after photos",
    sources: [cp.sources.employment],
    rulesAnchors: [],
    nationNotes: [],
    faq: [
      {
        q: "How do I onboard a new Airbnb cleaner?",
        a: "Give them a property brief with everything they need to know, agree the arrangement in writing, and do the first clean together. Show them the checklist, the photos you want and what to report. Then check in after the first few turnovers. This pack has a template for each step, in order.",
      },
      {
        q: "What should I agree with my Airbnb cleaner?",
        a: "Agree the price per turnover or hourly rate, the turnover window, what happens with late check-outs and short-notice bookings, cancellations, laundry, supplies, keys and access, photos and reporting, guest privacy and breakages. Keep a written copy: an email or message is fine. The agreement checklist covers each point.",
      },
      {
        q: "Should my cleaner take photos at every turnover?",
        a: "Yes. Before photos show what the guest left behind, and after photos show the property was ready for the next guest. Together they're your evidence if anything is damaged or a guest complains. Take the same shots from the same spots every time, so changes are easy to spot.",
      },
      {
        q: "Is my Airbnb cleaner self-employed or my employee?",
        a: "It depends on how you work together, not what you call it. Things like who sets the hours, who provides the equipment and whether they can send someone else all matter. Use GOV.UK's Check employment status for tax tool, and take advice if you're unsure.",
      },
      {
        q: "What should a cleaner report after a turnover?",
        a: "Anything unsafe, damage, missing items and signs of a house rule breach should be reported straight away, with photos. Low stock, maintenance jobs and lost property can be reported at the end of the clean. The what-to-report card lists each one, and fits on a cupboard door.",
      },
      {
        q: "Does the turnover and pay log work in Google Sheets?",
        a: "Yes. We've tested the Excel log in Microsoft Excel and Google Sheets: Hours comes out the same in both, including a clean that runs past midnight, and the photo drop-downs and the Paid (date) filter work too. In Google Sheets, use File, then Import, to open the .xlsx file, or upload it to Google Drive.",
      },
    ],
    disclaimer: cp.disclaimer,
    changelog: [],
    /** "| VA for BnB" is added by the site: "Airbnb Cleaner Onboarding Pack (Free) | VA for BnB". */
    seoTitle: "Airbnb Cleaner Onboarding Pack (Free)",
    seoDescription: "Free cleaner onboarding pack for UK short-let hosts: property brief, agreement checklist, first clean sign-off, photo guide, report card and turnover log.",
    countOverride: null,
    verify: [],
    rulesSnapshot: [],
    linkedSnapshot: [],
    showRulesDate: false,
    spreadsheetWorksIn: ["Microsoft Excel", "Google Sheets"],
    templates: null,
    guide: null,
    sheet: null,
    pack: cp.pack,
  } satisfies ResourceContent,
};
