/**
 * Resource 7 page copy, applied to the admin record by
 * `npm run resources:apply -- house-rules-template` (the record stays a draft).
 * The template cards, tables and lists come from the same data as the files.
 */
import type { ResourceContent } from "../types";
import * as hr from "./houseRulesTemplate";

export const record = {
  slug: "house-rules-template",
  title: "House rules template",
  job: "legal" as const,
  format: "template" as const,
  menuColumn: "templates" as const,
  menuOrder: 2,
  featured: false,
  files: [
    { file: "vaforbnb-house-rules-template-v1-0.docx", label: "Word", version: "1.0" },
    { file: "vaforbnb-house-rules-template-v1-0.txt", label: "Plain text", version: "1.0" },
    { file: "vaforbnb-house-rules-template-v1-0.pdf", label: "PDF", version: "1.0" },
  ],
  previews: [
    { file: "preview-page-5.png", alt: "House rules template printable sign preview" },
    { file: "preview-page-2.png", alt: "House rules template page 2 preview" },
  ],
  changelogNote: "first version, updated from our earlier template",
  content: {
    h1: "Airbnb house rules template for UK hosts",
    shortAnswer:
      "This free Airbnb house rules template gives UK hosts friendly, reasonable rules that explain the why: guests, noise, smoking, pets, rubbish, safety and check-out. It includes a short version for your listing, a full version for your welcome book and a printable sign. Copy it from this page or download the editable version. No sign-up needed.",
    forLine: "Friendly rules in three versions: listing, welcome book and a printable sign",
    keywords: [
      "Airbnb house rules template",
      "Airbnb house rules UK",
      "house rules for holiday let",
      "short let house rules",
      "Airbnb house rules examples",
      "Airbnb additional rules",
      "Airbnb check-out rules",
      "holiday cottage house rules",
      "house rules sign for Airbnb",
      "printable house rules template",
    ],
    inside: [
      "The 8 standard house rules, with our recommendation for each",
      "A full, friendly house rules template with placeholders",
      "A short version (under 100 words) for your listing",
      "A printable one-page sign to frame by the door",
      "Reasonable vs not reasonable rules, with UK examples",
      "UK extras: bins, parking, quiet hours in flats, fire safety, condensation",
      "8 mistakes to avoid",
    ],
    notes: [],
    howTo: hr.howTo,
    whoFor: ["New hosts", "Side-hustle hosts", "Holiday let owners", "SA operators", "Co-hosts", "Property managers"],
    relatedTool: "house-rules-generator",
    alsoTools: [],
    // Shown only once each is published.
    relatedResources: ["guest-message-templates", "welcome-book-template", "uk-safety-checklist"],
    relatedService: "listing",
    serviceLine: "We review your house rules and listing against the latest platform guidance",
    sources: [
      { title: "Airbnb Help Centre: add house rules to your listing", url: "https://www.airbnb.com/help/article/472" },
      { title: "Airbnb Help Centre: reasonable house rules", url: "https://www.airbnb.co.uk/help/article/4168" },
      { title: "Airbnb Resource Centre: important changes to house rules", url: "https://www.airbnb.com/resources/hosting-homes/a/important-changes-to-house-rules-21" },
      { title: "Airbnb Help Centre: cancelling as a host without adverse consequences", url: "https://www.airbnb.com/help/article/2022" },
      { title: "Equality Act 2010; Guide Dogs UK (assistance dogs, via our UK Rules Hub)", url: "" },
    ],
    rulesAnchors: [
      { label: "Assistance dogs", anchor: "assistance-dogs" },
      { label: "Cameras", anchor: "cameras" },
      { label: "Cancellation policy", anchor: "cancellation-policy" },
      { label: "Fire risk assessment", anchor: "fire-risk-assessment" },
    ],
    nationNotes: [],
    faq: [
      {
        q: "What should Airbnb house rules include?",
        a: "Start with the 8 standard rules: maximum guests, pets, smoking, quiet hours, events, commercial photography, locking up and Airbnb Services. Then add a few rules for your property: rubbish and recycling, parking, shared areas, fire safety and up to four check-out tasks. Keep them friendly, explain why each rule matters, and welcome assistance dogs even if you don’t allow pets.",
      },
      {
        q: "Can I fine guests for breaking house rules?",
        a: "Generally, no. Airbnb says hosts shouldn’t impose fines or penalties in their house rules. If a guest causes damage, you can ask them to pay through Airbnb’s damage process, with photos and costs as evidence. Fines from your council or building management, such as parking fines, can be explained in your house rules.",
      },
      {
        q: "What can I do if a guest breaks the house rules?",
        a: "Send a polite reminder first; most guests put things right. If it’s serious, contact the booking platform’s support team. Airbnb says hosts can cancel without penalty in some cases, such as a guest breaking a house rule during the stay. Keep a record with dates and photos, and leave an honest review.",
      },
      {
        q: "How many house rules should I have?",
        a: "Set the 8 standard rules, then keep additional rules to the few that really matter for your property, usually around ten. Short lists get read; long ones get skimmed. Put the three most important rules in your pre-arrival message too, so guests see them again before they arrive.",
      },
      {
        q: "Can I ban parties on Airbnb?",
        a: "Yes. Set Events to ‘not allowed’ in your standard rules, and add a clear ‘no parties or events’ line to your house rules. Airbnb also has its own policy against disruptive parties. In flats, matching your quiet hours to your building’s rules helps keep neighbours on side.",
      },
      {
        q: "What is Airbnb’s house rules review?",
        a: "From 20 November 2026 to March 2027, Airbnb is reviewing hosts’ additional house rules to check they’re reasonable. Rules such as asking guests to strip beds or take rubbish off-site may need to change. Airbnb says hosts get at least 20 days to update their rules or appeal.",
      },
    ],
    disclaimer: hr.disclaimer,
    changelog: [],
    /** "| VA for BnB" is added by the site: "Airbnb House Rules Template UK (Free) | VA for BnB". */
    seoTitle: "Airbnb House Rules Template UK (Free)",
    seoDescription: "Free Airbnb house rules template for UK hosts: friendly, reasonable rules, a short listing version and a printable sign. Copy or edit. No sign-up.",
    countOverride: null,
    verify: [
      "The 8 standard rules (Airbnb Help Centre article 472 lists: pets, events, smoking/vaping, quiet hours, maximum guests, commercial photography and filming, locking up at check-out, Airbnb Services)",
      "House rules review dates (20 November 2026 to March 2027) and the “at least 20 days” figure (Airbnb resource centre: Important changes to house rules)",
      "Fines wording: Airbnb says hosts shouldn’t impose fines or penalties (Help Centre article 4168)",
      "Cancellation wording: Airbnb says hosts can cancel without penalty in some cases, such as a guest breaking a house rule during the stay",
      "The “reasonable” examples (article 4168 names stripping beds, taking rubbish off-site and washing and putting away dishes as cleaner tasks)",
      "Airbnb Help Centre URL: https://www.airbnb.com/help/article/472",
    ],
    rulesSnapshot: [],
    showRulesDate: false,
    templates: {
      cardsTitle: "Step 2: Your house rules",
      banner: hr.banner,
      before: [hr.step1],
      after: [hr.example, hr.reasonable, hr.ukRules, hr.wherePut, hr.mistakes],
      messages: hr.versions,
      placeholders: [],
      beforeList: [],
      fillFields: hr.fillFields,
    },
  } satisfies ResourceContent,
};
