/**
 * Guest register template page copy, applied to the admin record by
 * `npm run resources:apply -- guest-register-template-printable` (the record stays a draft).
 * The rules come from the Guest register builder's stored figures (see guestRegisterTemplate.ts).
 */
import type { ResourceContent } from "../types";
import * as gr from "./guestRegisterTemplate";

export const record = {
  slug: gr.slug,
  title: gr.title,
  job: "legal" as const,
  format: "template" as const,
  menuColumn: null,
  menuOrder: 0,
  featured: false,
  /** Stay legal: build against the current Rules Hub date and fingerprint the linked cards. */
  trackRules: true,
  files: [
    { file: gr.files.pdf, label: "PDF", version: gr.version },
    { file: gr.files.docx, label: "Word", version: gr.version },
    { file: gr.files.xlsx, label: "Excel", version: gr.version },
  ],
  previews: [
    { file: "preview-page-2.png", alt: "Guest register template: the printable register page" },
    { file: "preview-page-3.png", alt: "Guest register template: two guest check-in cards" },
    { file: "preview-page-1.png", alt: "Guest register template: what to record and how to keep it" },
  ],
  changelogNote: "Colours now match the VA for BnB brand: navy, pink and greys.",
  content: {
    h1: "Guest register template for UK holiday lets",
    shortAnswer: `This free guest register template helps UK holiday let hosts keep the guest record the law asks for: full name, nationality and arrival date for every guest aged ${gr.minAge} or over, plus passport details and next destination for guests who aren't British, Irish or Commonwealth citizens. Print the register, hand out check-in cards, or use the Excel version. No sign-up needed.`,
    forLine: "A printable register, guest check-in cards and an Excel register, with the messages to ask for details",
    keywords: [
      "guest register template",
      "Airbnb guest register UK",
      "holiday let guest register",
      "guest registration form UK",
      "Immigration (Hotel Records) Order 1972",
      "do I need to record guest details Airbnb",
      "guest check-in form template",
      "short let guest record",
    ],
    inside: [
      "Who to record and what to record, from the Immigration (Hotel Records) Order 1972",
      "A printable A4 register with an example row",
      "Two guest check-in cards to print and cut out",
      "An Excel register that works out each keep-until date",
      "A pre-arrival message, a privacy note and a reply for guests who ask why",
      "How to keep the register safe, and 6 mistakes to avoid",
    ],
    notes: [],
    howTo: gr.howTo,
    whoFor: ["New hosts", "Side-hustle hosts", "Holiday let owners", "SA operators", "Co-hosts", "Property managers"],
    relatedTool: gr.toolSlug,
    alsoTools: ["uk-short-let-compliance-checker", "guest-message-generator"],
    // Shown only once each is published.
    relatedResources: ["check-in-check-out-guide", "guest-message-templates", "uk-short-let-compliance-checklist", "certificate-and-renewal-log"],
    relatedService: "guest",
    serviceLine: "We send your pre-arrival messages and answer guest questions 8am–8pm UK time, Monday to Saturday",
    sources: [
      { title: "Immigration (Hotel Records) Order 1972 (legislation.gov.uk)", url: gr.orderUrl },
      { title: "Commonwealth Secretariat: member countries", url: gr.commonwealthUrl },
      { title: "ICO: guide to data protection for small businesses", url: "https://ico.org.uk/for-organisations/advice-for-small-organisations/" },
    ],
    rulesAnchors: [{ label: "Guest register", anchor: "guest-register" }],
    nationNotes: [],
    faq: [
      {
        q: "Do Airbnb hosts in the UK have to keep a guest register?",
        a: `Yes. The Immigration (Hotel Records) Order 1972 applies to any premises providing sleeping accommodation for reward, which includes holiday lets and Airbnbs. For every guest aged ${gr.minAge} or over, record their full name, nationality and arrival date. The police can ask to see the record, so keep it for at least ${gr.keepMonths} months.`,
      },
      {
        q: "What details do I need to record for overseas guests?",
        a: "For guests who aren't British, Irish or Commonwealth citizens, also record their passport number, or the number of another ID document that shows their nationality, where it was issued, and their next destination, with the address if they know it. You don't need a copy or photo of the passport itself.",
      },
      {
        q: "How long should I keep guest records?",
        a: `Keep each record for at least ${gr.keepMonths} months. After that, delete or shred it unless you have a good reason to keep it longer. The Excel version of this template works out a keep-until date for every row, so you can see at a glance which records are due to be deleted.`,
      },
      {
        q: "Can I collect guest details online before arrival?",
        a: "Yes. Many hosts send a message through the booking platform a few days before arrival asking for each adult guest's details, or use an online form. The template includes a ready-to-send pre-arrival message and a privacy note explaining why you need the details and how long you keep them.",
      },
      {
        q: "Does data protection law apply to my guest register?",
        a: "Yes. The register holds personal data, so collect only what the law asks for, store it securely, tell guests why you collect it and delete it when you no longer need it. The Information Commissioner's Office (ICO) has guidance for small businesses, and this template includes a short privacy note you can adapt.",
      },
      {
        q: "Does the Excel version work in Google Sheets?",
        a: "Yes. We've tested the Excel version in Microsoft Excel and Google Sheets: the Keep until dates come out the same in both, and the Platform drop-down works too. In Google Sheets, use File, then Import, to open the .xlsx file, or upload it to Google Drive. Keep the file somewhere private, as it holds your guests' personal details.",
      },
    ],
    disclaimer: gr.disclaimer,
    changelog: [],
    /** "| VA for BnB" is added by the site: "Guest Register Template UK (Free) | VA for BnB". */
    seoTitle: "Guest Register Template UK (Free)",
    seoDescription: "Free guest register template for UK holiday lets: a printable register, guest check-in cards and an Excel version, with what the law asks you to record.",
    countOverride: null,
    verify: [],
    rulesSnapshot: [],
    linkedSnapshot: [],
    showRulesDate: true,
    spreadsheetWorksIn: ["Microsoft Excel", "Google Sheets"],
    templates: {
      cardsTitle: "Step 2: The texts to copy",
      banner: null,
      before: [gr.whatToRecord],
      after: [gr.whichOne, gr.keeping, gr.mistakes],
      messages: gr.cards,
      placeholders: [],
      beforeList: [],
      fillFields: gr.fillFields,
      emergency: null,
    },
    guide: null,
    sheet: null,
    pack: null,
  } satisfies ResourceContent,
};
