/**
 * Resource 6 page copy, applied to the admin record by
 * `npm run resources:apply -- guest-message-templates` (the record stays a draft).
 * The message cards on the page come from the same data as the files.
 */
import type { ResourceContent } from "../types";
import { beforeList, disclaimer, fillFields, howTo, messages, placeholders } from "./guestMessageTemplates";

export const record = {
  slug: "guest-message-templates",
  title: "Guest message templates",
  job: "time" as const,
  format: "template" as const,
  menuColumn: "templates" as const,
  menuOrder: 1,
  featured: false,
  files: [
    { file: "vaforbnb-guest-message-templates-v1-2.docx", label: "Word", version: "1.2" },
    { file: "vaforbnb-guest-message-templates-v1-2.txt", label: "Plain text", version: "1.2" },
    { file: "vaforbnb-guest-message-templates-v1-2.pdf", label: "PDF", version: "1.2" },
  ],
  previews: [
    { file: "preview-page-1.png", alt: "Guest message templates page 1 preview" },
    { file: "preview-page-5.png", alt: "Guest message templates check-in instructions page preview" },
  ],
  changelogNote: "Colours now match the VA for BnB brand: navy, pink and greys.",
  content: {
    h1: "Airbnb message templates: 10 guest messages from booking to review",
    shortAnswer:
      "These free Airbnb message templates cover a whole stay: 10 scheduled messages from booking confirmation to the review request, plus 5 ready replies for common requests. Each one says when to send it and has placeholders for your details. Copy them straight from this page, print the guide, or download the editable version. No sign-up needed.",
    forLine: "10 scheduled messages and 5 ready replies, ready to copy",
    keywords: [
      "Airbnb message templates",
      "Airbnb guest message templates",
      "Airbnb check-in message template",
      "Airbnb welcome message",
      "Airbnb review request message",
      "Airbnb check-out message",
      "Airbnb scheduled messages",
      "Airbnb pre-arrival message",
      "holiday let guest messages",
      "guest communication templates UK",
      "Airbnb message templates for hosts",
    ],
    inside: [
      "10 scheduled messages, from booking confirmation to the review request",
      "When to send each one, in a simple timeline",
      "5 ready replies: early check-in, late check-out, something isn’t working, extra guest or pet, lost property",
      "Email subject lines for direct and email-based bookings",
      "Placeholder guide, so nothing is left unfilled",
      "A checklist to test your messages before you switch them on",
    ],
    notes: [],
    howTo,
    whoFor: ["New hosts", "Side-hustle hosts", "Holiday let owners", "SA operators", "Co-hosts", "Property managers"],
    relatedTool: "guest-message-generator",
    alsoTools: ["welcome-guide-builder"],
    // Shown only once each is published.
    relatedResources: ["house-rules-template", "check-in-check-out-guide", "welcome-book-template"],
    relatedService: "guest",
    serviceLine: "We send and answer your guest messages 8am–8pm UK time, Monday to Saturday",
    sources: [],
    rulesAnchors: [
      { label: "Guest register", anchor: "guest-register" },
      { label: "All-in pricing", anchor: "all-in-pricing" },
      { label: "Cancellation policy", anchor: "cancellation-policy" },
    ],
    nationNotes: [],
    faq: [
      {
        q: "What messages should I send to Airbnb guests?",
        a: "A simple set covers most stays: a booking confirmation, two pre-arrival messages, the day before arrival, check-in instructions, a first-morning check-in, a check-out reminder, a check-out morning message and a thank you with a review request. Add a deposit or verification message if you use one. These templates cover all 10, with timings.",
      },
      {
        q: "When should I send check-in instructions?",
        a: "On the morning of arrival, or 24 hours before, is a good default. It’s close enough that guests have the details to hand, and late enough to keep door codes private. If you use guest verification or a deposit, send the instructions only once that step is complete.",
      },
      {
        q: "How do I ask Airbnb guests for a review?",
        a: "Send a short thank-you message a few hours after check-out or the next morning. Thank them, mention their stay, and invite them to share their experience. Ask them to tell you directly if anything could have been better. Never offer anything in return for a review, and never ask only happy guests.",
      },
      {
        q: "What should an Airbnb check-out message say?",
        a: "The check-out time, up to four simple tasks (dishes, bins, windows and lights, keys), and that there’s no need to strip beds or clean. If your calendar allows, offer a late check-out. Send it the evening before. A short reminder on the morning of check-out helps too.",
      },
      {
        q: "Can I schedule messages on Airbnb?",
        a: "Yes. Airbnb lets hosts create scheduled messages that send automatically at set times around a booking, with shortcodes that fill in details like the guest’s name and dates. Most channel managers can do the same across several platforms. Check the placeholder names your tool uses and swap them in for ours.",
      },
      {
        q: "Can I edit these message templates?",
        a: "Yes. Download the editable document or the plain text pack and change anything you like. Keep the same sign-off on every message, so guests know who they’re talking to. For a one-off reply, our free Guest message generator writes a message for the exact situation.",
      },
    ],
    disclaimer,
    changelog: [],
    /** "| VA for BnB" is added by the site: "Airbnb Message Templates (Free, Editable) | VA for BnB". */
    seoTitle: "Airbnb Message Templates (Free, Editable)",
    seoDescription: "Free Airbnb message templates for UK hosts: 10 scheduled guest messages from booking to review, plus 5 replies. Copy, print or edit. No sign-up.",
    countOverride: null,
    /** Accepted by the owner on 28 November 2026: FAQ 5 (Airbnb scheduled messages and shortcodes) and the message 10 host tip (no inviting guests to book direct). */
    verify: [    ],
    rulesSnapshot: [],
    linkedSnapshot: [],
    showRulesDate: false,
    templates: { cardsTitle: "", banner: null, before: [], after: [], messages, placeholders, beforeList, fillFields, emergency: null },
    guide: null,
    sheet: null,
    pack: null,
  } satisfies ResourceContent,
};
