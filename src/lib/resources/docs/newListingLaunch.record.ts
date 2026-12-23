/**
 * New listing launch checklist page copy, applied to the admin record by
 * `npm run resources:apply -- new-listing-launch-checklist` (the record stays a draft).
 */
import type { ResourceContent } from "../types";
import * as nl from "./newListingLaunch";

export const record = {
  slug: nl.slug,
  title: nl.title,
  job: "bookings" as const,
  format: "pdf" as const,
  menuColumn: null,
  menuOrder: 0,
  featured: false,
  files: [
    { file: nl.files.pdf, label: "PDF", version: nl.version },
    { file: nl.files.docx, label: "Word", version: nl.version },
    { file: nl.files.xlsx, label: "Excel", version: nl.version },
  ],
  previews: [
    { file: "preview-page-1.png", alt: "New listing launch checklist page 1 preview" },
    { file: "preview-page-2.png", alt: "New listing launch checklist page 2 preview" },
  ],
  changelogNote: "Colours now match the VA for BnB brand: navy, pink and greys.",
  content: {
    h1: "New Airbnb listing launch checklist: before, on and after launch day",
    shortAnswer:
      "This free launch checklist helps UK hosts get a new short-let listing live without missing a step: the property, the listing, price and calendar before you publish, what to check on launch day, your first bookings and what to review after the first month. Print it, or tick it off on your phone.",
    forLine: "Every step to get a new listing live, from the last checks before you publish to your first month",
    keywords: [
      "Airbnb launch checklist",
      "new Airbnb listing checklist",
      "how to launch an Airbnb listing",
      "Airbnb listing go live checklist",
      "holiday let launch checklist",
      "first Airbnb booking",
      "new host checklist UK",
    ],
    inside: [
      "Before you publish, the property: rules, safety, insurance, guest register, cleaner, supplies and check-in",
      "Before you publish, the listing: audit, photos, amenities, times, cancellation policy and messages",
      "Before you publish, price and calendar: base, weekend and event prices, cleaning fee, discounts, minimum stay and calendar sync",
      "Launch day: find your listing as a guest would and check the total price",
      "Your first bookings, and how to ask for reviews honestly",
      "After the first month: occupancy, average daily rate and RevPAR, and a second audit",
    ],
    notes: [],
    howTo: [
      "Download the PDF and print it, or open the Word or Excel version to tick it off on your phone.",
      "Start a week or two before you plan to go live, and work through each section in order.",
      "Where a step names a free tool or resource, use it for that step.",
      "Keep it for your first month, then use it again for your next listing.",
    ],
    whoFor: ["New hosts", "Side-hustle hosts", "Holiday let owners", "SA operators", "Co-hosts", "Property managers"],
    relatedTool: "airbnb-ai-readiness-score",
    alsoTools: ["uk-short-let-compliance-checker", "airbnb-cleaning-fee-calculator", "occupancy-adr-revpar-calculator"],
    // Shown only once each is published.
    relatedResources: ["listing-audit-checklist", "uk-host-guidebook", "photo-shoot-prep-checklist", "guest-message-templates"],
    relatedService: "listing",
    serviceLine: "We optimise your listing for search and AI recommendations, before and after launch",
    sources: [],
    rulesAnchors: [],
    nationNotes: [],
    faq: [
      {
        q: "What should I check before my Airbnb listing goes live?",
        a: "Check the property is ready: the rules for your nation, safety checks, insurance for paying guests, a guest register, a briefed cleaner and tested check-in. Then the listing: photos with captions, honest amenities, times, maximum guests, house rules, a cancellation policy and scheduled messages. Then your prices and calendar.",
      },
      {
        q: "What should I do on launch day?",
        a: "Publish the listing, then find it as a guest would: signed out, on a phone. Check the cover photo, the title and the total price for a sample stay, including cleaning and any other compulsory fees. Read your scheduled messages through once more, and tell your cleaner and your backup contact you're live.",
      },
      {
        q: "How do I get my first reviews?",
        a: "Make the first stays as good as you can: an accurate listing, a spotless clean, clear messages and a first-morning check-in. Then ask every guest for a review in the same words. Never offer discounts or gifts for reviews, and never ask only the guests you think were happy.",
      },
      {
        q: "Should I price lower when my listing is new?",
        a: "That's your decision, and there's no single right answer. Start from what similar listings nearby charge for the same dates, and make sure any lower price still covers your costs, including cleaning. Check your occupancy, average daily rate and RevPAR after the first month, and adjust.",
      },
      {
        q: "What should I review after the first month?",
        a: "Look at your occupancy, average daily rate and RevPAR, and adjust your prices. Audit your listing again, using what guests said and asked: their questions show what your listing doesn't explain. Write down anything that went wrong, and turn the fixes into routines your team follows every time.",
      },
      {
        q: "Does the Excel version work in Google Sheets?",
        a: "Yes. We've tested the Excel version in Microsoft Excel and Google Sheets: every task comes through, and the Y/N drop-downs work in both. In Google Sheets, use File, then Import, to open the .xlsx file, or upload it to Google Drive. If you'd rather tick it off on paper, print the PDF instead.",
      },
    ],
    disclaimer: nl.disclaimer,
    changelog: [],
    /** "| VA for BnB" is added by the site: "New Airbnb Listing Launch Checklist (Free) | VA for BnB". */
    seoTitle: "New Airbnb Listing Launch Checklist (Free)",
    seoDescription: "Free launch checklist for new UK Airbnb listings: property, listing, price and calendar checks, launch day, first bookings and the first month. PDF.",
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
