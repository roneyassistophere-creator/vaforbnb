/**
 * Resource 5 page copy, applied to the admin record by
 * `npm run resources:apply -- uk-short-let-compliance-checklist` (the record
 * stays a draft). The apply script also stores fingerprints of every linked
 * Rules Hub card, so the admin area flags this resource when one changes.
 */
import { findCard } from "../rulesLink";
import type { ResourceContent } from "../types";
import { allCodes, disclaimer, rulesChecked } from "./ukComplianceChecklist";

/** Short link labels for the Rules Hub codes. */
const labels: Record<string, string> = {
  "fire-risk-assessment": "Fire risk assessment and alarms",
  "gas-safety": "Gas safety",
  "furniture-fire-safety": "Furniture fire safety",
  legionella: "Legionella",
  "electrical-safety": "Electrical safety",
  "guest-register": "Guest register",
  "assistance-dogs": "Assistance dogs",
  "all-in-pricing": "All-in pricing",
  insurance: "Insurance",
  "planning-permission": "Planning permission",
  "london-90-nights": "London 90 nights",
  "england-register": "England register",
  "renters-rights-act": "Renters’ Rights Act",
  "right-to-rent": "Long stays and tenancies",
  "scotland-licence": "Scotland licence",
  "scotland-licence-number": "Scotland licence number",
  "scotland-control-areas": "Scotland control areas",
  "wales-register": "Wales register",
  "visitor-levy": "Visitor levy",
  "ni-certificate": "Tourism NI certificate",
  "mortgage-consent": "Mortgage consent",
  "lease-covenants": "Lease covenants",
  "landlord-consent": "Owner’s consent",
  "cancellation-policy": "Cancellation policy",
  cameras: "Cameras",
  "commercial-waste": "Commercial waste",
  "tv-licence": "TV licence",
  "food-business": "Food business",
  "business-rates-england": "Business rates (England)",
  "business-rates-scotland": "Business rates (Scotland)",
  "business-rates-wales": "Business rates (Wales)",
  "second-homes-premium": "Second homes premium",
  "fhl-abolished": "FHL abolished",
  "property-income-tax": "Property income tax",
  "making-tax-digital": "Making Tax Digital",
  vat: "VAT",
};

/** Every code on the checklist, in order, plus the Rules Hub itself. */
export const linkedAnchors = allCodes();

/** The official sources, exactly as their Rules Hub cards cite them (no others). */
export const cardSources = () => [...new Set(linkedAnchors.map((a) => findCard(a)?.src).filter((s): s is string => !!s))];

export const record = {
  slug: "uk-short-let-compliance-checklist",
  title: "UK compliance checklist for short lets",
  job: "legal" as const,
  format: "pdf" as const,
  menuColumn: "checklists" as const,
  menuOrder: 5,
  featured: false,
  /** The apply script stores Rules Hub fingerprints for these anchors. */
  trackRules: true,
  files: [
    { file: "vaforbnb-uk-short-let-compliance-checklist-v1-0.pdf", label: "PDF", version: "1.0" },
    { file: "vaforbnb-uk-short-let-compliance-checklist-v1-0.docx", label: "Word", version: "1.0" },
    { file: "vaforbnb-uk-short-let-compliance-checklist-v1-0.xlsx", label: "Excel", version: "1.0" },
  ],
  previews: [
    { file: "preview-page-1.png", alt: "UK compliance checklist for short lets page 1 preview" },
    { file: "preview-page-2.png", alt: "UK compliance checklist for short lets page 2 preview" },
  ],
  changelogNote: `first version (rules checked ${rulesChecked})`,
  content: {
    h1: "UK compliance checklist for Airbnb and short lets",
    shortAnswer:
      "This free Airbnb compliance checklist for the UK covers what every host must do, then the rules for England, Scotland, Wales and Northern Ireland: licences, registration, planning, safety, guest records, pricing, tax and contracts. Each item is marked must do, coming, check your contract, if it applies or advised, and links to our UK Rules Hub.",
    forLine: "Licences, registration, safety, tax and contracts for each UK nation",
    keywords: [
      "Airbnb compliance checklist UK",
      "holiday let compliance checklist",
      "short let compliance UK",
      "short-term let regulations UK",
      "Airbnb rules UK",
      "holiday let regulations",
      "serviced accommodation compliance checklist",
      "short term let licence Scotland",
      "Wales visitor accommodation register",
      "England short term let register",
      "Airbnb legal requirements UK",
    ],
    inside: [
      "10 checks for every UK host, wherever the property is",
      "Nation sections: England (including London), Scotland, Wales, Northern Ireland",
      "Contracts and consents: mortgage, lease, owner’s consent, insurance",
      "Running the business: pricing, cancellations, waste, TV licence, food, cameras",
      "Money and tax: business rates or council tax, income tax, Making Tax Digital, VAT, visitor levies",
      "What’s changing: dated timeline",
      "Action plan and sign-off",
    ],
    notes: [
      {
        text: "Each code on the checklist (for example #gas-safety) matches a card on our UK Rules Hub, with the official source. For safety in detail, see our UK safety checklist.",
        linkText: "UK safety checklist",
        href: "/free-resources/uk-safety-checklist",
      },
    ],
    howTo: [
      "Tick the nation your property is in. Work through “Every UK host” first, then your nation’s section.",
      "Start with every MUST DO item. Anything missing goes in the action plan on page 4, with a date.",
      "Check your mortgage, lease or agreement for the CHECK YOUR CONTRACT items before you take bookings.",
      "Note the dates of anything marked COMING, and sign up for our rule-change alerts.",
      "For an answer for your exact property, use our free UK compliance checker. Each code on the checklist (for example #gas-safety) matches a card on our UK Rules Hub, with the official source.",
    ],
    whoFor: ["New hosts", "Side-hustle hosts", "Holiday let owners", "SA operators", "Rent-to-rent operators", "Property managers"],
    relatedTool: "uk-short-let-compliance-checker",
    alsoTools: ["holiday-let-business-rates-checker", "london-90-night-counter", "uk-visitor-levy-calculator", "holiday-let-certificate-reminders"],
    // The page shows the first 3 of these that are published.
    relatedResources: ["uk-safety-checklist", "certificate-and-renewal-log", "guest-register-template-printable", "fire-safety-pack"],
    // There's no Compliance support service page, so this uses Laundry and maintenance.
    relatedService: "laundry",
    serviceLine: "We track your certificate dates and renewals",
    sources: cardSources().map((title) => ({ title, url: "" })),
    rulesAnchors: [{ label: "UK Rules Hub (all rules)", anchor: "rules" }, ...linkedAnchors.map((a) => ({ label: labels[a] ?? a, anchor: a }))],
    nationNotes: [],
    faq: [
      {
        q: "What are the legal requirements for an Airbnb in the UK?",
        a: "Everywhere in the UK, you need a fire risk assessment, an annual gas safety check if you have gas, fire-safe furniture, a legionella risk assessment, a guest register and all-in prices. On top of that, Scotland requires a licence, Wales requires registration, Northern Ireland requires Tourism NI certification, and London limits entire homes to 90 nights a year without planning permission.",
      },
      {
        q: "Do I need a licence to run an Airbnb in the UK?",
        a: "In Scotland, yes: every short-term let needs a licence from the council, and the licence number must appear on your listings. In Northern Ireland, you need a Tourism NI certificate. In Wales, you must register rather than get a licence. England has no licence, but a national register is expected by March 2027.",
      },
      {
        q: "Do I need to register my holiday let?",
        a: "In Wales, yes. Every visitor accommodation provider must register with the Welsh Revenue Authority by 31 March 2027. It’s free, and it applies even if your council doesn’t charge a visitor levy. In England, a national register is expected by March 2027; details haven’t been published yet. Scotland and Northern Ireland use licensing and certification instead.",
      },
      {
        q: "Do I need permission from my mortgage lender or freeholder?",
        a: "Often, yes. Many residential and buy-to-let mortgages don’t allow short-term letting without the lender’s consent, and many leases restrict it. If you rent the property, you need the owner’s written consent. Check your documents before taking bookings, and tell your insurer too. These are the CHECK YOUR CONTRACT items in this checklist.",
      },
      {
        q: "What records do I need to keep as a holiday let host?",
        a: "Keep your fire risk assessment, gas safety record, electrical reports, legionella risk assessment and insurance. Keep a guest register: record every guest aged 16 or over, with passport details for guests who aren’t British, Irish or Commonwealth citizens. Keep income and expense records for tax, too. Our Certificate reminders tool and Guest register builder help you stay on top of them.",
      },
      {
        q: "How often do short-let rules change?",
        a: "Often. Between 2025 and 2028, the UK has new registration schemes, visitor levies, higher property income tax rates and Making Tax Digital. This checklist shows the date we last checked every rule. Our UK Rules Hub is checked monthly, and you can sign up for an alert whenever a rule changes.",
      },
    ],
    disclaimer,
    changelog: [],
    /** "| VA for BnB" is added by the site: "UK Airbnb Compliance Checklist (Free PDF) | VA for BnB". */
    seoTitle: "UK Airbnb Compliance Checklist (Free PDF)",
    seoDescription: "Free Airbnb compliance checklist for UK short lets: licences, registration, safety, tax and contracts for each nation, with dates. PDF, no sign-up.",
    countOverride: null,
    verify: [
      "Right to Rent line: the #right-to-rent code opens the landlord-consent card, which says long stays used as a main home can be a tenancy; it doesn’t mention Right to Rent checks. The checklist uses the card’s wording. Confirm, or ask for a Right to Rent card on the Rules Hub",
      "Deposits line removed: there’s no #deposits card on the Rules Hub (and no EPC card for #epc). Add cards to the Rules Hub first if you want these lines",
      "Cameras line follows the Rules Hub card (Airbnb’s indoor ban, disclosure of outdoor and doorbell cameras, data protection law beyond the property), marked IF IT APPLIES because the card and checker call it a platform rule, not law",
      "Wales and Northern Ireland planning lines use #planning-permission, which is an England card. Confirm, or add Wales and NI planning cards",
      "Wales register: Rules Hub card says “Law now · deadline 31 March 2027” (used here: MUST DO); the compliance checker rule says “coming”",
    ],
    rulesSnapshot: [],
    showRulesDate: true,
  } satisfies ResourceContent,
};
