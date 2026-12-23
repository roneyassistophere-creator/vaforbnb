/**
 * Resource 14 page copy, applied to the admin record by
 * `npm run resources:apply -- fire-safety-pack` (the record stays a draft).
 * Its six items and Start here come from ./fireSafetyPack.
 */
import { findCard } from "../rulesLink";
import type { ResourceContent } from "../types";
import * as fp from "./fireSafetyPack";

/** Rules Hub cards this pack links to. */
const cards = ["fire-risk-assessment", "smoke-co-alarms", "furniture-fire-safety", "gas-safety", "scotland-licence"];

export const record = {
  slug: fp.slug,
  title: fp.title,
  job: "legal" as const,
  format: "pack" as const,
  menuColumn: "sheets" as const,
  menuOrder: 50,
  featured: false,
  /** Start here prints the Rules Hub status lines: build against the current Rules Hub date and fingerprint the cards. */
  trackRules: true,
  files: [
    { file: fp.zipFile, label: "ZIP", version: fp.version },
    ...fp.items.flatMap((i) => [
      { file: fp.fileName(i, "pdf"), label: fp.pdfLabel(i), version: fp.version },
      { file: fp.fileName(i, i.editable), label: fp.editLabel(i), version: fp.version },
    ]),
  ],
  previews: [
    { file: "preview-notice.png", alt: "Fire safety pack fire action notice preview" },
    { file: "preview-risk-assessment.png", alt: "Fire risk assessment template preview" },
    { file: "preview-log-book.png", alt: "Fire safety log book preview" },
  ],
  changelogNote: "Colours now match the VA for BnB brand: navy, pink and greys.",
  content: {
    h1: "Fire safety pack for holiday lets: risk assessment template, notices and log book",
    shortAnswer:
      "This free fire safety pack helps UK holiday let and Airbnb hosts set up and keep a fire safety routine: a fire risk assessment template based on GOV.UK guidance, a fire action notice for guests, an escape plan template, a fire safety log book, a furniture label check and a changeover fire checks card. Editable, printable, no sign-up.",
    forLine: "A fire risk assessment template, fire action notice, escape plan, log book and changeover checks",
    keywords: [
      "holiday let fire risk assessment template",
      "Airbnb fire safety",
      "holiday let fire safety regulations",
      "fire action notice template",
      "fire safety log book template",
      "fire escape plan template",
      "short let fire safety UK",
      "smoke alarm requirements holiday let",
      "fire risk assessment for Airbnb",
      "self-catering fire safety",
    ],
    inside: [],
    notes: [
      { text: "Do I need a fire risk assessment, and how often should I test smoke alarms? The UK safety checklist answers both.", linkText: "UK safety checklist", href: "/free-resources/uk-safety-checklist" },
    ],
    howTo: [],
    whoFor: ["New hosts", "Holiday let owners", "SA operators", "Co-hosts", "Property managers", "Cleaners"],
    relatedTool: "uk-short-let-compliance-checker",
    alsoTools: ["holiday-let-certificate-reminders", "welcome-guide-builder"],
    // Shown only once each is published.
    relatedResources: ["uk-safety-checklist", "maintenance-checklist", "uk-short-let-compliance-checklist", "welcome-book-template"],
    relatedService: "laundry",
    serviceLine: "We track your safety check dates and book the visits",
    sources: [
      fp.sources.govuk,
      fp.sources.s156,
      fp.sources.wales,
      fp.sources.scotland,
      fp.sources.ni,
      fp.sources.furniture,
      fp.sources.assessor,
      ...cards.map((a) => ({ title: `${findCard(a)!.src} (UK Rules Hub: ${findCard(a)!.q})`, url: "" })),
    ],
    rulesAnchors: cards.map((a) => ({ label: findCard(a)!.q, anchor: a })),
    nationNotes: [],
    faq: [
      {
        q: "Can I do my own fire risk assessment for a holiday let?",
        a: "Yes, the responsible person can do it, as long as it’s suitable and sufficient for the property. GOV.UK’s guide for small paying guest accommodation helps you do this in England. If you’re not confident, or the property is larger or unusual, use a competent fire risk assessor. Either way, record it in writing and review it regularly.",
      },
      {
        q: "What should a holiday let fire risk assessment include?",
        a: "The fire hazards and how you control them, the people especially at risk, your fire protection (alarms, escape routes, doors, lighting), how you manage fire safety, and an action plan. In England, you must record the whole assessment and your fire safety arrangements in writing. This pack’s template follows that structure.",
      },
      {
        q: "What smoke alarms does a holiday let need?",
        a: "In England, GOV.UK’s guide says interlinked smoke alarms should go in hallways, stairs, lounges, dining rooms and bedrooms, with heat alarms in kitchens, all mains powered with a battery backup. Long-life sealed battery alarms may be acceptable short term. Scotland’s licence and other nations have their own rules: check your nation’s note on this page.",
      },
      {
        q: "Do I need a fire extinguisher in my holiday let?",
        a: "Not always. GOV.UK’s guide for small paying guest accommodation says guests shouldn’t be expected to use firefighting equipment, and self-catering hosts may wish to provide a small extinguisher or fire blanket in the kitchen. Your fire risk assessment decides what you need. If you provide one, check its gauge regularly and have it serviced every year.",
      },
      {
        q: "Do I need emergency lighting in a holiday let?",
        a: "GOV.UK’s guide says escape routes need lighting that works if the mains fails, where that’s needed for safety. In the smallest properties, a rechargeable torch in each bedroom, with a sign explaining it, may be acceptable. Plug-in night lights on stairs help too. Your fire risk assessment decides what’s needed.",
      },
      {
        q: "What should a fire action notice say?",
        a: "What to do if there’s a fire: warn others, get out by the nearest safe exit, call 999 from outside, give the full address and postcode, and where to meet. For flats, say not to use the lift and explain the building’s fire policy. This pack includes a fire action notice to fill in and print.",
      },
      {
        q: "Does the fire safety log book work in Google Sheets?",
        a: "Yes. We've tested the Excel log book in Microsoft Excel and Google Sheets: the Next due dates, the Overdue flags, the changeover Problems column and the monthly dates give the same results in both, and the drop-downs work too. In Google Sheets, use File, then Import, to open the .xlsx file, or upload it to Google Drive.",
      },
    ],
    disclaimer: fp.disclaimer,
    changelog: [],
    /** "| VA for BnB" is added by the site: "Holiday Let Fire Risk Assessment Template | VA for BnB". */
    seoTitle: "Holiday Let Fire Risk Assessment Template",
    seoDescription: "Free holiday let fire safety pack: fire risk assessment template, fire action notice, escape plan, log book and changeover checks. Editable, no sign-up.",
    countOverride: null,
    verify: [],
    rulesSnapshot: [],
    linkedSnapshot: [],
    showRulesDate: true,
    spreadsheetWorksIn: ["Microsoft Excel", "Google Sheets"],
    templates: null,
    guide: null,
    sheet: null,
    pack: fp.pack,
  } satisfies ResourceContent,
};
