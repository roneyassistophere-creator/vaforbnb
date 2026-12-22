/**
 * Free resources: starting settings, and the resource and pack records the
 * seed creates as DRAFTS (titles, slugs, jobs, formats and menu placement
 * only). Everything else is written in Admin › Resources. The seed never
 * overwrites a record that already exists.
 */
import type { FormatKey, JobKey, MenuColumn, ResourceSettings } from "@/lib/resources/types";

export const settingsKey = "resources.settings";

export const defaultSettings: ResourceSettings = {
  sectionLive: true,
  menuNewTab: true,
  newDays: 30,
  updatedDays: 60,
  bandLeft: "Free UK checklists, templates and spreadsheets for short-let hosts",
  bandRight: "UK Rules Hub: every short-let rule in one place, checked monthly",
  popularTools: ["uk-short-let-compliance-checker", "short-let-profit-calculator", "airbnb-ai-readiness-score", "cleaning-checklist-generator"],
  pairTools: ["uk-short-let-compliance-checker", "short-let-profit-calculator", "cleaning-checklist-generator", "welcome-guide-builder"],
  hero: {
    h1: "Free resources for UK short-let hosts",
    answer:
      "Free checklists, templates, spreadsheets and guides for running a UK short let: cleaning, safety, compliance, guest messages, house rules, finances and more. No sign-up needed. Each one shows when we last updated it.",
    searchPlaceholder: "Search: cleaning, fire safety, finance, check-in…",
  },
  faq: [
    { q: "Are these resources really free?", a: "Yes. Download them without signing up. Email is optional, only if you want the file sent to your inbox or update alerts." },
    { q: "Are they UK-specific?", a: "Yes. They’re written for UK short lets, and anything about rules links to official sources and our UK Rules Hub." },
    { q: "How up to date are they?", a: "Each resource shows when we last updated it and what changed. We review them regularly, and straight after rule changes." },
    { q: "Can I edit the templates?", a: "Yes. Editable templates come in common formats you can change, and printable checklists come as PDFs." },
    { q: "Can I use them for my clients or team?", a: "Yes, for running your own properties and team. Please don’t resell them." },
  ],
  showComingSoon: true,
  emailToMe: false,
  updatesSignup: true,
  jobPages: {
    legal: { title: "Free UK short-let compliance resources", intro: "Checklists, templates and logs to help you stay on the right side of UK short-let rules: safety, certificates, guest registers and house rules. Each links to the official sources." },
    bookings: { title: "Free resources to get more short-let bookings", intro: "Checklists and planners for better listings, photos, pricing and launches, written for UK hosts." },
    numbers: { title: "Free short-let finance sheets and checklists", intro: "Spreadsheets and checklists to track income, costs, set-up budgets and tax-year records for a UK short let." },
    time: { title: "Free short-let checklists and templates to save time", intro: "Cleaning, inventory and maintenance checklists, guest message templates, welcome books and SOPs, ready to use every week." },
  },
};

type SeedResource = { title: string; slug: string; job: JobKey; format: FormatKey; column: MenuColumn | null };

export const resourceSeed: SeedResource[] = [
  { title: "Cleaning checklist", slug: "cleaning-checklist", job: "time", format: "pdf", column: "checklists" },
  { title: "UK safety checklist", slug: "uk-safety-checklist", job: "legal", format: "pdf", column: "checklists" },
  { title: "Inventory checklist", slug: "inventory-checklist", job: "time", format: "pdf", column: "checklists" },
  { title: "Maintenance checklist", slug: "maintenance-checklist", job: "time", format: "pdf", column: "checklists" },
  { title: "UK compliance checklist", slug: "uk-short-let-compliance-checklist", job: "legal", format: "pdf", column: "checklists" },
  { title: "Guest message templates", slug: "guest-message-templates", job: "time", format: "template", column: "templates" },
  { title: "House rules template", slug: "house-rules-template", job: "legal", format: "template", column: "templates" },
  { title: "Welcome book template", slug: "welcome-book-template", job: "time", format: "template", column: "templates" },
  { title: "Check-in and check-out guide", slug: "check-in-check-out-guide", job: "time", format: "guide", column: "templates" },
  { title: "UK host guidebook", slug: "uk-host-guidebook", job: "bookings", format: "guide", column: "templates" },
  { title: "Monthly finance sheet", slug: "short-let-finance-sheet", job: "numbers", format: "sheet", column: "sheets" },
  { title: "Set-up and furnishing budget", slug: "setup-and-furnishing-budget", job: "numbers", format: "sheet", column: "sheets" },
  { title: "Certificate and renewal log", slug: "certificate-and-renewal-log", job: "legal", format: "sheet", column: "sheets" },
  { title: "Fire safety pack", slug: "fire-safety-pack", job: "legal", format: "pack", column: "sheets" },
  { title: "Listing audit checklist (AI-ready)", slug: "listing-audit-checklist", job: "bookings", format: "pdf", column: null },
  { title: "Photo shoot prep checklist", slug: "photo-shoot-prep-checklist", job: "bookings", format: "pdf", column: null },
  { title: "Seasonal pricing and events planner", slug: "seasonal-pricing-planner", job: "bookings", format: "sheet", column: null },
  { title: "Guest register template", slug: "guest-register-template-printable", job: "legal", format: "template", column: null },
  { title: "Damage and incident report form", slug: "damage-incident-report", job: "time", format: "template", column: null },
  { title: "Cleaner onboarding pack", slug: "cleaner-onboarding-pack", job: "time", format: "pack", column: null },
  { title: "New listing launch checklist", slug: "new-listing-launch-checklist", job: "bookings", format: "pdf", column: null },
  { title: "SOP starter pack", slug: "sop-starter-pack", job: "time", format: "pack", column: null },
  { title: "Tax year records checklist", slug: "tax-year-records-checklist", job: "numbers", format: "pdf", column: null },
];

/** Menu order within each column follows the list above; the New host pack sits 4th in "Sheets and packs", before the Fire safety pack. */
export const menuOrderFor = (slug: string) => {
  const r = resourceSeed.find((x) => x.slug === slug);
  if (!r?.column) return 0;
  const inCol = resourceSeed.filter((x) => x.column === r.column).map((x) => x.slug);
  const i = inCol.indexOf(slug) + 1;
  return r.column === "sheets" && slug === "fire-safety-pack" ? 50 : i * 10;
};

type SeedPack = { title: string; menuLabel?: string; slug: string; resources: string[]; column: MenuColumn | null; order: number };

export const packSeed: SeedPack[] = [
  {
    title: "New host pack",
    menuLabel: "New host starter pack",
    slug: "new-host-pack",
    // The launch plan's order (Pack 1).
    resources: ["uk-host-guidebook", "uk-short-let-compliance-checklist", "uk-safety-checklist", "house-rules-template", "welcome-book-template", "guest-message-templates", "check-in-check-out-guide", "new-listing-launch-checklist", "short-let-finance-sheet"],
    column: "sheets",
    order: 40,
  },
  { title: "Compliance pack", slug: "compliance-pack", resources: ["uk-short-let-compliance-checklist", "uk-safety-checklist", "fire-safety-pack", "certificate-and-renewal-log", "guest-register-template-printable"], column: null, order: 0 },
  { title: "Growing host pack", slug: "growing-host-pack", resources: ["cleaner-onboarding-pack", "sop-starter-pack", "inventory-checklist", "maintenance-checklist", "short-let-finance-sheet", "damage-incident-report", "seasonal-pricing-planner", "tax-year-records-checklist"], column: null, order: 0 },
];
