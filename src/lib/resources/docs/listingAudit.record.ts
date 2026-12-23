/**
 * Listing audit checklist page copy, applied to the admin record by
 * `npm run resources:apply -- listing-audit-checklist` (the record stays a draft).
 */
import type { ResourceContent } from "../types";
import * as la from "./listingAudit";

export const record = {
  slug: la.slug,
  title: `${la.title} (AI-ready)`,
  job: "bookings" as const,
  format: "pdf" as const,
  menuColumn: null,
  menuOrder: 0,
  featured: false,
  files: [
    { file: la.files.pdf, label: "PDF", version: la.version },
    { file: la.files.docx, label: "Word", version: la.version },
    { file: la.files.xlsx, label: "Excel", version: la.version },
  ],
  previews: [
    { file: "preview-page-1.png", alt: "Listing audit checklist page 1 preview" },
    { file: "preview-page-2.png", alt: "Listing audit checklist page 2 preview" },
    { file: "preview-page-3.png", alt: "Listing audit checklist page 3 preview" },
  ],
  changelogNote: "Colours now match the VA for BnB brand: navy, pink and greys.",
  content: {
    h1: "Airbnb listing audit checklist: is your listing ready for guests and AI search?",
    shortAnswer:
      "This free listing audit checklist helps UK short-let hosts check a listing against what guests and AI search look for: the title, description, price, photos, amenities and who it's for. Mark each check Yes or To fix, pick your top 3 fixes, then score your listing again with our free scorer.",
    forLine: "Check your title, description, photos and amenities against what guests and AI search look for",
    keywords: [
      "Airbnb listing audit",
      "Airbnb listing checklist",
      "Airbnb AI search",
      "how to improve my Airbnb listing",
      "Airbnb listing optimisation",
      "holiday let listing checklist",
      "Airbnb description tips",
      "Airbnb title tips",
    ],
    inside: [
      "Your title: what the place is, a station or landmark, one standout feature, and the title checker's rules",
      "Your description: who it's for, facts with units, minutes to named places, no vague words, honest limits",
      "Price and facts that match across your listing, house rules, messages and platforms",
      "Who it's for: what remote workers, contractors, families and five other guest types look for",
      "Your photos and rooms, and your amenities",
      "Your top 3 fixes, your score before and after, and how to keep it fresh",
    ],
    notes: [],
    howTo: [
      "Download the PDF and print it, or use the Word or Excel version on your computer.",
      "Open your listing next to it, and mark each check Yes or To fix.",
      "Score your listing with the free AI-readiness scorer, and write the score on page 1.",
      "Pick your top 3 fixes on page 3, make them, then score your listing again.",
    ],
    whoFor: ["New hosts", "Side-hustle hosts", "Holiday let owners", "SA operators", "Co-hosts", "Property managers"],
    relatedTool: "airbnb-ai-readiness-score",
    alsoTools: ["airbnb-title-checker", "airbnb-description-builder", "airbnb-photo-shot-list"],
    // Shown only once each is published.
    relatedResources: ["photo-shoot-prep-checklist", "uk-host-guidebook", "new-listing-launch-checklist", "house-rules-template"],
    relatedService: "listing",
    serviceLine: "We optimise your listing for search and AI recommendations",
    sources: [{ title: la.search.label, url: la.search.href }],
    rulesAnchors: [],
    nationNotes: [],
    faq: [
      {
        q: "How do I audit my Airbnb listing?",
        a: "Open your listing next to this checklist and work through it in order: the title, the description, the price, who it's for, the photos and the amenities. Mark each check Yes or To fix. Then pick the three fixes that matter most to your guests, make them, and score your listing again.",
      },
      {
        q: "What does an AI-ready Airbnb listing mean?",
        a: "Guests now find places to stay through search tools and AI assistants as well as by scrolling. Both work best with clear, specific facts: minutes to a named station, the Wi-Fi speed, bed sizes, parking. An AI-ready listing states those facts plainly, instead of vague words like ‘cosy’ or ‘great location’.",
      },
      {
        q: "Will this checklist get my listing ranked higher?",
        a: "We can't promise that, and nobody outside Airbnb can say exactly how ranking works. Airbnb says quality, popularity, price and location heavily influence where a listing appears. Clear facts, accurate photos and good reviews help with all of them, and they help guests choose you once they find you.",
      },
      {
        q: "How often should I audit my listing?",
        a: "We suggest once a season, and after any big change: new furniture, new photos, a new rule, or new transport links nearby. Update small facts, like your Wi-Fi speed and local walking times, as soon as they change. Then score your listing again, so you can see what changed.",
      },
      {
        q: "What should my Airbnb title include?",
        a: "Say what the place is, name a nearby station or landmark, and add one standout feature, such as parking, a garden or a hot tub. Search already shows the town and bedrooms, so you don't need to repeat them. Our free title checker counts the characters and checks the rest for you.",
      },
      {
        q: "Does the Excel version work in Google Sheets?",
        a: "Yes. We've tested the Excel version in Microsoft Excel and Google Sheets: every check and guest type comes through, and the drop-downs work in both. In Google Sheets, use File, then Import, to open the .xlsx file, or upload it to Google Drive. If you'd rather tick it off on paper, print the PDF instead.",
      },
    ],
    disclaimer: la.disclaimer,
    changelog: [],
    /** "| VA for BnB" is added by the site: "Airbnb Listing Audit Checklist (Free) | VA for BnB". */
    seoTitle: "Airbnb Listing Audit Checklist (Free)",
    seoDescription: "Free Airbnb listing audit checklist for UK hosts: check your title, description, photos and amenities for guests and AI search, then pick your top 3 fixes.",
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
