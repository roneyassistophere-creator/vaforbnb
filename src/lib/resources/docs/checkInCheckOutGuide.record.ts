/**
 * Resource 9 page copy, applied to the admin record by
 * `npm run resources:apply -- check-in-check-out-guide` (the record stays a draft).
 * The guide article comes from the same data as the workbook and the plan.
 */
import type { ResourceContent } from "../types";
import * as cg from "./checkInCheckOutGuide";

export const record = {
  slug: "check-in-check-out-guide",
  title: "Check-in and check-out guide",
  job: "time" as const,
  format: "guide" as const,
  menuColumn: "templates" as const,
  menuOrder: 4,
  featured: false,
  /** The files print the guest register card: build against the current Rules Hub date and fingerprint the linked cards. */
  trackRules: true,
  files: [
    { file: "vaforbnb-check-in-check-out-guide-v1-2.pdf", label: "PDF workbook", version: "1.2" },
    { file: "vaforbnb-check-in-check-out-plan-v1-2.docx", label: "My check-in plan (editable)", version: "1.2" },
  ],
  previews: [
    { file: "preview-page-1.png", alt: "Check-in and check-out guide page 1 preview" },
    { file: "preview-page-2.png", alt: "Check-in and check-out guide page 2 preview" },
  ],
  changelogNote: "Colours now match the VA for BnB brand: navy, pink and greys.",
  content: {
    h1: "Airbnb check-in instructions and check-out: a guide for UK hosts",
    shortAnswer:
      "Good Airbnb check-in instructions give guests the full address, a map pin, a photo of the entrance, step-by-step directions, parking, Wi-Fi and how to reach you, sent on the morning of arrival. A smooth check-out asks for four simple tasks at most. This guide covers times, access methods, arrival problems, the guest register and check-out.",
    forLine: "Times, access, check-in instructions, arrival problems and check-out, with a workbook",
    keywords: [
      "Airbnb check-in instructions",
      "Airbnb check-out instructions",
      "Airbnb self check-in",
      "holiday let check-in",
      "Airbnb check-in time",
      "Airbnb check-out time",
      "key safe or smart lock for Airbnb",
      "Airbnb early check-in",
      "Airbnb late check-out",
      "Airbnb check-out list",
      "self check-in instructions template",
    ],
    inside: [],
    notes: [],
    howTo: [],
    whoFor: ["New hosts", "Side-hustle hosts", "Holiday let owners", "SA operators", "Co-hosts", "Property managers"],
    relatedTool: "guest-message-generator",
    alsoTools: ["guest-register-template", "cleaning-checklist-generator"],
    // Shown only once each is published.
    relatedResources: ["guest-message-templates", "house-rules-template", "welcome-book-template", "cleaning-checklist"],
    relatedService: "guest",
    serviceLine: "We handle arrival questions 8am–8pm UK time, Monday to Saturday",
    sources: [
      { title: "Immigration (Hotel Records) Order 1972, articles 3–5 (UK Rules Hub: guest register)", url: "" },
      { title: "CMA price transparency guidance; DMCC Act 2024 (UK Rules Hub: all-in pricing)", url: "" },
      { title: "Airbnb Help Centre: reasonable house rules", url: "https://www.airbnb.co.uk/help/article/4168" },
      { title: "Airbnb Help Centre: Host damage protection (reimbursement requests within 14 days of check-out)", url: "https://www.airbnb.co.uk/help/article/279" },
    ],
    rulesAnchors: [
      { label: "Guest register", anchor: cg.REGISTER },
      { label: "All-in pricing", anchor: cg.PRICING },
    ],
    nationNotes: [],
    faq: [
      {
        q: "What should Airbnb check-in instructions include?",
        a: "The full address and postcode, a map pin on the entrance, a photo of the door, parking details, step-by-step directions, the access code or key instructions, the Wi-Fi details, how to contact you, and what to do in an emergency. Send them on the morning of arrival, or 24 hours before, and test them on your phone outside the property.",
      },
      {
        q: "What time should check-in and check-out be?",
        a: "Work backwards from your clean. Allow enough time for a full turnover, laundry, travel and a little spare time for problems. Many UK holiday lets use a mid-afternoon check-in and a late-morning check-out, but choose times your team can always meet, and use them everywhere.",
      },
      {
        q: "Is self check-in better than meeting guests?",
        a: "For most short lets, yes. Guests can arrive when it suits them after your check-in time, and you aren’t tied to their travel delays. Meeting guests feels personal and lets you show them how things work. Whichever you choose, have a backup, such as a spare key with a trusted local contact.",
      },
      {
        q: "Should I offer early check-in or late check-out?",
        a: "Offer them when your calendar and your cleaner allow. Never promise early check-in in advance: confirm it on the day, once the clean is finished. Offer late check-out only when there’s no arrival that day or your cleaner can still finish in time. If you charge, show the price clearly before the guest agrees.",
      },
      {
        q: "What should guests do before checking out?",
        a: "Four simple things at most: leave dishes in the sink or dishwasher, gather used towels, put rubbish in the indoor bins, and turn off the lights and heating, close the windows and lock up. Don’t ask guests to strip beds, start a wash or take rubbish off-site. Send a reminder the evening before.",
      },
      {
        q: "What do I do if a guest can’t get in?",
        a: "Check the code or instructions you sent, then use your backup, such as a spare key with a local contact or a remote unlock. Stay in touch until they’re inside. To prevent it, test codes before each arrival, check smart lock batteries, and include a photo of the entrance in your check-in message.",
      },
    ],
    disclaimer: cg.disclaimer,
    changelog: [],
    /** "| VA for BnB" is added by the site: "Airbnb Check-In Instructions & Check-Out Guide | VA for BnB". */
    seoTitle: "Airbnb Check-In Instructions & Check-Out Guide",
    seoDescription: "Free guide to Airbnb check-in instructions and check-out for UK hosts: times, access methods, arrival problems, guest register and checklists. Free PDF.",
    countOverride: null,
    verify: [],
    rulesSnapshot: [],
    linkedSnapshot: [],
    showRulesDate: false,
    templates: null,
    guide: cg.guide,
    sheet: null,
    pack: null,
  } satisfies ResourceContent,
};
