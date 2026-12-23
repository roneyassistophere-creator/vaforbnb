/**
 * Damage and incident report form page copy, applied to the admin record by
 * `npm run resources:apply -- damage-incident-report` (the record stays a draft).
 */
import type { ResourceContent } from "../types";
import * as dr from "./damageIncidentReport";

export const record = {
  slug: dr.slug,
  title: dr.title,
  job: "time" as const,
  format: "template" as const,
  menuColumn: null,
  menuOrder: 0,
  featured: false,
  files: [
    { file: dr.files.pdf, label: "PDF", version: dr.version },
    { file: dr.files.docx, label: "Word", version: dr.version },
    { file: dr.files.xlsx, label: "Excel", version: dr.version },
  ],
  previews: [
    { file: "preview-page-1.png", alt: "Damage and incident report form: the one-page form" },
    { file: "preview-page-2.png", alt: "Damage and incident report form: what to do when something happens" },
    { file: "preview-page-3.png", alt: "Damage and incident report form: the incident log" },
  ],
  changelogNote: "Colours now match the VA for BnB brand: navy, pink and greys.",
  content: {
    h1: "Airbnb damage and incident report form for UK hosts",
    shortAnswer:
      "This free damage and incident report form helps UK short-let hosts record damage, accidents and other incidents the same day, with the evidence booking platforms and insurers ask for: what happened, photos, costs and what you did. It includes calm messages to send the guest and your cleaner, and an incident log. No sign-up needed.",
    forLine: "A one-page form, what to do in order, guest and cleaner messages, and an incident log",
    keywords: [
      "Airbnb damage report form",
      "holiday let incident report",
      "short let damage claim",
      "Airbnb guest damage",
      "property damage report template",
      "incident report form template UK",
      "what to do if a guest damages my Airbnb",
      "Airbnb damage message to guest",
    ],
    inside: [
      "A one-page report form: the stay, what happened, items and costs, evidence and what you did",
      "What counts as an incident, and the first step for each type",
      "What to do, in order, from making everyone safe to keeping the evidence",
      "Messages to the guest and your cleaner, and a reply for when a guest owns up",
      "A printable incident log, and an Excel log that works out what's still to recover",
      "5 mistakes that make damage harder to recover",
    ],
    notes: [],
    howTo: dr.howTo,
    whoFor: ["New hosts", "Side-hustle hosts", "Holiday let owners", "SA operators", "Property managers", "Cleaners"],
    relatedTool: dr.toolSlug,
    alsoTools: ["cleaning-checklist-generator", "house-rules-generator"],
    // Shown only once each is published.
    relatedResources: ["inventory-checklist", "check-in-check-out-guide", "guest-message-templates", "maintenance-checklist"],
    relatedService: "laundry",
    serviceLine: "We log damage your cleaner reports and get repair quotes for you to choose from",
    sources: [{ title: "Airbnb Help Centre: Host damage protection (reimbursement requests within 14 days of check-out)", url: "https://www.airbnb.co.uk/help/article/279" }],
    rulesAnchors: [{ label: "Insurance", anchor: "insurance" }],
    nationNotes: [],
    faq: [
      {
        q: "What should I do if a guest damages my Airbnb?",
        a: "Make everyone safe, then photograph the damage before anything is moved or cleaned. Fill in a report form the same day, message the guest calmly with the photos and costs, and report it to the booking platform quickly. Airbnb says to file a reimbursement request within 14 days of the guest's check-out.",
      },
      {
        q: "What evidence do I need for a damage claim?",
        a: "Photos of the damage, both close-up and of the whole room, a before photo from the last turnover, your cleaner's report, your messages with the guest, and receipts, quotes or a link to the same item for sale. Keep everything together with the report form, so you can send it quickly.",
      },
      {
        q: "How do I ask a guest to pay for damage?",
        a: "Message them politely through the booking platform, with photos and the cost, and ask what happened. Accidents happen, and most guests want to put things right. If they don't reply or don't agree, send a request through the platform's own process, which keeps a record for both of you.",
      },
      {
        q: "Should I tell my insurer about every incident?",
        a: "Check your policy. It sets what you must report and when, and some policies need to hear about an incident before you claim. Telling your insurer early about anything that could become a claim, especially injuries, is usually safer than waiting. Keep the report form and evidence for them.",
      },
      {
        q: "How do I stop damage happening again?",
        a: "Use the incident log to spot patterns, such as the same item breaking or issues with longer stays. Then act: clearer house rules, sturdier items, a better welcome book or a check-in message that explains how things work. Ask your cleaner to report damage with photos at every turnover.",
      },
      {
        q: "Does the Excel version work in Google Sheets?",
        a: "Yes. We've tested the Excel incident log in Microsoft Excel and Google Sheets: the Still to recover column gives the same results in both, and the Type, Photos and Status drop-downs work too. In Google Sheets, use File, then Import, to open the .xlsx file, or upload it to Google Drive.",
      },
    ],
    disclaimer: dr.disclaimer,
    changelog: [],
    /** "| VA for BnB" is added by the site: "Airbnb Damage Report Form UK (Free) | VA for BnB". */
    seoTitle: "Airbnb Damage Report Form UK (Free)",
    seoDescription: "Free damage and incident report form for UK short-let hosts: record what happened, photos and costs, message the guest calmly and keep an incident log.",
    countOverride: null,
    verify: [],
    rulesSnapshot: [],
    linkedSnapshot: [],
    showRulesDate: false,
    spreadsheetWorksIn: ["Microsoft Excel", "Google Sheets"],
    templates: {
      cardsTitle: "Step 2: The messages",
      banner: null,
      before: [dr.types],
      after: [dr.whatToDo, dr.evidenceList, dr.mistakes],
      messages: dr.cards,
      placeholders: [],
      beforeList: [],
      fillFields: dr.fillFields,
      emergency: null,
    },
    guide: null,
    sheet: null,
    pack: null,
  } satisfies ResourceContent,
};
