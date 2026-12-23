/**
 * Resource 3 page copy, applied to the admin record by
 * `npm run resources:apply -- inventory-checklist` (the record stays a draft).
 */
import type { ResourceContent } from "../types";
import { disclaimer } from "./inventoryChecklist";

export const record = {
  slug: "inventory-checklist",
  title: "Airbnb inventory checklist",
  job: "time" as const,
  format: "pdf" as const,
  menuColumn: "checklists" as const,
  menuOrder: 3,
  featured: false,
  files: [
    { file: "vaforbnb-inventory-checklist-v1-2.pdf", label: "PDF", version: "1.2" },
    { file: "vaforbnb-inventory-checklist-v1-2.docx", label: "Word", version: "1.2" },
    { file: "vaforbnb-inventory-checklist-v1-2.xlsx", label: "Excel", version: "1.2" },
  ],
  previews: [
    { file: "preview-page-1.png", alt: "Airbnb inventory checklist page 1 preview" },
    { file: "preview-page-4.png", alt: "Airbnb inventory checklist page 4 preview" },
  ],
  changelogNote: "Colours now match the VA for BnB brand: navy, pink and greys.",
  content: {
    h1: "Airbnb inventory checklist for UK holiday lets",
    shortAnswer:
      "This free Airbnb inventory checklist lists what a UK holiday let needs, room by room, with columns for quantity and condition. Use it to set up a new listing, record the condition of your contents with dated photos, and check stock after guests leave. It comes as a printable PDF and an editable version. No sign-up needed.",
    forLine: "Room-by-room items, quantities and condition, for set-up and damage claims",
    keywords: [
      "Airbnb inventory checklist",
      "holiday let inventory checklist",
      "holiday let inventory list",
      "Airbnb inventory list",
      "Airbnb inventory template",
      "short let inventory checklist",
      "serviced accommodation inventory",
      "holiday home inventory",
      "Airbnb essentials checklist",
      "what to put in a holiday let",
      "Airbnb inventory spreadsheet",
    ],
    inside: [
      "Condition key and photo rules on page 1",
      "Kitchen: cooking, crockery, cutlery, glasses, appliances and basics",
      "Bedrooms: beds, bedding layers, storage and extras",
      "Bathrooms: towels, mats, fittings and toiletries",
      "Living and dining, hallway, utility and laundry",
      "Outside, safety equipment, and guest extras (cots, high chairs, guidebooks)",
      "Spare stock store with “keep at least” levels you set",
      "Missing and damaged items report, with sign-off",
    ],
    notes: [
      {
        text: "The safety equipment section records that equipment is present. It doesn’t replace your fire risk assessment or safety checks. See our UK safety checklist.",
        linkText: "UK safety checklist",
        href: "/free-resources/uk-safety-checklist",
      },
    ],
    howTo: [
      "Setting up? Work through it room by room as a shopping list, and fill in “Qty set” for each item.",
      "Once the property is ready, do a full inventory: count everything, mark its condition and take dated photos of each room and any valuable items.",
      "Give a copy to your cleaner. After each stay they check the items guests most often break, lose or take (marked with a star), and fill in “Qty found”.",
      "Report anything missing or damaged on page 4 straight away, with photos. You’ll need it quickly if you make a damage claim.",
      "Redo the full inventory at least once a year, and after any refurbishment. Use the Linen and supplies calculator to set your linen and stock levels.",
    ],
    whoFor: ["New hosts", "Side-hustle hosts", "Holiday let owners", "Cleaners", "SA operators", "Property managers"],
    relatedTool: "linen-and-supplies-calculator",
    alsoTools: ["cleaning-checklist-generator"],
    // The page shows the first 3 of these that are published.
    relatedResources: ["cleaning-checklist", "maintenance-checklist", "damage-incident-report", "setup-and-furnishing-budget"],
    relatedService: "clean",
    serviceLine: "Your cleaner reports low stock and damage after every turnover, and we chase it",
    sources: [],
    rulesAnchors: [
      { label: "Furniture fire safety", anchor: "furniture-fire-safety" },
      { label: "Smoke and CO alarms (fire risk assessment)", anchor: "fire-risk-assessment" },
    ],
    nationNotes: [],
    faq: [
      {
        q: "What should be on an Airbnb inventory list?",
        a: "Every item guests use, room by room: kitchen equipment and crockery, bedding and towels, furniture, appliances, electronics, safety equipment and outdoor items. For each one, record how many you have and its condition. Add serial numbers for valuable items, and dated photos of every room. This checklist sets it all out with columns for quantity and condition.",
      },
      {
        q: "Why do I need an inventory for a holiday let?",
        a: "An inventory shows what is in your property and what condition it’s in. It helps your cleaner spot missing or broken items quickly, keeps restocking simple, and gives you evidence if you need to claim for damage. Your insurer may also ask for a list of contents if you make a claim.",
      },
      {
        q: "How often should I check my holiday let inventory?",
        a: "Do a full inventory when the property is ready to let, at least once a year, and after any refurbishment. At each turnover, your cleaner checks the items most likely to go missing or get broken, such as glasses, towels, remotes and keys. This checklist marks them with a star.",
      },
      {
        q: "How does an inventory help with an Airbnb damage claim?",
        a: "Booking platforms usually ask for evidence when you report damage, and expect you to report it soon after checkout. A dated inventory with photos of the item before the stay, photos of the damage, and receipts or replacement costs makes your claim much clearer. Check the platform’s current rules and time limits, as they can change.",
      },
      {
        q: "How many towels and sheets do I need for an Airbnb?",
        a: "It depends on your maximum guests, your bed sizes, how often you turn over and how your laundry is done. Many hosts keep enough for the beds in use, one set in the wash and spares. Our free Linen and supplies calculator works out the numbers for your property.",
      },
      {
        q: "Should I take photos for my holiday let inventory?",
        a: "Yes. Photograph every room, plus close-ups of valuable items, serial numbers and anything already marked or worn. Name or date the photos so they match the inventory date. Your cleaner’s before and after photos at each turnover then show any change. Together, they’re your evidence for damage claims.",
      },
      {
        q: "Does the Excel version work in Google Sheets?",
        a: "Yes. We've tested the Excel version in Microsoft Excel and Google Sheets: the Difference column, the Order? flags on Spare stock and the missing and damaged total give the same results in both, and the drop-downs work too. In Google Sheets, use File, then Import, to open the .xlsx file, or upload it to Google Drive.",
      },
    ],
    disclaimer,
    changelog: [],
    /** "| VA for BnB" is added by the site: "Airbnb Inventory Checklist (Free PDF) | VA for BnB". */
    seoTitle: "Airbnb Inventory Checklist (Free PDF)",
    seoDescription: "Free Airbnb inventory checklist for UK holiday lets: room-by-room items, quantities and condition record for damage claims. PDF and editable, no sign-up.",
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
