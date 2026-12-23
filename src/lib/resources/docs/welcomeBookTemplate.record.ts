/**
 * Resource 8 page copy, applied to the admin record by
 * `npm run resources:apply -- welcome-book-template` (the record stays a draft).
 * The section cards, questions and tips come from the same data as the files;
 * the safety card is rebuilt on the page from the live stored emergency numbers.
 */
import { EMERGENCY_KEY } from "../emergency";
import type { ResourceContent } from "../types";
import * as wb from "./welcomeBookTemplate";

export const record = {
  slug: "welcome-book-template",
  title: "Welcome book template",
  job: "time" as const,
  format: "template" as const,
  menuColumn: "templates" as const,
  menuOrder: 3,
  featured: false,
  /** Stored content the files are built from (the record keeps a fingerprint; the admin area flags changes). */
  linkedFigures: [EMERGENCY_KEY],
  files: [
    { file: "vaforbnb-welcome-book-template-a5-v1-2.docx", label: "Editable A5 booklet", version: "1.2" },
    { file: "vaforbnb-welcome-book-template-a4-v1-2.docx", label: "Editable A4", version: "1.2" },
    { file: "vaforbnb-welcome-book-template-v1-2.txt", label: "Plain text", version: "1.2" },
    { file: "vaforbnb-welcome-book-template-v1-2.pdf", label: "PDF guide", version: "1.2" },
  ],
  previews: [
    { file: "preview-booklet.png", alt: "Welcome book template emergency page preview" },
    { file: "preview-page-1.png", alt: "Welcome book template page 1 preview" },
    { file: "preview-page-6.png", alt: "Welcome book template printable cards preview" },
  ],
  changelogNote: "Colours now match the VA for BnB brand: navy, pink and greys.",
  content: {
    h1: "Airbnb welcome book template for UK holiday lets",
    shortAnswer:
      "This free Airbnb welcome book template gives UK hosts 12 ready sections with friendly starter text: arrival, Wi-Fi, heating, appliances, bins, house rules, safety and emergencies, local tips, getting around, check-out and how to contact you. Fill in your details, print it or share it as a digital guide. No sign-up needed.",
    forLine: "12 sections with starter text, an emergency page and printable cards",
    keywords: [
      "Airbnb welcome book template",
      "welcome book template",
      "holiday let welcome book",
      "Airbnb house manual template",
      "Airbnb guidebook template",
      "holiday cottage welcome book",
      "what to put in an Airbnb welcome book",
      "Airbnb welcome book ideas",
      "printable welcome book for holiday let",
      "house manual for short let",
    ],
    inside: [
      "12 sections with friendly starter text and placeholders",
      "A locked safety and emergencies page with the right numbers for your nation",
      "A one-page quick facts card to frame or stick inside a cupboard",
      "A Wi-Fi card to fill in",
      "The 12 questions guests ask most, so you can check nothing’s missing",
      "Editable A5 booklet and A4 versions, plus plain text",
      "Tips to keep it short, safe and up to date",
    ],
    notes: [],
    howTo: wb.howTo,
    whoFor: ["New hosts", "Side-hustle hosts", "Holiday let owners", "SA operators", "Co-hosts", "Property managers"],
    relatedTool: "welcome-guide-builder",
    alsoTools: [],
    // Shown only once each is published.
    relatedResources: ["house-rules-template", "guest-message-templates", "check-in-check-out-guide", "uk-safety-checklist"],
    relatedService: "guest",
    serviceLine: "We answer guest questions 8am–8pm UK time, Monday to Saturday",
    sources: [
      { title: "GOV.UK: 999 and 112, the UK's national emergency numbers", url: "https://www.gov.uk/guidance/999-and-112-the-uks-national-emergency-numbers" },
      { title: "NHS: when to use 111 (England)", url: "https://www.nhs.uk/nhs-services/urgent-and-emergency-care-services/when-to-use-111/" },
      { title: "NHS 111 Wales", url: "https://111.wales.nhs.uk/" },
      { title: "NHS Greater Glasgow and Clyde: NHS 24 on 111 (Scotland)", url: "https://www.nhsggc.scot/your-health/right-care-right-place/nhs-24/" },
      { title: "nidirect: GP out of hours service (Northern Ireland)", url: "https://www.nidirect.gov.uk/articles/gp-out-hours-service" },
      { title: "nidirect: energy, power supply and utilities (Northern Ireland gas emergency 0800 002 001)", url: "https://www.nidirect.gov.uk/articles/energy-power-supply-and-utilities" },
      { title: "Energy Networks Association: power cut 105 (England, Scotland and Wales)", url: "https://www.powercut105.com/" },
      { title: "NIE Networks: power cut advice (Northern Ireland, 03457 643 643)", url: "https://www.nienetworks.co.uk/power-cuts/advice" },
      { title: "SGN: what to do if you smell gas (0800 111 999)", url: "https://sgn.co.uk/smellgas" },
      { title: "Police non-emergency number 101 (all UK police forces)", url: "" },
    ],
    rulesAnchors: [
      { label: "Fire risk assessment", anchor: "fire-risk-assessment" },
      { label: "Guest register", anchor: "guest-register" },
      { label: "Assistance dogs", anchor: "assistance-dogs" },
    ],
    nationNotes: [],
    faq: [
      {
        q: "What should be in an Airbnb welcome book?",
        a: "A warm welcome, quick facts (Wi-Fi, check-in and check-out times, quiet hours), how to get in, how the heating, hot water and appliances work, bins and recycling, house rules, safety and emergency information, local tips, getting around, check-out steps and how to contact you. This template covers all 12 sections, with starter text.",
      },
      {
        q: "Should I put the door code in my welcome book?",
        a: "No. A printed book stays in the property, and a digital copy can be forwarded, so never include door, key safe or alarm codes. Send codes privately, close to arrival, in your check-in message. The Wi-Fi password is fine to include, because guests are already inside when they need it.",
      },
      {
        q: "Should my welcome book be printed or digital?",
        a: "Both work best. A printed book in the property helps guests who don’t want to search their phones, and it’s always there if the Wi-Fi drops. A digital copy sent before arrival helps guests plan. Use the same content for both, and leave out anything you don’t want shared.",
      },
      {
        q: "How long should a holiday let welcome book be?",
        a: "Short enough to read in a few minutes. Put the essentials on the quick facts card, and keep each section to a few lines. Our A5 booklet is a cover and 12 short pages, one per section. If a section is getting long, it probably belongs on a separate sheet next to the appliance.",
      },
      {
        q: "What emergency information should a welcome book include?",
        a: "The full address and postcode, emergency numbers for your nation, the nearest A&E and pharmacy, your fire escape plan, where the fire blanket, extinguisher and first aid kit are, what to do if guests smell gas, and where the stopcock and fuse box are. This template’s emergency page includes all of these.",
      },
      {
        q: "Can I edit this welcome book template?",
        a: "Yes. Download the editable A5 or A4 version and change anything you like: add photos, your own colours and extra sections. Keep the safety and emergencies page. If you’d rather build it on screen, our free Welcome guide builder makes a printable guide, a quick facts card and a Wi-Fi QR code.",
      },
    ],
    disclaimer: wb.disclaimer(),
    changelog: [],
    /** "| VA for BnB" is added by the site: "Airbnb Welcome Book Template (Free, Editable) | VA for BnB". */
    seoTitle: "Airbnb Welcome Book Template (Free, Editable)",
    seoDescription: "Free Airbnb welcome book template for UK holiday lets: 12 sections with starter text, an emergency page and a Wi-Fi card. Edit or print. No sign-up.",
    countOverride: null,
    verify: [],
    rulesSnapshot: [],
    linkedSnapshot: [],
    showRulesDate: false,
    templates: {
      cardsTitle: "The 12 sections",
      banner: null,
      before: [wb.questionsExtra],
      after: [wb.makeItWorkExtra],
      messages: wb.cards(),
      placeholders: [],
      beforeList: [],
      fillFields: wb.fillFields,
      emergency: { section: wb.SAFETY },
    },
    guide: null,
    sheet: null,
    pack: null,
  } satisfies ResourceContent,
};
