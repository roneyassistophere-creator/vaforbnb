/**
 * Photo shoot prep checklist page copy, applied to the admin record by
 * `npm run resources:apply -- photo-shoot-prep-checklist` (the record stays a draft).
 */
import type { ResourceContent } from "../types";
import * as pp from "./photoShootPrep";

export const record = {
  slug: pp.slug,
  title: pp.title,
  job: "bookings" as const,
  format: "pdf" as const,
  menuColumn: null,
  menuOrder: 0,
  featured: false,
  files: [
    { file: pp.files.pdf, label: "PDF", version: pp.version },
    { file: pp.files.docx, label: "Word", version: pp.version },
    { file: pp.files.xlsx, label: "Excel", version: pp.version },
  ],
  previews: [
    { file: "preview-page-1.png", alt: "Photo shoot prep checklist page 1 preview" },
    { file: "preview-page-2.png", alt: "Photo shoot prep checklist page 2 preview" },
  ],
  changelogNote: "Colours now match the VA for BnB brand: navy, pink and greys.",
  content: {
    h1: "Airbnb photo shoot checklist: get your short let ready for listing photos",
    shortAnswer:
      "This free photo shoot prep checklist helps UK hosts get a short let ready for listing photos: what to fix and clean a week before, what to do the day before, how to stage every room on the day, the camera settings to use, the shots to get and what to do afterwards. Print it, or tick it off on your phone.",
    forLine: "Get every room ready for listing photos, from a week before to after the shoot",
    keywords: ["Airbnb photo checklist", "Airbnb photography tips", "holiday let photos", "how to stage an Airbnb for photos", "listing photo checklist", "Airbnb photo shoot prep", "short let photography UK"],
    inside: [
      "A week before: plan your shots, book a photographer, fix and deep clean",
      "The day before: make the beds, put away personal items, charge and clean your camera",
      "On the day: the whole-home checklist that shows in every photo",
      "Room by room: living room, kitchen, dining area, bedrooms, bathrooms, work space, outside, entrance and parking",
      "Phone or camera settings, and the shots to get",
      "After the shoot: order, captions, accuracy and upload",
    ],
    notes: [],
    howTo: [
      "Download the PDF and print it, or open the Word or Excel version to tick it off on your phone.",
      "Start a week before the shoot, and work through each section in order.",
      "Use the free Photo shot list planner to plan the exact shots for your rooms.",
      "Send the room-by-room lists to whoever is staging the property on the day.",
    ],
    whoFor: ["New hosts", "Side-hustle hosts", "Holiday let owners", "SA operators", "Co-hosts", "Property managers"],
    relatedTool: "airbnb-photo-shot-list",
    alsoTools: ["airbnb-ai-readiness-score", "airbnb-title-checker", "airbnb-description-builder"],
    // Shown only once each is published.
    relatedResources: ["listing-audit-checklist", "uk-host-guidebook", "cleaning-checklist", "setup-and-furnishing-budget"],
    relatedService: "listing",
    serviceLine: "We optimise your listing for search and AI recommendations",
    sources: [],
    rulesAnchors: [],
    nationNotes: [],
    faq: [
      {
        q: "How do I prepare my Airbnb for a photo shoot?",
        a: "Start a week before: plan your shots, book a photographer or plan to shoot it yourself, fix anything broken and deep clean. The day before, make the beds and put away personal items. On the day, open the blinds, turn on every light, hide bins and cables, and stage each room. This checklist takes you through every step.",
      },
      {
        q: "Can I take my own Airbnb photos on a phone?",
        a: "Yes. A recent phone is enough for many hosts. Shoot in landscape, in daylight, from a corner at chest height, with the lights on and heavy filters off. Clean the lens first. Our free Photo shot list planner lists the shots to take for your rooms, with captions, so nothing is missed.",
      },
      {
        q: "What photos should an Airbnb listing have?",
        a: "Lead with your strongest photo, then follow the guest's path through the property. Show every bedroom and bathroom, the kitchen, the outside space and the view, and any standout feature. Add a caption to each photo saying what it shows, so guests know exactly what they're looking at.",
      },
      {
        q: "Should I edit my listing photos?",
        a: "Keep edits light, like straightening and brightening, and keep every photo accurate. Avoid heavy filters or angles that make rooms look bigger than they are. Guests compare the property with your photos when they arrive, so accurate photos protect your reviews.",
      },
      {
        q: "When is the best time to take Airbnb photos?",
        a: "In daylight, on a bright day, with every light on and the blinds open. Our Photo shot list planner suggests the best time of day from the way your rooms face. Take any outside shots when the garden or view looks its best, and keep cars off the driveway.",
      },
      {
        q: "Does the Excel version work in Google Sheets?",
        a: "Yes. We've tested the Excel version in Microsoft Excel and Google Sheets: every task comes through, and the Y/N drop-downs work in both. In Google Sheets, use File, then Import, to open the .xlsx file, or upload it to Google Drive. If you'd rather tick it off on paper, print the PDF instead.",
      },
    ],
    disclaimer: pp.disclaimer,
    changelog: [],
    /** "| VA for BnB" is added by the site: "Airbnb Photo Shoot Prep Checklist (Free) | VA for BnB". */
    seoTitle: "Airbnb Photo Shoot Prep Checklist (Free)",
    seoDescription: "Free Airbnb photo shoot checklist for UK hosts: prep a week before, stage every room, camera settings, the shots to get and captions. PDF, no sign-up.",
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
